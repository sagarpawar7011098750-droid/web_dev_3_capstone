import Order from "../models/Order.js";
import Cart from "../models/Cart.js";
import Product from "../models/Product.js";
import Coupon from "../models/Coupon.js";
import User from "../models/User.js";

export const createOrder = async (req, res, next) => {
  try {
    const { shippingAddress, paymentMethod = "UPI", paymentDetails = {}, couponCode = "", buyNowItem = null } = req.body;
    if (!shippingAddress || !shippingAddress.fullName || !shippingAddress.line1 || !shippingAddress.pincode) {
      return res.status(400).json({ message: "Valid shipping address is required." });
    }
    let orderItems = [], mrpTotal = 0, subtotal = 0;

    if (buyNowItem && buyNowItem.productId) {
      const product = await Product.findById(buyNowItem.productId);
      if (!product) return res.status(404).json({ message: "Product not found." });
      const qty = Math.max(1, Number(buyNowItem.quantity) || 1);
      if (product.stock < qty) return res.status(400).json({ message: `Only ${product.stock} unit(s) left in stock.` });
      let delta = 0;
      if (buyNowItem.variantLabel && product.variants?.length) {
        const v = product.variants.find((x) => x.label === buyNowItem.variantLabel);
        if (v) delta = v.priceDelta || 0;
      }
      const unitPrice = product.price + delta, unitMrp = product.mrp + delta;
      mrpTotal += unitMrp * qty; subtotal += unitPrice * qty;
      orderItems.push({ product: product._id, title: product.title, brand: product.brand, image: product.images?.[0] || "", variantLabel: buyNowItem.variantLabel || "", price: unitPrice, mrp: unitMrp, quantity: qty });
      product.stock -= qty; product.soldCount = (product.soldCount || 0) + qty;
      await product.save();
    } else {
      const cart = await Cart.findOne({ user: req.user._id }).populate("items.product");
      if (!cart || cart.items.length === 0) return res.status(400).json({ message: "Your cart is empty." });
      for (const item of cart.items) {
        const prod = item.product;
        if (!prod) continue;
        if (prod.stock < item.quantity) return res.status(400).json({ message: `Insufficient stock for ${prod.title}.` });
        const unitPrice = prod.price + (item.priceDelta || 0), unitMrp = prod.mrp + (item.priceDelta || 0);
        mrpTotal += unitMrp * item.quantity; subtotal += unitPrice * item.quantity;
        orderItems.push({ product: prod._id, title: prod.title, brand: prod.brand, image: prod.images?.[0] || "", variantLabel: item.variantLabel || "", price: unitPrice, mrp: unitMrp, quantity: item.quantity });
      }
      for (const item of cart.items) {
        if (item.product) await Product.findByIdAndUpdate(item.product._id, { $inc: { stock: -item.quantity, soldCount: item.quantity } });
      }
      cart.items = []; await cart.save();
    }

    let couponDiscount = 0, appliedCode = "";
    if (couponCode) {
      const coupon = await Coupon.findOne({ code: couponCode.trim().toUpperCase(), isActive: true, expiresAt: { $gt: new Date() } });
      if (coupon && subtotal >= coupon.minOrderAmount && coupon.usedCount < coupon.usageLimit) {
        couponDiscount = coupon.discountType === "percent" ? Math.round((subtotal * coupon.discountValue) / 100) : coupon.discountValue;
        if (coupon.maxDiscount > 0) couponDiscount = Math.min(couponDiscount, coupon.maxDiscount);
        couponDiscount = Math.min(couponDiscount, subtotal);
        appliedCode = coupon.code; coupon.usedCount += 1; await coupon.save();
      }
    }

    const user = await User.findById(req.user._id);
    const deliveryFee = user.isPrime || subtotal >= 499 ? 0 : 49;
    const totalAmount = Math.max(0, subtotal - couponDiscount + deliveryFee);
    const taxAmount = Math.round(totalAmount - totalAmount / 1.18);

    if (paymentMethod === "WALLET") {
      if (user.walletBalance < totalAmount) return res.status(400).json({ message: "Insufficient VoltPay Wallet balance." });
      user.walletBalance -= totalAmount; await user.save();
    }

    const order = await Order.create({
      orderNumber: `VK-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`,
      invoiceNumber: `INV-VK-${Math.floor(1000000 + Math.random() * 9000000)}`,
      user: req.user._id, items: orderItems, shippingAddress, paymentMethod,
      paymentStatus: paymentMethod === "COD" ? "pending" : "paid",
      paymentDetails: { transactionId: paymentMethod === "COD" ? "PAY_ON_DELIVERY" : `TXN${Date.now()}`, summary: paymentDetails.summary || paymentMethod },
      pricing: { mrpTotal, subtotal, productDiscount: Math.max(0, mrpTotal - subtotal), couponCode: appliedCode, couponDiscount, deliveryFee, taxAmount, totalAmount },
      orderStatus: "confirmed",
      estimatedDelivery: new Date(Date.now() + (user.isPrime ? 2 : 4) * 86400000),
      trackingHistory: [
        { status: "placed", message: "Order received by VoltKart.", location: "Online Store", timestamp: new Date() },
        { status: "confirmed", message: "Seller confirmed your order and initiated packaging.", location: "VoltKart Delhi NCR Fulfillment Center", timestamp: new Date(Date.now() + 60000) },
      ],
    });
    res.status(201).json({ order });
  } catch (err) { next(err); }
};

export const getMyOrders = async (req, res, next) => {
  try { res.json({ orders: await Order.find({ user: req.user._id }).sort({ createdAt: -1 }).lean() }); } catch (err) { next(err); }
};

export const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate("user", "name email").lean();
    if (!order) return res.status(404).json({ message: "Order not found." });
    if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== "admin") return res.status(403).json({ message: "Access denied." });
    res.json({ order });
  } catch (err) { next(err); }
};

export const cancelOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found." });
    if (order.user.toString() !== req.user._id.toString() && req.user.role !== "admin") return res.status(403).json({ message: "Not authorized." });
    if (["delivered", "cancelled", "returned"].includes(order.orderStatus)) return res.status(400).json({ message: `Order cannot be cancelled in ${order.orderStatus} state.` });
    order.orderStatus = "cancelled"; order.cancelReason = req.body.reason || "Cancelled by customer";
    if (order.paymentStatus === "paid") order.paymentStatus = "refunded";
    order.trackingHistory.push({ status: "cancelled", message: `Order cancelled. Reason: ${order.cancelReason}`, location: "Customer Portal" });
    for (const item of order.items) await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
    await order.save();
    res.json({ order, message: "Order cancelled and stock restored." });
  } catch (err) { next(err); }
};

export const returnOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found." });
    if (order.user.toString() !== req.user._id.toString()) return res.status(403).json({ message: "Not authorized." });
    if (order.orderStatus !== "delivered") return res.status(400).json({ message: "Only delivered orders can be returned." });
    order.orderStatus = "returned"; order.returnReason = req.body.reason || "Item did not match expectations";
    order.paymentStatus = "refunded";
    order.trackingHistory.push({ status: "returned", message: `Return approved & refund initiated. Reason: ${order.returnReason}`, location: "Returns Desk" });
    await order.save();
    res.json({ order, message: "Return request submitted." });
  } catch (err) { next(err); }
};
