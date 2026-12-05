import Coupon from "../models/Coupon.js";

export const getActiveCoupons = async (req, res, next) => {
  try { res.json({ coupons: await Coupon.find({ isActive: true, expiresAt: { $gt: new Date() } }).sort({ minOrderAmount: 1 }).lean() }); } catch (err) { next(err); }
};

export const validateCoupon = async (req, res, next) => {
  try {
    const { code, subtotal } = req.body;
    if (!code) return res.status(400).json({ message: "Please enter a coupon code." });
    const coupon = await Coupon.findOne({ code: code.trim().toUpperCase(), isActive: true });
    if (!coupon) return res.status(404).json({ message: "Invalid or inactive coupon code." });
    if (coupon.expiresAt < new Date()) return res.status(400).json({ message: "This coupon has expired." });
    if (coupon.usedCount >= coupon.usageLimit) return res.status(400).json({ message: "Coupon usage limit reached." });
    if (Number(subtotal) < coupon.minOrderAmount) return res.status(400).json({ message: `Minimum order of ₹${coupon.minOrderAmount.toLocaleString("en-IN")} required for ${coupon.code}.` });
    let discount = coupon.discountType === "percent" ? Math.round((Number(subtotal) * coupon.discountValue) / 100) : coupon.discountValue;
    if (coupon.maxDiscount > 0) discount = Math.min(discount, coupon.maxDiscount);
    discount = Math.min(discount, Number(subtotal));
    res.json({ valid: true, code: coupon.code, description: coupon.description, discount });
  } catch (err) { next(err); }
};

export const createCoupon = async (req, res, next) => {
  try { res.status(201).json({ coupon: await Coupon.create({ ...req.body, code: req.body.code?.trim().toUpperCase() }) }); } catch (err) { next(err); }
};

export const toggleCoupon = async (req, res, next) => {
  try {
    const coupon = await Coupon.findById(req.params.id);
    if (!coupon) return res.status(404).json({ message: "Coupon not found." });
    coupon.isActive = !coupon.isActive; await coupon.save();
    res.json({ coupon });
  } catch (err) { next(err); }
};

export const deleteCoupon = async (req, res, next) => {
  try { await Coupon.findByIdAndDelete(req.params.id); res.json({ message: "Coupon deleted." }); } catch (err) { next(err); }
};
