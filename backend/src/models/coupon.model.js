import mongoose from "mongoose";

const couponSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    description: { type: String, default: "" },
    discountType: {
      type: String,
      enum: ["percentage", "flat"],
      required: true,
    },
    discountValue: {
      type: Number,
      required: true,
      min: 0,
    },
    minOrderValue: { type: Number, default: 0 },
    maxDiscountAmount: { type: Number, default: null }, // cap for percentage coupons
    usageLimit: { type: Number, default: null }, // total uses allowed, null = unlimited
    usedCount: { type: Number, default: 0 },
    perUserLimit: { type: Number, default: 1 },
    expiresAt: { type: Date, required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

couponSchema.methods.isValid = function (orderValue) {
  if (!this.isActive) return { valid: false, reason: "Coupon is not active" };
  if (this.expiresAt < new Date()) return { valid: false, reason: "Coupon has expired" };
  if (this.usageLimit !== null && this.usedCount >= this.usageLimit)
    return { valid: false, reason: "Coupon usage limit reached" };
  if (orderValue < this.minOrderValue)
    return { valid: false, reason: `Minimum order value is ₹${this.minOrderValue}` };
  return { valid: true };
};

export const Coupon = mongoose.model("Coupon", couponSchema);
