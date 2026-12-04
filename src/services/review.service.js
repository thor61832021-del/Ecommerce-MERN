// src/services/review.service.js
import { Review } from "../models/review.model.js";
import { Order } from "../models/order.model.js";
import { Product } from "../models/product.model.js";
import { ApiError } from "../utils/ApiError.js";

export const createReviewService = async (userId, productId, { rating, comment }) => {
  if (!rating || !comment) {
    throw new ApiError(400, "Rating and comment are required");
  }

  const product = await Product.findById(productId);
  if (!product) throw new ApiError(404, "Product not found");

  // Verify buyer status
  const hasPurchased = await Order.exists({
    user: userId,
    "items.product": productId,
    orderStatus: { $in: ["confirmed", "shipped", "delivered"] },
  });

  if (!hasPurchased) {
    throw new ApiError(403, "Only verified buyers can review this product");
  }

  const existing = await Review.findOne({ product: productId, user: userId });
  if (existing) {
    throw new ApiError(409, "You have already reviewed this product");
  }

  const review = await Review.create({
    product: productId,
    user: userId,
    rating: Number(rating),
    comment,
  });

  return await review.populate("user", "name");
};

export const getProductReviewsService = async (productId) => {
  return await Review.find({ product: productId })
    .populate("user", "name")
    .sort({ createdAt: -1 });
};

export const deleteReviewService = async (reviewId, user) => {
  const review = await Review.findById(reviewId);
  if (!review) throw new ApiError(404, "Review not found");

  if (user.role !== "admin" && review.user.toString() !== user._id.toString()) {
    throw new ApiError(403, "Forbidden: You cannot delete this review");
  }

  await Review.findOneAndDelete({ _id: reviewId });
};