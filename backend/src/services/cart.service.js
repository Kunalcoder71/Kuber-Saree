import { Cart } from "../models/cart.model.js";
import { Product } from "../models/product.model.js";
import { Coupon } from "../models/coupon.model.js";
import { ApiError } from "../utils/ApiError.js";

const GST_RATE = 0.05;

export const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId }).populate({
    path: "items.product",
    select: "name price mrp images stock isActive slug",
  });

  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
    cart = await Cart.findById(cart._id).populate({
      path: "items.product",
      select: "name price mrp images stock isActive slug",
    });
  }
  return cart;
};

export const addItemToCart = async (userId, { productId, quantity = 1 }) => {
  const product = await Product.findById(productId);
  if (!product || !product.isActive) throw new ApiError(404, "Product not found");
  if (product.stock < quantity) {
    throw new ApiError(400, `Only ${product.stock} unit(s) available in stock`);
  }

  let cart = await Cart.findOne({ user: userId });
  if (!cart) cart = await Cart.create({ user: userId, items: [] });

  const existingItem = cart.items.find((item) => item.product.toString() === productId);

  if (existingItem) {
    const newQty = existingItem.quantity + quantity;
    if (product.stock < newQty) {
      throw new ApiError(400, `Only ${product.stock} unit(s) available in stock`);
    }
    existingItem.quantity = newQty;
  } else {
    cart.items.push({ product: productId, quantity, priceAtAdd: product.price });
  }

  await cart.save();
  return getOrCreateCart(userId);
};

export const updateCartItem = async (userId, productId, quantity) => {
  const cart = await Cart.findOne({ user: userId });
  if (!cart) throw new ApiError(404, "Cart not found");

  const item = cart.items.find((i) => i.product.toString() === productId);
  if (!item) throw new ApiError(404, "Item not found in cart");

  const product = await Product.findById(productId);
  if (!product) throw new ApiError(404, "Product not found");
  if (product.stock < quantity) {
    throw new ApiError(400, `Only ${product.stock} unit(s) available in stock`);
  }

  item.quantity = quantity;
  await cart.save();
  return getOrCreateCart(userId);
};

export const removeCartItem = async (userId, productId) => {
  const cart = await Cart.findOne({ user: userId });
  if (!cart) throw new ApiError(404, "Cart not found");

  cart.items = cart.items.filter((item) => item.product.toString() !== productId);
  await cart.save();
  return getOrCreateCart(userId);
};

export const clearCart = async (userId) => {
  const cart = await Cart.findOne({ user: userId });
  if (!cart) return;
  cart.items = [];
  cart.couponCode = null;
  cart.couponDiscount = 0;
  await cart.save();
};

export const applyCoupon = async (userId, code) => {
  const cart = await Cart.findOne({ user: userId }).populate("items.product");
  if (!cart || cart.items.length === 0) throw new ApiError(400, "Your cart is empty");

  const coupon = await Coupon.findOne({ code: code.toUpperCase() });
  if (!coupon) throw new ApiError(404, "Invalid coupon code");

  const subtotal = cart.items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  const validity = coupon.isValid(subtotal);
  if (!validity.valid) throw new ApiError(400, validity.reason);

  let discount =
    coupon.discountType === "percentage" ? (subtotal * coupon.discountValue) / 100 : coupon.discountValue;

  if (coupon.maxDiscountAmount) {
    discount = Math.min(discount, coupon.maxDiscountAmount);
  }
  discount = Math.min(discount, subtotal);

  cart.couponCode = coupon.code;
  cart.couponDiscount = Math.round(discount);
  await cart.save();

  return getCartSummary(await getOrCreateCart(userId));
};

export const removeCoupon = async (userId) => {
  const cart = await Cart.findOne({ user: userId });
  if (!cart) throw new ApiError(404, "Cart not found");
  cart.couponCode = null;
  cart.couponDiscount = 0;
  await cart.save();
  return getCartSummary(await getOrCreateCart(userId));
};

/**
 * Computes the price breakdown (subtotal, discount, GST, total) for a cart.
 */
export const getCartSummary = (cart) => {
  const subtotal = cart.items.reduce((sum, item) => {
    if (!item.product) return sum;
    return sum + item.product.price * item.quantity;
  }, 0);

  const discount = cart.couponDiscount || 0;
  const taxableAmount = Math.max(subtotal - discount, 0);
  const gst = Math.round(taxableAmount * GST_RATE);
  const shippingFee = 0; // free shipping
  const total = taxableAmount + gst + shippingFee;

  return {
    cart,
    pricing: {
      subtotal,
      discount,
      gst,
      shippingFee,
      total,
    },
    couponCode: cart.couponCode || null,
  };
};
