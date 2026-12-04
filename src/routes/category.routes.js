// src/routes/category.routes.js
import { Router } from "express";
import {
  createCategory,
  getAllCategories,
  deleteCategory,
} from "../controllers/category.controller.js";
import { verifyJWT, authorizeRoles } from "../middlewares/auth.middleware.js";

const router = Router();

router.get("/", getAllCategories);
router.post("/", verifyJWT, authorizeRoles("admin"), createCategory);
router.delete("/:id", verifyJWT, authorizeRoles("admin"), deleteCategory);

export default router;