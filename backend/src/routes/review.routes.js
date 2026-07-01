import { Router } from "express";
import {
  createReviewController,
  updateReviewController,
  deleteReviewController,
  getProductReviewsController,
} from "../controllers/review.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { createReviewSchema, updateReviewSchema } from "../validators/review.validator.js";

const router = Router();

// Public
router.get("/product/:productId", getProductReviewsController);

// Protected
router.post("/product/:productId", verifyJWT, validate(createReviewSchema), createReviewController);
router.patch("/:reviewId", verifyJWT, validate(updateReviewSchema), updateReviewController);
router.delete("/:reviewId", verifyJWT, deleteReviewController);

export default router;
