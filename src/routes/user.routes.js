// src/routes/user.routes.js
import { Router } from "express";
import {
  addAddress,
  deleteAddress,
  getAdminDashboardStats,
} from "../controllers/user.controller.js";
import { verifyJWT, authorizeRoles } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(verifyJWT);

// Customer address book
router.post("/addresses", addAddress);
router.delete("/addresses/:addressId", deleteAddress);

// Admin analytics overview
router.get("/admin/dashboard", authorizeRoles("admin"), getAdminDashboardStats);

export default router;