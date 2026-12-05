import Cart from "../models/Cart.js";
import Product from "../models/Product.js";

const populateCart = (userId) =>
  Cart.findOne({ user: userId })
    .populate({ path: "items.product", populate: { path: "category", select: "name slug" } })
    .populate({ path: "savedForLater.product", populate: { path: "category", select: "name slug" } });

const getOrCreateCart = async (userId) => {
  let cart = await populateCart(userId);
  if (!cart) { await Cart.create({ user: userId, items: [], savedForLater: [] }); cart = await populateCart(userId); }
  const validItems = cart.items.filter((i) => i.product);
  const validSaved = cart.savedForLater.filter((i) => i.product);
  if (validItems.length !== cart.items.length || validSaved.length !== cart.savedForLater.length) {
    cart.items = validItems; cart.savedForLater = validSaved; await cart.save();
  }
  return cart;
};

export const getCart = async (req, res, next) => { try { res.json({ cart: await getOrCreateCart(req.user._id) }); } catch (err) { next(err); } };

export const addToCart = async (req, res, next) => {
  try {
    const { productId, quantity = 1, variantLabel = "" } = req.body;
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: "Product not found." });
    if (product.stock < 1) return res.status(400).json({ message: "Product is out of stock." });
    let priceDelta = 0, resolvedVariant = variantLabel;
    if (product.variants?.length > 0) {
      const found = product.variants.find((v) => v.label === variantLabel) || product.variants[0];
      resolvedVariant = found.label; priceDelta = found.priceDelta || 0;
    }
    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) cart = await Cart.create({ user: req.user._id, items: [], savedForLater: [] });
    const existing = cart.items.find((i) => i.product.toString() === productId && i.variantLabel === resolvedVariant);
    if (existing) existing.quantity = Math.min(product.stock, existing.quantity + Number(quantity));
    else cart.items.push({ product: productId, quantity: Math.min(product.stock, Math.max(1, Number(quantity))), variantLabel: resolvedVariant, priceDelta });
    await cart.save();
    res.json({ cart: await getOrCreateCart(req.user._id), message: "Added to cart" });
  } catch (err) { next(err); }
};

export const updateCartItem = async (req, res, next) => {
  try {
    const { itemId, quantity } = req.body;
    const cart = await Cart.findOne({ user: req.user._id });
    const item = cart?.items.id(itemId);
    if (!item) return res.status(404).json({ message: "Item not found in cart." });
    const product = await Product.findById(item.product);
    if (Number(quantity) <= 0) cart.items.pull(itemId);
    else item.quantity = Math.min(product?.stock || 99, Number(quantity));
    await cart.save();
    res.json({ cart: await getOrCreateCart(req.user._id) });
  } catch (err) { next(err); }
};

export const removeCartItem = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (cart) { cart.items.pull(req.params.itemId); await cart.save(); }
    res.json({ cart: await getOrCreateCart(req.user._id) });
  } catch (err) { next(err); }
};

export const saveForLater = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    const item = cart?.items.id(req.params.itemId);
    if (!item) return res.status(404).json({ message: "Cart item not found." });
    if (!cart.savedForLater.some((s) => s.product.toString() === item.product.toString() && s.variantLabel === item.variantLabel)) {
      cart.savedForLater.push({ product: item.product, variantLabel: item.variantLabel, priceDelta: item.priceDelta });
    }
    cart.items.pull(req.params.itemId);
    await cart.save();
    res.json({ cart: await getOrCreateCart(req.user._id), message: "Saved for later" });
  } catch (err) { next(err); }
};

export const moveToCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    const saved = cart?.savedForLater.id(req.params.savedId);
    if (!saved) return res.status(404).json({ message: "Saved item not found." });
    const existing = cart.items.find((i) => i.product.toString() === saved.product.toString() && i.variantLabel === saved.variantLabel);
    if (existing) existing.quantity += 1;
    else cart.items.push({ product: saved.product, quantity: 1, variantLabel: saved.variantLabel, priceDelta: saved.priceDelta });
    cart.savedForLater.pull(req.params.savedId);
    await cart.save();
    res.json({ cart: await getOrCreateCart(req.user._id), message: "Moved to cart" });
  } catch (err) { next(err); }
};

export const removeSavedItem = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (cart) { cart.savedForLater.pull(req.params.savedId); await cart.save(); }
    res.json({ cart: await getOrCreateCart(req.user._id) });
  } catch (err) { next(err); }
};

export const clearCart = async (req, res, next) => {
  try { await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] }); res.json({ cart: await getOrCreateCart(req.user._id) }); } catch (err) { next(err); }
};
