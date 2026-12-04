// src/controllers/review.controller.js
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import {
  createReviewService,
  getProductReviewsService,
  deleteReviewService,
} from "../services/review.service.js";

export const createReview = asyncHandler(async (req, res) => {
  const review = await createReviewService(req.user._id, req.params.productId, req.body);
  return res.status(201).json(new ApiResponse(201, review, "Review submitted"));
});

export const getProductReviews = asyncHandler(async (req, res) => {
  const reviews = await getProductReviewsService(req.params.productId);
  return res.status(200).json(new ApiResponse(200, reviews, "Reviews fetched"));
});

export const deleteReview = asyncHandler(async (req, res) => {
  await deleteReviewService(req.params.reviewId, req.user);
  return res.status(200).json(new ApiResponse(200, {}, "Review deleted"));
});