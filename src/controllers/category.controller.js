// src/controllers/category.controller.js
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import {
  createCategoryService,
  getAllCategoriesService,
  deleteCategoryService,
} from "../services/category.service.js";

export const createCategory = asyncHandler(async (req, res) => {
  const category = await createCategoryService(req.body);
  return res.status(201).json(new ApiResponse(201, category, "Category created"));
});

export const getAllCategories = asyncHandler(async (req, res) => {
  const categories = await getAllCategoriesService();
  return res.status(200).json(new ApiResponse(200, categories, "Categories fetched"));
});

export const deleteCategory = asyncHandler(async (req, res) => {
  await deleteCategoryService(req.params.id);
  return res.status(200).json(new ApiResponse(200, {}, "Category deleted"));
});