// src/routes/review.routes.js
import { Router } from "express";
import {
  createReview,
  getProductReviews,
  deleteReview,
} from "../controllers/review.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

router.get("/product/:productId", getProductReviews);
router.post("/product/:productId", verifyJWT, createReview);
router.delete("/:reviewId", verifyJWT, deleteReview);

export default router;