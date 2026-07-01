import { z } from "zod";
import { addressSchema } from "./address.validator.js";

export const createOrderSchema = z.object({
  shippingAddress: addressSchema.omit({ label: true, isDefault: true }),
  paymentMethod: z.enum(["razorpay", "cod"]),
  addressId: z.string().trim().optional(), // if using a saved address instead
});

export const verifyPaymentSchema = z.object({
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
  orderId: z.string().min(1, "Internal order ID is required"),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum(["confirmed", "processing", "shipped", "delivered", "cancelled", "returned"]),
  note: z.string().trim().optional(),
});

export const cancelOrderSchema = z.object({
  reason: z.string().trim().min(3, "Please provide a reason for cancellation"),
});
