// src/services/order.service.js
import crypto from "crypto";
import { Order } from "../models/order.model.js";
import { Product } from "../models/product.model.js";
import { ApiError } from "../utils/ApiError.js";
import { getCartService, clearCartService } from "./cart.service.js";

const generateOrderNumber = () => {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const randomPart = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `ORD-${datePart}-${randomPart}`;
};

export const placeOrderService = async (userId, { shippingAddress, paymentMethod = "COD" }) => {
  if (
    !shippingAddress ||
    !shippingAddress.fullName ||
    !shippingAddress.phone ||
    !shippingAddress.street ||
    !shippingAddress.city ||
    !shippingAddress.postalCode
  ) {
    throw new ApiError(400, "Complete shippingAddress (fullName, phone, street, city, postalCode) is required");
  }

  const cart = await getCartService(userId);
  if (!cart.items || cart.items.length === 0) {
    throw new ApiError(400, "Your cart is empty");
  }

  const deductedItems = [];
  const orderItems = [];

  try {
    // 1. Atomically reserve/deduct stock for each cart item
    for (const item of cart.items) {
      const updatedProduct = await Product.findOneAndUpdate(
        {
          _id: item.product._id,
          isActive: true,
          stock: { $gte: item.quantity },
        },
        { $inc: { stock: -item.quantity } },
        { new: true }
      );

      if (!updatedProduct) {
        throw new ApiError(
          400,
          `Insufficient stock for "${item.product.title}". Please adjust your cart.`
        );
      }

      deductedItems.push({ productId: item.product._id, quantity: item.quantity });

      orderItems.push({
        product: updatedProduct._id,
        title: updatedProduct.title,
        image: updatedProduct.images?.[0]?.url || "",
        unitPrice: item.unitPrice,
        quantity: item.quantity,
      });
    }

    // 2. Calculate shipping (e.g., free shipping over Rs. 5,000, otherwise Rs. 250)
    const subtotal = cart.subtotal;
    const shippingFee = subtotal >= 5000 ? 0 : 250;
    const totalAmount = subtotal + shippingFee;

    // 3. Create immutable order snapshot
    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      user: userId,
      items: orderItems,
      shippingAddress,
      subtotal,
      shippingFee,
      totalAmount,
      paymentMethod,
      orderStatus: paymentMethod === "COD" ? "confirmed" : "pending",
    });

    // 4. Clear cart on COD order creation
    if (paymentMethod === "COD") {
      await clearCartService(userId);
    }

    return order;
  } catch (error) {
    // Compensating rollback: restore stock for any items already deducted
    if (deductedItems.length > 0) {
      await Promise.all(
        deductedItems.map((d) =>
          Product.findByIdAndUpdate(d.productId, { $inc: { stock: d.quantity } })
        )
      );
    }
    throw error;
  }
};

export const getMyOrdersService = async (userId) => {
  return await Order.find({ user: userId }).sort({ createdAt: -1 });
};

export const getOrderByIdService = async (orderId, user) => {
  const order = await Order.findById(orderId).populate("user", "name email");
  if (!order) throw new ApiError(404, "Order not found");

  // Customers can only view their own orders; admins can view any
  if (user.role !== "admin" && order.user._id.toString() !== user._id.toString()) {
    throw new ApiError(403, "Forbidden: You cannot view this order");
  }
  return order;
};

// Admin: Get all orders & update order status (with automatic stock restoration on cancel)
export const getAllOrdersAdminService = async ({ status, page = 1, limit = 20 }) => {
  const filter = {};
  if (status) filter.orderStatus = status;

  const pageNum = Math.max(1, Number(page));
  const limitNum = Math.min(50, Math.max(1, Number(limit)));

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Order.countDocuments(filter),
  ]);

  return { orders, total, page: pageNum, totalPages: Math.ceil(total / limitNum) };
};

export const updateOrderStatusService = async (orderId, orderStatus) => {
  const validStatuses = ["pending", "confirmed", "shipped", "delivered", "cancelled"];
  if (!validStatuses.includes(orderStatus)) {
    throw new ApiError(400, `Invalid status. Allowed: ${validStatuses.join(", ")}`);
  }

  const order = await Order.findById(orderId);
  if (!order) throw new ApiError(404, "Order not found");

  if (order.orderStatus === "cancelled") {
    throw new ApiError(400, "Cancelled orders cannot be modified");
  }

  // Restore inventory if admin cancels an active order
  if (orderStatus === "cancelled") {
    await Promise.all(
      order.items.map((item) =>
        Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } })
      )
    );
  }

  if (orderStatus === "delivered" && order.paymentMethod === "COD") {
    order.paymentStatus = "paid";
  }

  order.orderStatus = orderStatus;
  await order.save();
  return order;
};