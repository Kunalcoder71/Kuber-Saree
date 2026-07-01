import { z } from "zod";

export const addToCartSchema = z.object({
  productId: z.string().trim().min(1, "Product ID is required"),
  quantity: z.coerce.number().int().positive().default(1).optional(),
});

export const updateCartItemSchema = z.object({
  quantity: z.coerce.number().int().min(1, "Quantity must be at least 1"),
});

export const applyCouponSchema = z.object({
  code: z.string().trim().min(1, "Coupon code is required"),
});
