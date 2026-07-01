import { z } from "zod";

export const contactMessageSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(100),
  phone: z.string().trim().regex(/^[6-9]\d{9}$/, "Phone must be a valid 10-digit Indian number"),
  message: z.string().trim().min(5, "Message must be at least 5 characters").max(2000),
});
