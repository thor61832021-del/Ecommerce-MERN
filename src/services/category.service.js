// src/services/category.service.js
import { Product } from "../models/product.model.js";
import { Category } from "../models/category.model.js";
import { ApiError } from "../utils/ApiError.js";

export const createCategoryService = async ({ name, description }) => {
  if (!name) throw new ApiError(400, "Category name is required");

  const exists = await Category.findOne({ name: { $regex: `^${name}$`, $options: "i" } });
  if (exists) throw new ApiError(409, "Category already exists");

  return await Category.create({ name, description });
};

export const getAllCategoriesService = async () => {
  return await Category.find({ isActive: true }).sort({ name: 1 });
};

export const deleteCategoryService = async (categoryId) => {
  const category = await Category.findById(categoryId);
  if (!category) throw new ApiError(404, "Category not found");

  const productsUsingCategory = await Product.countDocuments({ category: categoryId });
  if (productsUsingCategory > 0) {
    throw new ApiError(
      400,
      `Cannot delete category: ${productsUsingCategory} product(s) still belong to it`
    );
  }

  await category.deleteOne();
};