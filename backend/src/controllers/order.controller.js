import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import * as orderService from "../services/order.service.js";

export const createOrderController = asyncHandler(async (req, res) => {
  const result = await orderService.createOrder(req.user._id, req.body);
  const message =
    req.body.paymentMethod === "razorpay"
      ? "Razorpay order created. Proceed to payment."
      : "Order placed successfully";
  return res.status(201).json(new ApiResponse(201, result, message));
});

export const verifyPaymentController = asyncHandler(async (req, res) => {
  const order = await orderService.verifyRazorpayPayment(req.user._id, req.body);
  return res.status(200).json(new ApiResponse(200, order, "Payment verified and order confirmed"));
});

export const paymentFailedController = asyncHandler(async (req, res) => {
  const order = await orderService.handleFailedPayment(req.user._id, req.body.orderId);
  return res.status(200).json(new ApiResponse(200, order, "Order marked as payment failed"));
});

export const getMyOrdersController = asyncHandler(async (req, res) => {
  const result = await orderService.getUserOrders(req.user._id, req.query);
  return res.status(200).json(new ApiResponse(200, result, "Orders fetched"));
});

export const getOrderByIdController = asyncHandler(async (req, res) => {
  const isAdmin = req.user.role === "admin";
  const order = await orderService.getOrderById(req.user._id, req.params.id, isAdmin);
  return res.status(200).json(new ApiResponse(200, order, "Order fetched"));
});

export const cancelOrderController = asyncHandler(async (req, res) => {
  const order = await orderService.cancelOrder(req.user._id, req.params.id, req.body.reason);
  return res.status(200).json(new ApiResponse(200, order, "Order cancelled successfully"));
});

// ---------- Admin ----------

export const getAllOrdersController = asyncHandler(async (req, res) => {
  const result = await orderService.getAllOrders(req.query);
  return res.status(200).json(new ApiResponse(200, result, "Orders fetched"));
});

export const updateOrderStatusController = asyncHandler(async (req, res) => {
  const order = await orderService.updateOrderStatus(req.params.id, req.body);
  return res.status(200).json(new ApiResponse(200, order, "Order status updated"));
});

export const getOrderStatsController = asyncHandler(async (req, res) => {
  const stats = await orderService.getOrderStats();
  return res.status(200).json(new ApiResponse(200, stats, "Order stats fetched"));
});
