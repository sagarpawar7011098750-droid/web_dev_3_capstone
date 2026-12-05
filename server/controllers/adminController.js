import User from "../models/User.js";
import Product from "../models/Product.js";
import Order from "../models/Order.js";
import Category from "../models/Category.js";
import Coupon from "../models/Coupon.js";

export const getAdminStats = async (req, res, next) => {
  try {
    const [totalUsers, totalProducts, totalOrders, orders, lowStockProducts, categories, coupons] = await Promise.all([
      User.countDocuments(), Product.countDocuments(), Order.countDocuments(),
      Order.find().populate("user", "name email").sort({ createdAt: -1 }).lean(),
      Product.find({ stock: { $lte: 10 } }).populate("category", "name").sort({ stock: 1 }).limit(12).lean(),
      Category.find().lean(), Coupon.find().sort({ createdAt: -1 }).lean(),
    ]);
    const validOrders = orders.filter((o) => !["cancelled", "returned"].includes(o.orderStatus));
    const totalRevenue = validOrders.reduce((sum, o) => sum + (o.pricing?.totalAmount || 0), 0);
    const statusDistribution = {};
    orders.forEach((o) => { statusDistribution[o.orderStatus] = (statusDistribution[o.orderStatus] || 0) + 1; });
    const categoryStats = await Product.aggregate([
      { $group: { _id: "$category", productCount: { $sum: 1 }, totalSold: { $sum: "$soldCount" }, estimatedGMV: { $sum: { $multiply: ["$price", "$soldCount"] } } } },
      { $lookup: { from: "categories", localField: "_id", foreignField: "_id", as: "cat" } },
      { $unwind: "$cat" },
      { $project: { name: "$cat.name", productCount: 1, totalSold: 1, estimatedGMV: 1 } },
      { $sort: { estimatedGMV: -1 } },
    ]);
    res.json({
      kpis: { totalRevenue, totalOrders, totalUsers, totalProducts, lowStockCount: lowStockProducts.length, activeCoupons: coupons.filter((c) => c.isActive).length },
      statusDistribution, categoryStats, lowStockProducts, recentOrders: orders.slice(0, 15), coupons, categories,
    });
  } catch (err) { next(err); }
};

export const getAllOrders = async (req, res, next) => {
  try { res.json({ orders: await Order.find().populate("user", "name email").sort({ createdAt: -1 }).lean() }); } catch (err) { next(err); }
};

export const updateOrderStatus = async (req, res, next) => {
  try {
    const { orderStatus, location = "VoltKart Logistics Hub" } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found." });
    const messages = {
      confirmed: "Order confirmed by seller.", packed: "Order packed and ready for courier pickup.",
      shipped: "Package dispatched via VoltKart Express.", out_for_delivery: "Delivery agent is out for delivery in your area.",
      delivered: "Package delivered successfully.", cancelled: "Order cancelled by administrator.",
    };
    order.orderStatus = orderStatus;
    if (orderStatus === "delivered") order.paymentStatus = "paid";
    order.trackingHistory.push({ status: orderStatus, message: messages[orderStatus] || `Order status updated to ${orderStatus}.`, location });
    await order.save();
    res.json({ order });
  } catch (err) { next(err); }
};

export const getAllUsers = async (req, res, next) => {
  try { res.json({ users: await User.find().select("-passwordHash").sort({ createdAt: -1 }).lean() }); } catch (err) { next(err); }
};
