import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import * as cartService from "../services/cart.service.js";

export const getCartController = asyncHandler(async (req, res) => {
  const cart = await cartService.getOrCreateCart(req.user._id);
  const summary = cartService.getCartSummary(cart);
  return res.status(200).json(new ApiResponse(200, summary, "Cart fetched"));
});

export const addToCartController = asyncHandler(async (req, res) => {
  const cart = await cartService.addItemToCart(req.user._id, req.body);
  const summary = cartService.getCartSummary(cart);
  return res.status(200).json(new ApiResponse(200, summary, "Item added to cart"));
});

export const updateCartItemController = asyncHandler(async (req, res) => {
  const cart = await cartService.updateCartItem(req.user._id, req.params.productId, req.body.quantity);
  const summary = cartService.getCartSummary(cart);
  return res.status(200).json(new ApiResponse(200, summary, "Cart updated"));
});

export const removeCartItemController = asyncHandler(async (req, res) => {
  const cart = await cartService.removeCartItem(req.user._id, req.params.productId);
  const summary = cartService.getCartSummary(cart);
  return res.status(200).json(new ApiResponse(200, summary, "Item removed from cart"));
});

export const clearCartController = asyncHandler(async (req, res) => {
  await cartService.clearCart(req.user._id);
  return res.status(200).json(new ApiResponse(200, null, "Cart cleared"));
});

export const applyCouponController = asyncHandler(async (req, res) => {
  const summary = await cartService.applyCoupon(req.user._id, req.body.code);
  return res.status(200).json(new ApiResponse(200, summary, "Coupon applied successfully"));
});

export const removeCouponController = asyncHandler(async (req, res) => {
  const summary = await cartService.removeCoupon(req.user._id);
  return res.status(200).json(new ApiResponse(200, summary, "Coupon removed"));
});
