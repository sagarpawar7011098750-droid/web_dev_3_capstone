import { Link } from "react-router-dom";
import { Heart, ShoppingCart, Star, ShieldCheck, Scale, Zap } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { useCompare } from "../context/CompareContext";
import { formatINR, handleImgError } from "../utils/formatters";

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();
  const { toggleCompare, isCompared } = useCompare();
  const wishlisted = isWishlisted(product._id);
  const compared = isCompared(product._id);
  const savings = Math.max(0, (product.mrp || 0) - (product.price || 0));

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-zinc-800/90 bg-zinc-900/70 transition duration-200 hover:-translate-y-0.5 hover:border-emerald-500/40">
      <div className="absolute left-3 top-3 z-10 flex flex-col gap-1.5">
        {product.discountPercent > 0 && <span className="rounded-md bg-emerald-500 px-2 py-0.5 text-[11px] font-extrabold text-zinc-950">{product.discountPercent}% OFF</span>}
        {product.isFlashDeal && <span className="inline-flex items-center gap-0.5 rounded-md bg-amber-400 px-2 py-0.5 text-[10px] font-bold text-zinc-950"><Zap className="h-3 w-3 fill-current" /> FLASH</span>}
      </div>
      <div className="absolute right-3 top-3 z-10 flex flex-col gap-1.5">
        <button onClick={(e) => { e.preventDefault(); toggleWishlist(product._id); }} className={`flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-md ${wishlisted ? "border-pink-500/50 bg-pink-500/20 text-pink-400" : "border-zinc-700/80 bg-zinc-950/70 text-zinc-300 hover:text-pink-400"}`}><Heart className={`h-4 w-4 ${wishlisted ? "fill-current" : ""}`} /></button>
        <button onClick={(e) => { e.preventDefault(); toggleCompare(product); }} className={`flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-md ${compared ? "border-emerald-500 bg-emerald-500/20 text-emerald-400" : "border-zinc-700/80 bg-zinc-950/70 text-zinc-300 hover:text-emerald-400"}`}><Scale className="h-3.5 w-3.5" /></button>
      </div>
      <Link to={`/products/${product.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-zinc-950">
        <img src={product.images?.[0]} alt={product.title} loading="lazy" onError={handleImgError} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        {product.stock === 0 && <div className="absolute inset-0 flex items-center justify-center bg-black/70 text-xs font-bold uppercase text-red-400">Out of Stock</div>}
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1 flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-400">{product.brand}</span>
          {product.isAssured && <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-sky-400"><ShieldCheck className="h-3 w-3" /> Assured</span>}
        </div>
        <Link to={`/products/${product.slug}`} className="mb-2 line-clamp-2 text-sm font-semibold text-zinc-100 hover:text-emerald-400">{product.title}</Link>
        <div className="mb-3 flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/15 px-1.5 py-0.5 text-xs font-bold text-emerald-400">{product.rating?.toFixed(1) || "4.3"} <Star className="h-3 w-3 fill-current" /></span>
          <span className="text-xs text-zinc-500">({product.numReviews || 0})</span>
        </div>
        <div className="mt-auto">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-extrabold text-white">{formatINR(product.price)}</span>
            {product.mrp > product.price && <span className="text-xs text-zinc-500 line-through">{formatINR(product.mrp)}</span>}
          </div>
          {savings > 0 && <div className="mb-3 text-[11px] font-medium text-emerald-400">Save {formatINR(savings)} • Free Delivery</div>}
          <button disabled={product.stock === 0} onClick={() => addToCart(product._id, 1, product.variants?.[0]?.label || "")} className="btn-primary w-full py-2 text-xs">
            <ShoppingCart className="h-3.5 w-3.5" /> {product.stock === 0 ? "Unavailable" : "Add to Cart"}
          </button>
        </div>
      </div>
    </div>
  );
}
