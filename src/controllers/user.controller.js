// src/controllers/user.controller.js
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { addAddressService, deleteAddressService } from "../services/user.service.js";
import { getDashboardStatsService } from "../services/admin.service.js";

export const addAddress = asyncHandler(async (req, res) => {
  const addresses = await addAddressService(req.user._id, req.body);
  return res.status(201).json(new ApiResponse(201, addresses, "Address saved"));
});

export const deleteAddress = asyncHandler(async (req, res) => {
  const addresses = await deleteAddressService(req.user._id, req.params.addressId);
  return res.status(200).json(new ApiResponse(200, addresses, "Address deleted"));
});

export const getAdminDashboardStats = asyncHandler(async (req, res) => {
  const stats = await getDashboardStatsService();
  return res.status(200).json(new ApiResponse(200, stats, "Dashboard stats fetched"));
});