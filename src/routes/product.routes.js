// src/routes/product.routes.js
import { Router } from "express";
import {
  createProduct,
  getProducts,
  getProductDetails,
  updateProduct,
  deleteProduct,
} from "../controllers/product.controller.js";
import { verifyJWT, authorizeRoles } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";

const router = Router();

// Public storefront routes
router.get("/", getProducts);
router.get("/:identifier", getProductDetails);

// Admin-only routes
router.post(
  "/",
  verifyJWT,
  authorizeRoles("admin"),
  upload.array("images", 5),
  createProduct
);
router.patch("/:id", verifyJWT, authorizeRoles("admin"), updateProduct);
router.delete("/:id", verifyJWT, authorizeRoles("admin"), deleteProduct);

export default router;