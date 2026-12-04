// src/controllers/product.controller.js
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import {
  createProductService,
  getProductsService,
  getProductBySlugOrIdService,
  updateProductService,
  deleteProductService,
} from "../services/product.service.js";

export const createProduct = asyncHandler(async (req, res) => {
  const product = await createProductService(req.body, req.files, req.user._id);
  return res.status(201).json(new ApiResponse(201, product, "Product created successfully"));
});

export const getProducts = asyncHandler(async (req, res) => {
  const result = await getProductsService(req.query);
  return res.status(200).json(new ApiResponse(200, result, "Products fetched successfully"));
});

export const getProductDetails = asyncHandler(async (req, res) => {
  const product = await getProductBySlugOrIdService(req.params.identifier);
  return res.status(200).json(new ApiResponse(200, product, "Product details fetched"));
});

export const deleteProduct = asyncHandler(async (req, res) => {
  await deleteProductService(req.params.id);
  return res.status(200).json(new ApiResponse(200, {}, "Product deleted successfully"));
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await updateProductService(req.params.id, req.body);
  return res.status(200).json(new ApiResponse(200, product, "Product updated successfully"));
});