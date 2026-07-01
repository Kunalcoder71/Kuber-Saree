import { z } from "zod";

export const addressSchema = z.object({
  label: z.string().trim().max(20).optional(),
  fullName: z.string().trim().min(2, "Full name is required").max(100),
  phone: z.string().trim().regex(/^[6-9]\d{9}$/, "Phone must be a valid 10-digit Indian number"),
  addressLine1: z.string().trim().min(5, "Address line 1 is required"),
  addressLine2: z.string().trim().optional(),
  city: z.string().trim().min(2, "City is required"),
  state: z.string().trim().min(2, "State is required"),
  pincode: z.string().trim().regex(/^\d{6}$/, "Pincode must be 6 digits"),
  country: z.string().trim().optional(),
  isDefault: z.boolean().optional(),
});

export const updateAddressSchema = addressSchema.partial();
