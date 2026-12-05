import Category from "../models/Category.js";
import Product from "../models/Product.js";

export const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find().sort({ name: 1 }).lean();
    const counts = await Product.aggregate([{ $group: { _id: "$category", count: { $sum: 1 } } }]);
    const countMap = Object.fromEntries(counts.map((c) => [c._id.toString(), c.count]));
    res.json({ categories: categories.map((cat) => ({ ...cat, productCount: countMap[cat._id.toString()] || 0 })) });
  } catch (err) { next(err); }
};

export const createCategory = async (req, res, next) => {
  try {
    const { name, description, icon, image } = req.body;
    if (!name) return res.status(400).json({ message: "Category name is required." });
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    const category = await Category.create({ name, slug, description, icon, image });
    res.status(201).json({ category });
  } catch (err) { next(err); }
};

export const deleteCategory = async (req, res, next) => {
  try {
    await Category.findByIdAndDelete(req.params.id);
    res.json({ message: "Category deleted." });
  } catch (err) { next(err); }
};
