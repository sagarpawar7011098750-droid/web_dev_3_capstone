import { Link } from "react-router-dom";
import { Scale, X, ShoppingCart, Star } from "lucide-react";
import { useCompare } from "../context/CompareContext";
import { useCart } from "../context/CartContext";
import { formatINR, handleImgError } from "../utils/formatters";

export default function Compare() {
  const { compareItems, removeCompare, clearCompare } = useCompare();
  const { addToCart } = useCart();
  if (compareItems.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <Scale className="mx-auto mb-3 h-12 w-12 text-zinc-600" />
        <h1 className="text-2xl font-extrabold text-white">No Products to Compare</h1>
        <p className="mt-2 text-sm text-zinc-400">Click the Compare icon on up to 3 products across the store.</p>
        <Link to="/products" className="btn-primary mt-5">Browse Products</Link>
      </div>
    );
  }
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-6">
      <div className="flex items-center justify-between"><h1 className="text-2xl font-extrabold text-white">Compare Products ({compareItems.length}/3)</h1><button onClick={clearCompare} className="btn-secondary text-xs">Clear All</button></div>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead><tr className="border-b border-zinc-800"><th className="w-44 p-4 text-xs uppercase text-zinc-400">Attribute</th>{compareItems.map((p) => (
            <th key={p._id} className="p-4 align-top"><div className="relative">
              <button onClick={() => removeCompare(p._id)} className="absolute right-0 top-0 rounded-full bg-zinc-800 p-1 text-zinc-400 hover:text-red-400"><X className="h-4 w-4" /></button>
              <img src={p.images?.[0]} alt={p.title} onError={handleImgError} className="mb-3 h-36 w-full rounded-xl object-cover bg-zinc-950" />
              <Link to={`/products/${p.slug}`} className="font-bold text-white hover:text-emerald-400 line-clamp-2">{p.title}</Link>
            </div></th>
          ))}</tr></thead>
          <tbody className="divide-y divide-zinc-800/80">
            <tr><td className="p-4 font-semibold text-zinc-400">Price</td>{compareItems.map((p) => <td key={p._id} className="p-4"><span className="text-lg font-extrabold text-emerald-400">{formatINR(p.price)}</span> <span className="text-xs text-zinc-500 line-through">{formatINR(p.mrp)}</span></td>)}</tr>
            <tr><td className="p-4 font-semibold text-zinc-400">Discount</td>{compareItems.map((p) => <td key={p._id} className="p-4 font-semibold text-white">{p.discountPercent}% OFF</td>)}</tr>
            <tr><td className="p-4 font-semibold text-zinc-400">Brand</td>{compareItems.map((p) => <td key={p._id} className="p-4 text-zinc-200">{p.brand}</td>)}</tr>
            <tr><td className="p-4 font-semibold text-zinc-400">Rating</td>{compareItems.map((p) => <td key={p._id} className="p-4"><span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 px-2 py-0.5 text-xs font-bold text-emerald-400">{p.rating} <Star className="h-3 w-3 fill-current" /></span></td>)}</tr>
            <tr><td className="p-4 font-semibold text-zinc-400">Warranty</td>{compareItems.map((p) => <td key={p._id} className="p-4 text-zinc-300">{p.warranty}</td>)}</tr>
            <tr><td className="p-4 font-semibold text-zinc-400">Action</td>{compareItems.map((p) => <td key={p._id} className="p-4"><button onClick={() => addToCart(p._id, 1, p.variants?.[0]?.label || "")} className="btn-primary w-full py-2 text-xs"><ShoppingCart className="h-3.5 w-3.5" /> Add to Cart</button></td>)}</tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
