// src/controllers/cart.controller.js
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import {
  getCartService,
  addToCartService,
  updateCartItemService,
  removeFromCartService,
  clearCartService,
} from "../services/cart.service.js";

export const getCart = asyncHandler(async (req, res) => {
  const cart = await getCartService(req.user._id);
  return res.status(200).json(new ApiResponse(200, cart, "Cart fetched"));
});

export const addToCart = asyncHandler(async (req, res) => {
  const cart = await addToCartService(req.user._id, req.body);
  return res.status(200).json(new ApiResponse(200, cart, "Item added to cart"));
});

export const updateCartItem = asyncHandler(async (req, res) => {
  const cart = await updateCartItemService(req.user._id, req.params.productId, req.body.quantity);
  return res.status(200).json(new ApiResponse(200, cart, "Cart updated"));
});

export const removeFromCart = asyncHandler(async (req, res) => {
  const cart = await removeFromCartService(req.user._id, req.params.productId);
  return res.status(200).json(new ApiResponse(200, cart, "Item removed from cart"));
});

export const clearCart = asyncHandler(async (req, res) => {
  await clearCartService(req.user._id);
  return res.status(200).json(new ApiResponse(200, { items: [], subtotal: 0, totalItems: 0 }, "Cart cleared"));
});