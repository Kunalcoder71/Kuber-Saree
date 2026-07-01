import crypto from "crypto";
import mongoose from "mongoose";
import { Order } from "../models/order.model.js";
import { Cart } from "../models/cart.model.js";
import { Product } from "../models/product.model.js";
import { Coupon } from "../models/coupon.model.js";
import { User } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { generateOrderNumber, getPagination } from "../utils/helpers.js";
import { razorpayInstance } from "../config/razorpay.js";
import { sendEmail } from "../utils/sendEmail.js";
import { getCartSummary } from "./cart.service.js";

const GST_RATE = 0.05;

/**
 * Validates the cart, computes pricing, and creates an order document
 * with status "placed". For Razorpay payments, also creates a Razorpay
 * order and returns it so the frontend can open the checkout widget.
 * For COD, the order is created directly with paymentStatus "pending".
 */
export const createOrder = async (userId, { shippingAddress, addressId, paymentMethod }) => {
  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, "User not found");

  // Resolve shipping address: either from saved addresses or a fresh one
  let resolvedAddress = shippingAddress;
  if (addressId) {
    const savedAddress = user.addresses.id(addressId);
    if (!savedAddress) throw new ApiError(404, "Saved address not found");
    resolvedAddress = {
      fullName: savedAddress.fullName,
      phone: savedAddress.phone,
      addressLine1: savedAddress.addressLine1,
      addressLine2: savedAddress.addressLine2,
      city: savedAddress.city,
      state: savedAddress.state,
      pincode: savedAddress.pincode,
      country: savedAddress.country,
    };
  }
  if (!resolvedAddress) throw new ApiError(400, "Shipping address is required");

  const cart = await Cart.findOne({ user: userId }).populate("items.product");
  if (!cart || cart.items.length === 0) throw new ApiError(400, "Your cart is empty");

  // Validate stock for every item before creating the order
  for (const item of cart.items) {
    const product = item.product;
    if (!product || !product.isActive) {
      throw new ApiError(400, "One or more items in your cart are no longer available");
    }
    if (product.stock < item.quantity) {
      throw new ApiError(400, `Only ${product.stock} unit(s) of "${product.name}" available in stock`);
    }
  }

  const { pricing } = getCartSummary(cart);

  const orderItems = cart.items.map((item) => ({
    product: item.product._id,
    name: item.product.name,
    image: item.product.images?.[0]?.url || "",
    price: item.product.price,
    quantity: item.quantity,
  }));

  const orderNumber = generateOrderNumber();

  if (paymentMethod === "razorpay") {
    // Create order in "pending payment" state with a Razorpay order attached
    const order = await Order.create({
      orderNumber,
      user: userId,
      items: orderItems,
      shippingAddress: resolvedAddress,
      pricing,
      paymentMethod,
      paymentStatus: "pending",
      status: "placed",
    });

    const razorpayOrder = await razorpayInstance.orders.create({
      amount: Math.round(pricing.total * 100), // amount in paise
      currency: "INR",
      receipt: order.orderNumber,
      notes: { orderId: order._id.toString() },
    });

    order.razorpay = { orderId: razorpayOrder.id };
    await order.save();

    return {
      order,
      razorpayOrder,
      key: process.env.RAZORPAY_KEY_ID,
    };
  }

  // COD flow
  const order = await Order.create({
    orderNumber,
    user: userId,
    items: orderItems,
    shippingAddress: resolvedAddress,
    pricing,
    paymentMethod: "cod",
    paymentStatus: "pending",
    status: "placed",
  });

  await finalizeOrder(order, cart);
  return { order };
};

/**
 * Verifies the Razorpay payment signature, marks the order as paid,
 * decrements stock, and clears the cart.
 */
export const verifyRazorpayPayment = async (
  userId,
  { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId }
) => {
  const order = await Order.findOne({ _id: orderId, user: userId });
  if (!order) throw new ApiError(404, "Order not found");

  if (order.paymentStatus === "paid") {
    return order; // idempotent
  }

  if (order.razorpay?.orderId !== razorpay_order_id) {
    throw new ApiError(400, "Order ID mismatch");
  }

  const expectedSignature = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest("hex");

  if (expectedSignature !== razorpay_signature) {
    order.paymentStatus = "failed";
    await order.save();
    throw new ApiError(400, "Payment verification failed. Invalid signature.");
  }

  order.paymentStatus = "paid";
  order.razorpay.paymentId = razorpay_payment_id;
  order.razorpay.signature = razorpay_signature;
  await order.save();

  const cart = await Cart.findOne({ user: userId }).populate("items.product");
  await finalizeOrder(order, cart);

  return order;
};

export const handleFailedPayment = async (userId, orderId) => {
  const order = await Order.findOne({ _id: orderId, user: userId });
  if (!order) throw new ApiError(404, "Order not found");

  order.paymentStatus = "failed";
  order.status = "cancelled";
  order.cancelledAt = new Date();
  order.statusHistory.push({ status: "cancelled", note: "Payment failed" });
  await order.save();
  return order;
};

/**
 * Decrements product stock, increments review counters appropriately,
 * clears the user's cart, applies coupon usage, and sends confirmation email.
 * Called after successful COD placement or Razorpay payment verification.
 */
const finalizeOrder = async (order, cart) => {
  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      for (const item of order.items) {
        const updated = await Product.findOneAndUpdate(
          { _id: item.product, stock: { $gte: item.quantity } },
          { $inc: { stock: -item.quantity } },
          { new: true, session }
        );
        if (!updated) {
          throw new ApiError(400, `Insufficient stock for "${item.name}"`);
        }
      }

      if (cart) {
        if (cart.couponCode) {
          await Coupon.findOneAndUpdate({ code: cart.couponCode }, { $inc: { usedCount: 1 } }, { session });
        }
        cart.items = [];
        cart.couponCode = null;
        cart.couponDiscount = 0;
        await cart.save({ session });
      }
    });
  } finally {
    await session.endSession();
  }

  const user = await User.findById(order.user);
  if (user) {
    await sendEmail({
      to: user.email,
      subject: `Order Confirmed - ${order.orderNumber}`,
      html: `<p>Hi ${user.name},</p>
             <p>Thank you for shopping with Kuber Saree! Your order <b>${order.orderNumber}</b> has been confirmed.</p>
             <p><b>Total: ₹${order.pricing.total}</b></p>
             <p>We'll notify you once your order ships.</p>`,
    });
  }
};

// ---------- Queries ----------

export const getUserOrders = async (userId, { page, limit, status }) => {
  const { pageNum, limitNum, skip } = getPagination(page, limit);
  const filter = { user: userId };
  if (status) filter.status = status;

  const [orders, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
    Order.countDocuments(filter),
  ]);

  return { orders, total, page: pageNum, pages: Math.ceil(total / limitNum) || 1 };
};

export const getOrderById = async (userId, orderId, isAdmin = false) => {
  const filter = isAdmin ? { _id: orderId } : { _id: orderId, user: userId };
  const order = await Order.findOne(filter).populate("user", "name email phone");
  if (!order) throw new ApiError(404, "Order not found");
  return order;
};

export const cancelOrder = async (userId, orderId, reason) => {
  const order = await Order.findOne({ _id: orderId, user: userId });
  if (!order) throw new ApiError(404, "Order not found");

  if (["shipped", "delivered", "cancelled", "returned"].includes(order.status)) {
    throw new ApiError(400, `Order cannot be cancelled once it is ${order.status}`);
  }

  order.status = "cancelled";
  order.cancelReason = reason;
  order.cancelledAt = new Date();
  order.statusHistory.push({ status: "cancelled", note: reason });

  if (order.paymentStatus === "paid") {
    order.paymentStatus = "refunded";
  }

  // Restock items
  for (const item of order.items) {
    await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
  }

  await order.save();
  return order;
};

// ---------- Admin ----------

export const getAllOrders = async ({ page, limit, status, paymentStatus, search }) => {
  const { pageNum, limitNum, skip } = getPagination(page, limit);
  const filter = {};
  if (status) filter.status = status;
  if (paymentStatus) filter.paymentStatus = paymentStatus;
  if (search) filter.orderNumber = new RegExp(search, "i");

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate("user", "name email phone")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum),
    Order.countDocuments(filter),
  ]);

  return { orders, total, page: pageNum, pages: Math.ceil(total / limitNum) || 1 };
};

export const updateOrderStatus = async (orderId, { status, note }) => {
  const order = await Order.findById(orderId);
  if (!order) throw new ApiError(404, "Order not found");

  const validTransitions = {
    placed: ["confirmed", "cancelled"],
    confirmed: ["processing", "cancelled"],
    processing: ["shipped", "cancelled"],
    shipped: ["delivered", "returned"],
    delivered: ["returned"],
    cancelled: [],
    returned: [],
  };

  if (!validTransitions[order.status]?.includes(status)) {
    throw new ApiError(400, `Cannot transition order from "${order.status}" to "${status}"`);
  }

  order.status = status;
  order.statusHistory.push({ status, note: note || "" });

  if (status === "delivered") {
    order.deliveredAt = new Date();
    if (order.paymentMethod === "cod") order.paymentStatus = "paid";
  }

  if (status === "cancelled") {
    order.cancelledAt = new Date();
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
    }
    if (order.paymentStatus === "paid") order.paymentStatus = "refunded";
  }

  await order.save();

  const user = await User.findById(order.user);
  if (user) {
    await sendEmail({
      to: user.email,
      subject: `Order Update - ${order.orderNumber}`,
      html: `<p>Hi ${user.name},</p><p>Your order <b>${order.orderNumber}</b> status has been updated to <b>${status}</b>.</p>`,
    });
  }

  return order;
};

export const getOrderStats = async () => {
  const [totalOrders, totalRevenue, statusCounts, recentOrders] = await Promise.all([
    Order.countDocuments(),
    Order.aggregate([
      { $match: { paymentStatus: "paid" } },
      { $group: { _id: null, total: { $sum: "$pricing.total" } } },
    ]),
    Order.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    Order.find().sort({ createdAt: -1 }).limit(5).populate("user", "name email"),
  ]);

  const statusBreakdown = statusCounts.reduce((acc, item) => {
    acc[item._id] = item.count;
    return acc;
  }, {});

  return {
    totalOrders,
    totalRevenue: totalRevenue[0]?.total || 0,
    statusBreakdown,
    recentOrders,
  };
};
