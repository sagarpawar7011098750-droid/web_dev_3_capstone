import Wishlist from "../models/Wishlist.js";

export const getWishlist = async (req, res, next) => {
  try {
    let wl = await Wishlist.findOne({ user: req.user._id }).populate({ path: "products", populate: { path: "category", select: "name slug" } });
    if (!wl) wl = await Wishlist.create({ user: req.user._id, products: [] });
    res.json({ products: wl.products.filter(Boolean) });
  } catch (err) { next(err); }
};

export const toggleWishlist = async (req, res, next) => {
  try {
    const { productId } = req.params;
    let wl = await Wishlist.findOne({ user: req.user._id });
    if (!wl) wl = await Wishlist.create({ user: req.user._id, products: [] });
    const idx = wl.products.findIndex((p) => p.toString() === productId);
    let added = false;
    if (idx > -1) wl.products.splice(idx, 1); else { wl.products.push(productId); added = true; }
    await wl.save();
    const populated = await Wishlist.findById(wl._id).populate({ path: "products", populate: { path: "category", select: "name slug" } });
    res.json({ added, products: populated.products.filter(Boolean) });
  } catch (err) { next(err); }
};
