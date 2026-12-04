// src/services/product.service.js
import { Product } from "../models/product.model.js";
import { Category } from "../models/category.model.js";
import { ApiError } from "../utils/ApiError.js";
import { uploadToCloudinary, deleteFromCloudinary } from "../config/cloudinary.js";

export const createProductService = async (payload, files, userId) => {
  if (!files || files.length === 0) {
    throw new ApiError(400, "At least one product image is required");
  }

  const categoryExists = await Category.findById(payload.category);
  if (!categoryExists) {
    throw new ApiError(404, "Selected category does not exist");
  }

  // Upload all images concurrently to Cloudinary
  const uploadedImages = await Promise.all(
    files.map((file) => uploadToCloudinary(file.path, "ecommerce/products"))
  );

  try {
    const product = await Product.create({
      ...payload,
      price: Number(payload.price),
      discountPrice: payload.discountPrice ? Number(payload.discountPrice) : undefined,
      stock: Number(payload.stock),
      images: uploadedImages,
      createdBy: userId,
    });

    return product;
  } catch (dbError) {
    // Rollback uploaded Cloudinary images if DB save fails
    await Promise.all(uploadedImages.map((img) => deleteFromCloudinary(img.publicId)));
    throw dbError;
  }
};

export const getProductsService = async (queryParams) => {
  const {
    search,
    category,
    brand,
    minPrice,
    maxPrice,
    inStock,
    featured,
    sort = "newest",
    page = 1,
    limit = 12,
  } = queryParams;

  const filter = { isActive: true };

  if (search) {
    filter.$text = { $search: search };
  }
  if (category) {
    filter.category = category;
  }
  if (brand) {
    filter.brand = { $regex: brand, $options: "i" };
  }
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }
  if (inStock === "true") {
    filter.stock = { $gt: 0 };
  }
  if (featured === "true") {
    filter.isFeatured = true;
  }

  const sortMap = {
    newest: { createdAt: -1 },
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    rating: { ratingsAverage: -1 },
  };
  const sortOrder = sortMap[sort] || sortMap.newest;

  const pageNum = Math.max(1, Number(page));
  const limitNum = Math.min(50, Math.max(1, Number(limit)));
  const skip = (pageNum - 1) * limitNum;

  const [products, totalItems] = await Promise.all([
    Product.find(filter)
      .populate("category", "name slug")
      .sort(sortOrder)
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Product.countDocuments(filter),
  ]);

  return {
    products,
    pagination: {
      totalItems,
      totalPages: Math.ceil(totalItems / limitNum),
      currentPage: pageNum,
      limit: limitNum,
      hasNextPage: pageNum * limitNum < totalItems,
      hasPrevPage: pageNum > 1,
    },
  };
};

export const getProductBySlugOrIdService = async (identifier) => {
  const isObjectId = /^[0-9a-fA-F]{24}$/.test(identifier);
  const query = isObjectId ? { _id: identifier } : { slug: identifier };

  const product = await Product.findOne({ ...query, isActive: true }).populate(
    "category",
    "name slug"
  );

  if (!product) {
    throw new ApiError(404, "Product not found");
  }
  return product;
};

export const deleteProductService = async (productId) => {
  const product = await Product.findById(productId);
  if (!product) {
    throw new ApiError(404, "Product not found");
  }

  // Delete images from Cloudinary first
  await Promise.all(product.images.map((img) => deleteFromCloudinary(img.publicId)));
  await product.deleteOne();
};

export const updateProductService = async (productId, payload) => {
  const product = await Product.findById(productId);
  if (!product) {
    throw new ApiError(404, "Product not found");
  }

  if (payload.title !== undefined) product.title = payload.title;
  if (payload.description !== undefined) product.description = payload.description;
  if (payload.price !== undefined) product.price = Number(payload.price);
  if (payload.discountPrice !== undefined) {
    product.discountPrice =
      payload.discountPrice === "" || payload.discountPrice === null
        ? undefined
        : Number(payload.discountPrice);
  }
  if (payload.stock !== undefined) product.stock = Number(payload.stock);
  if (payload.brand !== undefined) product.brand = payload.brand;
  if (payload.category !== undefined) product.category = payload.category;
  if (payload.isFeatured !== undefined) product.isFeatured = Boolean(payload.isFeatured);

  await product.save();
  return await product.populate("category", "name slug");
};