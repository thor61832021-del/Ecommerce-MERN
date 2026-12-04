// src/services/admin.service.js
import { Order } from "../models/order.model.js";
import { Product } from "../models/product.model.js";
import { User } from "../models/user.model.js";

export const getDashboardStatsService = async () => {
  const [orderStats, totalUsers, totalProducts, lowStockProducts, recentOrders] =
    await Promise.all([
      Order.aggregate([
        {
          $group: {
            _id: "$orderStatus",
            count: { $sum: 1 },
            revenue: {
              $sum: {
                $cond: [{ $ne: ["$orderStatus", "cancelled"] }, "$totalAmount", 0],
              },
            },
          },
        },
      ]),
      User.countDocuments({ role: "customer" }),
      Product.countDocuments({ isActive: true }),
      Product.find({ isActive: true, stock: { $lte: 5 } })
        .select("title stock price sku")
        .sort({ stock: 1 })
        .limit(10)
        .lean(),
      Order.find()
        .populate("user", "name email")
        .select("orderNumber totalAmount orderStatus paymentStatus createdAt")
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
    ]);

  let totalRevenue = 0;
  let totalOrders = 0;
  const ordersByStatus = {};

  for (const item of orderStats) {
    totalRevenue += item.revenue;
    totalOrders += item.count;
    ordersByStatus[item._id] = item.count;
  }

  return {
    summary: {
      totalRevenue,
      totalOrders,
      totalCustomers: totalUsers,
      totalProducts,
    },
    ordersByStatus,
    lowStockProducts,
    recentOrders,
  };
};