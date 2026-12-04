// src/services/cart.service.js
import { Cart } from "../models/cart.model.js";
import { Product } from "../models/product.model.js";
import { ApiError } from "../utils/ApiError.js";

const buildPopulatedCart = async (userId) => {
  const cart = await Cart.findOne({ user: userId }).populate({
    path: "items.product",
    select: "title slug price discountPrice stock images isActive",
  });

  if (!cart) {
    return { items: [], subtotal: 0, totalItems: 0 };
  }

  let subtotal = 0;
  let totalItems = 0;
  const validItems = [];

  for (const item of cart.items) {
    if (!item.product || !item.product.isActive) continue;

    const effectivePrice = item.product.discountPrice ?? item.product.price;
    const itemTotal = effectivePrice * item.quantity;

    subtotal += itemTotal;
    totalItems += item.quantity;

    validItems.push({
      product: item.product,
      quantity: item.quantity,
      unitPrice: effectivePrice,
      itemTotal,
    });
  }

  return {
    _id: cart._id,
    items: validItems,
    subtotal,
    totalItems,
  };
};

export const getCartService = async (userId) => {
  return await buildPopulatedCart(userId);
};

export const addToCartService = async (userId, { productId, quantity = 1 }) => {
  const qty = Number(quantity);
  if (!productId || qty < 1) {
    throw new ApiError(400, "Valid productId and quantity (>= 1) are required");
  }

  const product = await Product.findOne({ _id: productId, isActive: true });
  if (!product) {
    throw new ApiError(404, "Product not found or unavailable");
  }

  let cart = await Cart.findOne({ user: userId });
  if (!cart) {
    cart = new Cart({ user: userId, items: [] });
  }

  const existingIndex = cart.items.findIndex(
    (item) => item.product.toString() === productId
  );

  const newQty = existingIndex > -1 ? cart.items[existingIndex].quantity + qty : qty;

  if (newQty > product.stock) {
    throw new ApiError(400, `Only ${product.stock} unit(s) available in stock`);
  }

  if (existingIndex > -1) {
    cart.items[existingIndex].quantity = newQty;
  } else {
    cart.items.push({ product: productId, quantity: qty });
  }

  await cart.save();
  return await buildPopulatedCart(userId);
};

export const updateCartItemService = async (userId, productId, quantity) => {
  const qty = Number(quantity);
  if (qty < 0) throw new ApiError(400, "Quantity cannot be negative");

  const cart = await Cart.findOne({ user: userId });
  if (!cart) throw new ApiError(404, "Cart not found");

  if (qty === 0) {
    cart.items = cart.items.filter((item) => item.product.toString() !== productId);
    await cart.save();
    return await buildPopulatedCart(userId);
  }

  const product = await Product.findOne({ _id: productId, isActive: true });
  if (!product) throw new ApiError(404, "Product not found");
  if (qty > product.stock) {
    throw new ApiError(400, `Only ${product.stock} unit(s) available in stock`);
  }

  const item = cart.items.find((i) => i.product.toString() === productId);
  if (!item) throw new ApiError(404, "Item not in cart");

  item.quantity = qty;
  await cart.save();
  return await buildPopulatedCart(userId);
};

export const removeFromCartService = async (userId, productId) => {
  const cart = await Cart.findOne({ user: userId });
  if (!cart) throw new ApiError(404, "Cart not found");

  cart.items = cart.items.filter((item) => item.product.toString() !== productId);
  await cart.save();
  return await buildPopulatedCart(userId);
};

export const clearCartService = async (userId) => {
  await Cart.findOneAndUpdate({ user: userId }, { $set: { items: [] } });
};