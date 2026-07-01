import { z } from "zod";

export const createReviewSchema = z.object({
  rating: z.coerce.number().int().min(1, "Rating must be between 1 and 5").max(5),
  comment: z.string().trim().max(1000).optional(),
});

export const updateReviewSchema = createReviewSchema.partial();
