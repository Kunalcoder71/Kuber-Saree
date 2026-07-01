import { z } from "zod";

export const createCouponSchema = z.object({
  code: z.string().trim().min(3, "Coupon code must be at least 3 characters"),
  description: z.string().trim().optional(),
  discountType: z.enum(["percentage", "flat"]),
  discountValue: z.coerce.number().positive("Discount value must be positive"),
  minOrderValue: z.coerce.number().nonnegative().optional(),
  maxDiscountAmount: z.coerce.number().positive().nullable().optional(),
  usageLimit: z.coerce.number().int().positive().nullable().optional(),
  perUserLimit: z.coerce.number().int().positive().optional(),
  expiresAt: z.coerce.date({ errorMap: () => ({ message: "Valid expiry date is required" }) }),
  isActive: z.coerce.boolean().optional(),
});

export const updateCouponSchema = createCouponSchema.partial();
