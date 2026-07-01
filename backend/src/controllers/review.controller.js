import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import * as reviewService from "../services/review.service.js";

export const createReviewController = asyncHandler(async (req, res) => {
  const review = await reviewService.createReview(req.user._id, req.params.productId, req.body);
  return res.status(201).json(new ApiResponse(201, review, "Review submitted successfully"));
});

export const updateReviewController = asyncHandler(async (req, res) => {
  const review = await reviewService.updateReview(req.user._id, req.params.reviewId, req.body);
  return res.status(200).json(new ApiResponse(200, review, "Review updated successfully"));
});

export const deleteReviewController = asyncHandler(async (req, res) => {
  const isAdmin = req.user.role === "admin";
  await reviewService.deleteReview(req.user._id, req.params.reviewId, isAdmin);
  return res.status(200).json(new ApiResponse(200, null, "Review deleted successfully"));
});

export const getProductReviewsController = asyncHandler(async (req, res) => {
  const result = await reviewService.getProductReviews(req.params.productId, req.query);
  return res.status(200).json(new ApiResponse(200, result, "Reviews fetched"));
});
