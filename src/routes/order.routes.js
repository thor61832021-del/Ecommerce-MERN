// src/routes/order.routes.js
import { Router } from "express";
import {
  placeOrder,
  getMyOrders,
  getOrderDetails,
  getAllOrdersAdmin,
  updateOrderStatus,
} from "../controllers/order.controller.js";
import { verifyJWT, authorizeRoles } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(verifyJWT);

// Customer routes
router.post("/", placeOrder);
router.get("/my-orders", getMyOrders);

// Admin routes (keep /admin/* above /:id so Express doesn't treat "admin" as an :id!)
router.get("/admin/all", authorizeRoles("admin"), getAllOrdersAdmin);
router.patch("/admin/:id/status", authorizeRoles("admin"), updateOrderStatus);

// Shared details route (service checks ownership or admin role)
router.get("/:id", getOrderDetails);

export default router;