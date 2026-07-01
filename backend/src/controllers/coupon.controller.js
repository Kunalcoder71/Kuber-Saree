import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import * as couponService from "../services/coupon.service.js";

export const createCouponController = asyncHandler(async (req, res) => {
  const coupon = await couponService.createCoupon(req.body);
  return res.status(201).json(new ApiResponse(201, coupon, "Coupon created successfully"));
});

export const getAllCouponsController = asyncHandler(async (req, res) => {
  const result = await couponService.getAllCoupons(req.query);
  return res.status(200).json(new ApiResponse(200, result, "Coupons fetched"));
});

export const getCouponByIdController = asyncHandler(async (req, res) => {
  const coupon = await couponService.getCouponById(req.params.id);
  return res.status(200).json(new ApiResponse(200, coupon, "Coupon fetched"));
});

export const updateCouponController = asyncHandler(async (req, res) => {
  const coupon = await couponService.updateCoupon(req.params.id, req.body);
  return res.status(200).json(new ApiResponse(200, coupon, "Coupon updated successfully"));
});

export const deleteCouponController = asyncHandler(async (req, res) => {
  await couponService.deleteCoupon(req.params.id);
  return res.status(200).json(new ApiResponse(200, null, "Coupon deleted successfully"));
});
