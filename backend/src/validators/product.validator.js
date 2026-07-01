import { z } from "zod";

export const createProductSchema = z.object({
  name: z.string().trim().min(3, "Product name must be at least 3 characters"),
  description: z.string().trim().min(10, "Description must be at least 10 characters"),
  price: z.coerce.number().positive("Price must be positive"),
  mrp: z.coerce.number().positive("MRP must be positive"),
  category: z.string().trim().min(1, "Category is required"),
  fabric: z.string().trim().min(2, "Fabric is required"),
  color: z.string().trim().min(2, "Color is required"),
  occasion: z
    .enum(["Wedding", "Festive", "Party Wear", "Daily Wear", "Casual", "Office Wear"])
    .optional(),
  length: z.string().trim().optional(),
  careInstructions: z.string().trim().optional(),
  stock: z.coerce.number().int().min(0, "Stock cannot be negative"),
  isFeatured: z.coerce.boolean().optional(),
  tags: z
    .union([z.array(z.string()), z.string()])
    .optional()
    .transform((val) => {
      if (!val) return [];
      if (Array.isArray(val)) return val;
      return val.split(",").map((t) => t.trim()).filter(Boolean);
    }),
});

export const updateProductSchema = createProductSchema.partial();

export const productQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
  category: z.string().optional(),
  search: z.string().optional(),
  minPrice: z.coerce.number().nonnegative().optional(),
  maxPrice: z.coerce.number().nonnegative().optional(),
  fabric: z.string().optional(),
  color: z.string().optional(),
  occasion: z.string().optional(),
  sort: z.enum(["price_asc", "price_desc", "newest", "rating", "popular"]).optional(),
  featured: z.coerce.boolean().optional(),
});
