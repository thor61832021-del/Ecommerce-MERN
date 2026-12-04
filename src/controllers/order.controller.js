// src/controllers/order.controller.js
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import {
  placeOrderService,
  getMyOrdersService,
  getOrderByIdService,
  getAllOrdersAdminService,
  updateOrderStatusService,
} from "../services/order.service.js";

export const placeOrder = asyncHandler(async (req, res) => {
  const order = await placeOrderService(req.user._id, req.body);
  return res.status(201).json(new ApiResponse(201, order, "Order placed successfully"));
});

export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await getMyOrdersService(req.user._id);
  return res.status(200).json(new ApiResponse(200, orders, "Orders fetched"));
});

export const getOrderDetails = asyncHandler(async (req, res) => {
  const order = await getOrderByIdService(req.params.id, req.user);
  return res.status(200).json(new ApiResponse(200, order, "Order details fetched"));
});

export const getAllOrdersAdmin = asyncHandler(async (req, res) => {
  const result = await getAllOrdersAdminService(req.query);
  return res.status(200).json(new ApiResponse(200, result, "All orders fetched"));
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const order = await updateOrderStatusService(req.params.id, req.body.orderStatus);
  return res.status(200).json(new ApiResponse(200, order, "Order status updated"));
});