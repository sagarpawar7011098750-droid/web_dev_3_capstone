import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET || "voltkart_dev_secret_2026", { expiresIn: "7d" });

const formatUser = (u) => ({
  _id: u._id, name: u.name, email: u.email, role: u.role, phone: u.phone,
  addresses: u.addresses, defaultPincode: u.defaultPincode, isPrime: u.isPrime,
  walletBalance: u.walletBalance, createdAt: u.createdAt,
});

export const register = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: "Name, email, and password are required." });
    if (password.length < 6) return res.status(400).json({ message: "Password must be at least 6 characters." });
    const exists = await User.findOne({ email: email.toLowerCase().trim() });
    if (exists) return res.status(409).json({ message: "An account with this email already exists." });
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name: name.trim(), email: email.toLowerCase().trim(), passwordHash, phone: phone || "", walletBalance: 500 });
    res.status(201).json({ token: signToken(user._id), user: formatUser(user) });
  } catch (err) { next(err); }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: "Email and password are required." });
    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ message: "Invalid email or password." });
    }
    res.json({ token: signToken(user._id), user: formatUser(user) });
  } catch (err) { next(err); }
};

export const getMe = async (req, res) => res.json({ user: formatUser(req.user) });

export const updateProfile = async (req, res, next) => {
  try {
    const { name, phone, defaultPincode } = req.body;
    const user = await User.findById(req.user._id);
    if (name) user.name = name.trim();
    if (phone !== undefined) user.phone = phone.trim();
    if (defaultPincode) user.defaultPincode = defaultPincode.trim();
    await user.save();
    res.json({ user: formatUser(user) });
  } catch (err) { next(err); }
};

export const toggleVoltPlus = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    user.isPrime = !user.isPrime;
    await user.save();
    res.json({ user: formatUser(user), message: user.isPrime ? "VoltPlus Membership Activated!" : "VoltPlus Membership Cancelled." });
  } catch (err) { next(err); }
};

export const addAddress = async (req, res, next) => {
  try {
    const { label, fullName, phone, line1, line2, city, state, pincode, isDefault } = req.body;
    if (!fullName || !phone || !line1 || !city || !state || !pincode) {
      return res.status(400).json({ message: "Please fill all required address fields." });
    }
    const user = await User.findById(req.user._id);
    if (isDefault || user.addresses.length === 0) user.addresses.forEach((a) => (a.isDefault = false));
    user.addresses.push({ label: label || "Home", fullName, phone, line1, line2: line2 || "", city, state, pincode, isDefault: Boolean(isDefault || user.addresses.length === 0) });
    user.defaultPincode = pincode;
    await user.save();
    res.status(201).json({ user: formatUser(user) });
  } catch (err) { next(err); }
};

export const deleteAddress = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    user.addresses = user.addresses.filter((a) => a._id.toString() !== req.params.addressId);
    if (user.addresses.length > 0 && !user.addresses.some((a) => a.isDefault)) user.addresses[0].isDefault = true;
    await user.save();
    res.json({ user: formatUser(user) });
  } catch (err) { next(err); }
};

export const setDefaultAddress = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    user.addresses.forEach((a) => {
      a.isDefault = a._id.toString() === req.params.addressId;
      if (a.isDefault) user.defaultPincode = a.pincode;
    });
    await user.save();
    res.json({ user: formatUser(user) });
  } catch (err) { next(err); }
};

export const getRecentlyViewed = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate({ path: "recentlyViewed", populate: { path: "category", select: "name slug" } });
    res.json({ products: (user?.recentlyViewed || []).filter(Boolean) });
  } catch (err) { next(err); }
};
