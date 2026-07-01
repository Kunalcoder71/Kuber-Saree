import { Review } from "../models/review.model.js";
import { Product } from "../models/product.model.js";
import { Order } from "../models/order.model.js";
import { ApiError } from "../utils/ApiError.js";
import { getPagination } from "../utils/helpers.js";

/**
 * Recalculates a product's average rating and review count
 * based on all reviews for that product.
 */
const recalculateProductRating = async (productId) => {
  const stats = await Review.aggregate([
    { $match: { product: productId } },
    { $group: { _id: "$product", avgRating: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);

  const rating = stats[0]?.avgRating || 0;
  const numReviews = stats[0]?.count || 0;

  await Product.findByIdAndUpdate(productId, {
    rating: Math.round(rating * 10) / 10,
    numReviews,
  });
};

export const createReview = async (userId, productId, { rating, comment }) => {
  const product = await Product.findById(productId);
  if (!product) throw new ApiError(404, "Product not found");

  const existing = await Review.findOne({ product: productId, user: userId });
  if (existing) throw new ApiError(409, "You have already reviewed this product");

  // Check if the user purchased this product (for "verified purchase" badge)
  const deliveredOrder = await Order.findOne({
    user: userId,
    status: "delivered",
    "items.product": productId,
  });

  const review = await Review.create({
    product: productId,
    user: userId,
    rating,
    comment,
    order: deliveredOrder?._id,
    isVerifiedPurchase: !!deliveredOrder,
  });

  await recalculateProductRating(productId);
  return review;
};

export const updateReview = async (userId, reviewId, updates) => {
  const review = await Review.findOne({ _id: reviewId, user: userId });
  if (!review) throw new ApiError(404, "Review not found");

  Object.assign(review, updates);
  await review.save();
  await recalculateProductRating(review.product);
  return review;
};

export const deleteReview = async (userId, reviewId, isAdmin = false) => {
  const filter = isAdmin ? { _id: reviewId } : { _id: reviewId, user: userId };
  const review = await Review.findOne(filter);
  if (!review) throw new ApiError(404, "Review not found");

  const productId = review.product;
  await review.deleteOne();
  await recalculateProductRating(productId);
};

export const getProductReviews = async (productId, { page, limit }) => {
  const { pageNum, limitNum, skip } = getPagination(page, limit);

  const [reviews, total] = await Promise.all([
    Review.find({ product: productId })
      .populate("user", "name avatar")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum),
    Review.countDocuments({ product: productId }),
  ]);

  return { reviews, total, page: pageNum, pages: Math.ceil(total / limitNum) || 1 };
};
