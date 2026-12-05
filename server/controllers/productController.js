import mongoose from "mongoose";
import Product from "../models/Product.js";
import Category from "../models/Category.js";
import Review from "../models/Review.js";
import Question from "../models/Question.js";
import Order from "../models/Order.js";
import User from "../models/User.js";

export const getHomeMerchandising = async (req, res, next) => {
  try {
    const [categories, flashDeals, bestsellers, topRated, dealsUnder2000, featured] = await Promise.all([
      Category.find().sort({ name: 1 }).lean(),
      Product.find({ isFlashDeal: true, stock: { $gt: 0 } }).populate("category", "name slug").sort({ discountPercent: -1 }).limit(8).lean(),
      Product.find({ isBestseller: true }).populate("category", "name slug").sort({ soldCount: -1 }).limit(8).lean(),
      Product.find({ rating: { $gte: 4.5 } }).populate("category", "name slug").sort({ rating: -1, numReviews: -1 }).limit(8).lean(),
      Product.find({ price: { $lte: 2000 }, stock: { $gt: 0 } }).populate("category", "name slug").sort({ discountPercent: -1 }).limit(8).lean(),
      Product.find({ isFeatured: true }).populate("category", "name slug").sort({ createdAt: -1 }).limit(8).lean(),
    ]);
    res.json({ categories, flashDeals, bestsellers, topRated, dealsUnder2000, featured });
  } catch (err) { next(err); }
};

export const getAutocomplete = async (req, res, next) => {
  try {
    const q = (req.query.q || "").trim();
    if (!q) return res.json({ products: [], categories: [], brands: [] });
    const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    const [products, categories, brands] = await Promise.all([
      Product.find({ $or: [{ title: regex }, { brand: regex }, { tags: regex }] }).select("title slug brand price mrp discountPercent images rating").limit(6).lean(),
      Category.find({ name: regex }).select("name slug").limit(4).lean(),
      Product.distinct("brand", { brand: regex }),
    ]);
    res.json({ products, categories, brands: brands.slice(0, 5) });
  } catch (err) { next(err); }
};

export const getProducts = async (req, res, next) => {
  try {
    const { search, category, brand, minPrice, maxPrice, minRating, minDiscount, inStock, assured, flashDeal, bestseller, featured, sort = "relevance", page = 1, limit = 16 } = req.query;
    const filter = {};
    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [{ title: regex }, { brand: regex }, { description: regex }, { subCategory: regex }, { tags: regex }];
    }
    if (category && category !== "all") {
      if (mongoose.Types.ObjectId.isValid(category)) filter.category = category;
      else {
        const catDoc = await Category.findOne({ slug: category.toLowerCase() });
        if (catDoc) filter.category = catDoc._id;
        else return res.json({ products: [], total: 0, page: 1, pages: 0, brands: [] });
      }
    }
    if (brand) {
      const brandList = brand.split(",").map((b) => b.trim()).filter(Boolean);
      if (brandList.length > 0) filter.brand = { $in: brandList.map((b) => new RegExp(`^${b}$`, "i")) };
    }
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    if (minRating) filter.rating = { $gte: Number(minRating) };
    if (minDiscount) filter.discountPercent = { $gte: Number(minDiscount) };
    if (inStock === "true") filter.stock = { $gt: 0 };
    if (assured === "true") filter.isAssured = true;
    if (flashDeal === "true") filter.isFlashDeal = true;
    if (bestseller === "true") filter.isBestseller = true;
    if (featured === "true") filter.isFeatured = true;

    const sortMap = {
      relevance: { isBestseller: -1, rating: -1, soldCount: -1 },
      price_asc: { price: 1 }, price_desc: { price: -1 },
      rating: { rating: -1, numReviews: -1 }, discount: { discountPercent: -1 },
      newest: { createdAt: -1 }, bestseller: { soldCount: -1 },
    };
    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(48, Math.max(1, Number(limit) || 16));
    const brandFacetFilter = { ...filter };
    delete brandFacetFilter.brand;

    const [products, total, brands] = await Promise.all([
      Product.find(filter).populate("category", "name slug").sort(sortMap[sort] || sortMap.relevance).skip((pageNum - 1) * limitNum).limit(limitNum).lean(),
      Product.countDocuments(filter),
      Product.distinct("brand", brandFacetFilter),
    ]);
    res.json({ products, total, page: pageNum, pages: Math.ceil(total / limitNum), brands: brands.sort() });
  } catch (err) { next(err); }
};

export const getProductByIdOrSlug = async (req, res, next) => {
  try {
    const param = req.params.idOrSlug;
    const query = mongoose.Types.ObjectId.isValid(param) ? { _id: param } : { slug: param };
    const product = await Product.findOne(query).populate("category", "name slug").lean();
    if (!product) return res.status(404).json({ message: "Product not found." });

    if (req.user) {
      await User.findByIdAndUpdate(req.user._id, { $pull: { recentlyViewed: product._id } });
      await User.findByIdAndUpdate(req.user._id, { $push: { recentlyViewed: { $each: [product._id], $position: 0, $slice: 12 } } });
    }

    const [reviews, questions, similar] = await Promise.all([
      Review.find({ product: product._id }).sort({ createdAt: -1 }).lean(),
      Question.find({ product: product._id }).sort({ createdAt: -1 }).lean(),
      Product.find({ category: product.category._id, _id: { $ne: product._id } }).populate("category", "name slug").sort({ rating: -1 }).limit(4).lean(),
    ]);

    const ratingBreakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviews.forEach((r) => { const s = Math.min(5, Math.max(1, Math.round(r.rating))); ratingBreakdown[s] = (ratingBreakdown[s] || 0) + 1; });
    res.json({ product, reviews, ratingBreakdown, questions, similar });
  } catch (err) { next(err); }
};

export const checkPincode = async (req, res) => {
  const pin = (req.params.pincode || "").trim();
  if (!/^\d{6}$/.test(pin)) return res.status(400).json({ serviceable: false, message: "Enter a valid 6-digit Indian pincode." });
  const isMetro = ["11", "40", "56", "60", "50", "70", "41", "38", "12", "20"].includes(pin.slice(0, 2));
  const days = isMetro ? 1 : Number(pin[0]) <= 4 ? 3 : 4;
  res.json({
    serviceable: true, pincode: pin, estimatedDays: days,
    deliveryDate: new Date(Date.now() + days * 86400000).toISOString(),
    codAvailable: true, expressAvailable: isMetro,
    message: isMetro ? "Express Delivery available — Get it by tomorrow!" : `Standard Delivery available in ${days} days.`,
  });
};

export const addReview = async (req, res, next) => {
  try {
    const { rating, title, comment } = req.body;
    if (!rating || !comment) return res.status(400).json({ message: "Rating and review comment are required." });
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found." });
    const verifiedOrder = await Order.findOne({ user: req.user._id, "items.product": product._id, orderStatus: { $ne: "cancelled" } });
    const existing = await Review.findOne({ product: product._id, user: req.user._id });
    if (existing) {
      existing.rating = Number(rating); existing.title = title || ""; existing.comment = comment.trim(); existing.verifiedPurchase = Boolean(verifiedOrder);
      await existing.save();
    } else {
      await Review.create({ product: product._id, user: req.user._id, userName: req.user.name, rating: Number(rating), title: title || "", comment: comment.trim(), verifiedPurchase: Boolean(verifiedOrder) });
    }
    const allReviews = await Review.find({ product: product._id });
    product.rating = Number((allReviews.reduce((a, r) => a + r.rating, 0) / (allReviews.length || 1)).toFixed(1));
    product.numReviews = allReviews.length;
    await product.save();
    res.status(201).json({ message: "Review saved!", rating: product.rating, numReviews: product.numReviews });
  } catch (err) { next(err); }
};

export const toggleReviewHelpful = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.reviewId);
    if (!review) return res.status(404).json({ message: "Review not found." });
    const idx = review.helpfulVotes.findIndex((id) => id.toString() === req.user._id.toString());
    if (idx > -1) review.helpfulVotes.splice(idx, 1); else review.helpfulVotes.push(req.user._id);
    await review.save();
    res.json({ helpfulCount: review.helpfulVotes.length });
  } catch (err) { next(err); }
};

export const addQuestion = async (req, res, next) => {
  try {
    const { question } = req.body;
    if (!question || question.trim().length < 5) return res.status(400).json({ message: "Please enter a valid question." });
    const q = await Question.create({ product: req.params.id, user: req.user._id, userName: req.user.name, question: question.trim(), answers: [] });
    res.status(201).json({ question: q });
  } catch (err) { next(err); }
};

export const addAnswer = async (req, res, next) => {
  try {
    const { answer } = req.body;
    if (!answer || answer.trim().length < 2) return res.status(400).json({ message: "Answer cannot be empty." });
    const q = await Question.findById(req.params.questionId);
    if (!q) return res.status(404).json({ message: "Question not found." });
    q.answers.push({ user: req.user._id, userName: req.user.role === "admin" ? "VoltKart Retail India (Seller)" : req.user.name, answer: answer.trim(), isSeller: req.user.role === "admin" });
    await q.save();
    res.status(201).json({ question: q });
  } catch (err) { next(err); }
};

export const createProduct = async (req, res, next) => {
  try {
    const data = { ...req.body };
    if (!data.slug && data.title) data.slug = data.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") + "-" + Math.floor(1000 + Math.random() * 9000);
    if (!data.mrp) data.mrp = data.price;
    const product = await Product.create(data);
    res.status(201).json({ product });
  } catch (err) { next(err); }
};

export const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found." });
    Object.assign(product, req.body);
    await product.save();
    res.json({ product });
  } catch (err) { next(err); }
};

export const deleteProduct = async (req, res, next) => {
  try { await Product.findByIdAndDelete(req.params.id); res.json({ message: "Product deleted." }); } catch (err) { next(err); }
};
