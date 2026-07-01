import { Coupon } from "../models/coupon.model.js";
import { ApiError } from "../utils/ApiError.js";
import { getPagination } from "../utils/helpers.js";

export const createCoupon = async (data) => {
  const existing = await Coupon.findOne({ code: data.code.toUpperCase() });
  if (existing) throw new ApiError(409, "A coupon with this code already exists");

  return Coupon.create({ ...data, code: data.code.toUpperCase() });
};

export const getAllCoupons = async ({ page, limit, isActive }) => {
  const { pageNum, limitNum, skip } = getPagination(page, limit);
  const filter = {};
  if (isActive !== undefined) filter.isActive = isActive === "true";

  const [coupons, total] = await Promise.all([
    Coupon.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
    Coupon.countDocuments(filter),
  ]);

  return { coupons, total, page: pageNum, pages: Math.ceil(total / limitNum) || 1 };
};

export const getCouponById = async (id) => {
  const coupon = await Coupon.findById(id);
  if (!coupon) throw new ApiError(404, "Coupon not found");
  return coupon;
};

export const updateCoupon = async (id, data) => {
  const coupon = await Coupon.findById(id);
  if (!coupon) throw new ApiError(404, "Coupon not found");

  if (data.code) data.code = data.code.toUpperCase();

  Object.assign(coupon, data);
  await coupon.save();
  return coupon;
};

export const deleteCoupon = async (id) => {
  const coupon = await Coupon.findById(id);
  if (!coupon) throw new ApiError(404, "Coupon not found");
  await coupon.deleteOne();
};
