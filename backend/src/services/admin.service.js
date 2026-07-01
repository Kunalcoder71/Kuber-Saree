import { User } from "../models/user.model.js";
import { Product } from "../models/product.model.js";
import { Order } from "../models/order.model.js";
import { ApiError } from "../utils/ApiError.js";
import { getPagination } from "../utils/helpers.js";

export const getAllUsers = async ({ page, limit, search, role }) => {
  const { pageNum, limitNum, skip } = getPagination(page, limit);
  const filter = {};
  if (role) filter.role = role;
  if (search) {
    filter.$or = [{ name: new RegExp(search, "i") }, { email: new RegExp(search, "i") }];
  }

  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
    User.countDocuments(filter),
  ]);

  return { users, total, page: pageNum, pages: Math.ceil(total / limitNum) || 1 };
};

export const getUserById = async (id) => {
  const user = await User.findById(id);
  if (!user) throw new ApiError(404, "User not found");
  return user;
};

export const updateUserStatus = async (id, isActive) => {
  const user = await User.findByIdAndUpdate(id, { isActive }, { new: true });
  if (!user) throw new ApiError(404, "User not found");
  return user;
};

export const updateUserRole = async (id, role) => {
  const user = await User.findByIdAndUpdate(id, { role }, { new: true });
  if (!user) throw new ApiError(404, "User not found");
  return user;
};

/**
 * Aggregated stats for the admin dashboard homepage:
 * totals, low-stock alerts, recent orders, top products, revenue trend.
 */
export const getDashboardStats = async () => {
  const [
    totalUsers,
    totalProducts,
    totalOrders,
    revenueResult,
    lowStockProducts,
    recentOrders,
    topProducts,
    orderStatusBreakdown,
  ] = await Promise.all([
    User.countDocuments({ role: "customer" }),
    Product.countDocuments(),
    Order.countDocuments(),
    Order.aggregate([
      { $match: { paymentStatus: "paid" } },
      { $group: { _id: null, total: { $sum: "$pricing.total" } } },
    ]),
    Product.find({ stock: { $lte: 5 }, isActive: true }).select("name stock images sku").limit(10),
    Order.find().sort({ createdAt: -1 }).limit(5).populate("user", "name email"),
    Product.find().sort({ numReviews: -1, rating: -1 }).limit(5).select("name price images rating numReviews"),
    Order.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
  ]);

  const statusBreakdown = orderStatusBreakdown.reduce((acc, item) => {
    acc[item._id] = item.count;
    return acc;
  }, {});

  return {
    totalUsers,
    totalProducts,
    totalOrders,
    totalRevenue: revenueResult[0]?.total || 0,
    lowStockProducts,
    recentOrders,
    topProducts,
    orderStatusBreakdown: statusBreakdown,
  };
};

/**
 * Revenue trend over the last N days, grouped by day. Useful for charts.
 */
export const getRevenueTrend = async (days = 30) => {
  const since = new Date();
  since.setDate(since.getDate() - days);

  const trend = await Order.aggregate([
    { $match: { paymentStatus: "paid", createdAt: { $gte: since } } },
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
        revenue: { $sum: "$pricing.total" },
        orders: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  return trend;
};
