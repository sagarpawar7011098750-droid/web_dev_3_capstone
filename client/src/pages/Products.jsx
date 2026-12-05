import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { SlidersHorizontal, X, Star, ShieldCheck, RotateCcw } from "lucide-react";
import api from "../services/api";
import ProductCard from "../components/ProductCard";
import SkeletonCard from "../components/SkeletonCard";

const PRICE_PRESETS = [
  { label: "Under ₹1,000", min: "", max: "1000" }, { label: "₹1,000 – ₹5,000", min: "1000", max: "5000" },
  { label: "₹5,000 – ₹25,000", min: "5000", max: "25000" }, { label: "₹25,000 – ₹75,000", min: "25000", max: "75000" },
  { label: "Above ₹75,000", min: "75000", max: "" },
];

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [mobileFilters, setMobileFilters] = useState(false);

  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "all";
  const selectedBrands = (searchParams.get("brand") || "").split(",").filter(Boolean);
  const minPrice = searchParams.get("minPrice") || "";
  const maxPrice = searchParams.get("maxPrice") || "";
  const minRating = searchParams.get("minRating") || "";
  const minDiscount = searchParams.get("minDiscount") || "";
  const assured = searchParams.get("assured") === "true";
  const inStock = searchParams.get("inStock") === "true";
  const flashDeal = searchParams.get("flashDeal") === "true";
  const sort = searchParams.get("sort") || "relevance";
  const page = Number(searchParams.get("page") || 1);

  const updateParam = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([k, v]) => { if (v === "" || v === false || v === null || v === undefined || v === "all") next.delete(k); else next.set(k, String(v)); });
    if (!("page" in updates)) next.set("page", "1");
    setSearchParams(next);
  };

  useEffect(() => { api.get("/categories").then((res) => setCategories(res.data.categories || [])).catch(() => {}); }, []);
  useEffect(() => {
    setLoading(true);
    api.get(`/products?${searchParams.toString()}`).then(({ data }) => {
      setProducts(data.products || []); setTotal(data.total || 0); setPages(data.pages || 1); setBrands(data.brands || []);
    }).catch(() => setProducts([])).finally(() => setLoading(false));
  }, [searchParams]);

  const FilterPanel = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold uppercase text-white">Filters</h3>
        <button onClick={() => setSearchParams({})} className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400 hover:underline"><RotateCcw className="h-3 w-3" /> Reset All</button>
      </div>
      <div>
        <h4 className="mb-2 text-xs font-bold uppercase text-zinc-400">Category</h4>
        <div className="space-y-1">
          <button onClick={() => updateParam({ category: "all", brand: "" })} className={`block w-full rounded-lg px-2.5 py-1.5 text-left text-xs ${category === "all" ? "bg-emerald-500/15 font-bold text-emerald-400" : "text-zinc-300 hover:bg-zinc-800"}`}>All Categories</button>
          {categories.map((c) => (
            <button key={c._id} onClick={() => updateParam({ category: c.slug, brand: "" })} className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs ${category === c.slug ? "bg-emerald-500/15 font-bold text-emerald-400" : "text-zinc-300 hover:bg-zinc-800"}`}>
              <span>{c.name}</span><span className="text-[10px] text-zinc-500">{c.productCount}</span>
            </button>
          ))}
        </div>
      </div>
      <div>
        <h4 className="mb-2 text-xs font-bold uppercase text-zinc-400">Price Range</h4>
        <div className="space-y-1">{PRICE_PRESETS.map((p) => <button key={p.label} onClick={() => updateParam({ minPrice: p.min, maxPrice: p.max })} className={`block w-full rounded-lg px-2.5 py-1.5 text-left text-xs ${minPrice === p.min && maxPrice === p.max ? "bg-emerald-500/15 font-bold text-emerald-400" : "text-zinc-300 hover:bg-zinc-800"}`}>{p.label}</button>)}</div>
        <div className="mt-2 flex gap-2"><input type="number" placeholder="Min ₹" value={minPrice} onChange={(e) => updateParam({ minPrice: e.target.value })} className="input-field py-1.5 text-xs" /><input type="number" placeholder="Max ₹" value={maxPrice} onChange={(e) => updateParam({ maxPrice: e.target.value })} className="input-field py-1.5 text-xs" /></div>
      </div>
      <div>
        <h4 className="mb-2 text-xs font-bold uppercase text-zinc-400">Customer Rating</h4>
        {[4.5, 4, 3].map((r) => <button key={r} onClick={() => updateParam({ minRating: minRating === String(r) ? "" : r })} className={`flex w-full items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs ${minRating === String(r) ? "bg-emerald-500/15 font-bold text-emerald-400" : "text-zinc-300 hover:bg-zinc-800"}`}>{r} <Star className="h-3 w-3 fill-amber-400 text-amber-400" /> & above</button>)}
      </div>
      <div>
        <h4 className="mb-2 text-xs font-bold uppercase text-zinc-400">Discount</h4>
        <div className="flex flex-wrap gap-1.5">{[10, 20, 30, 40].map((d) => <button key={d} onClick={() => updateParam({ minDiscount: minDiscount === String(d) ? "" : d })} className={`rounded-lg border px-2.5 py-1 text-xs ${minDiscount === String(d) ? "border-emerald-500 bg-emerald-500/15 font-bold text-emerald-400" : "border-zinc-800 bg-zinc-900 text-zinc-300"}`}>{d}%+ Off</button>)}</div>
      </div>
      <div className="space-y-2 border-t border-zinc-800 pt-4 text-xs text-zinc-200">
        <label className="flex cursor-pointer items-center gap-2"><input type="checkbox" checked={assured} onChange={(e) => updateParam({ assured: e.target.checked })} className="accent-emerald-500" /><ShieldCheck className="h-4 w-4 text-sky-400" /> VoltKart Assured Only</label>
        <label className="flex cursor-pointer items-center gap-2"><input type="checkbox" checked={inStock} onChange={(e) => updateParam({ inStock: e.target.checked })} className="accent-emerald-500" /> Exclude Out of Stock</label>
        <label className="flex cursor-pointer items-center gap-2"><input type="checkbox" checked={flashDeal} onChange={(e) => updateParam({ flashDeal: e.target.checked })} className="accent-emerald-500" /> ⚡ Flash Deals Only</label>
      </div>
      {brands.length > 0 && (
        <div className="border-t border-zinc-800 pt-4">
          <h4 className="mb-2 text-xs font-bold uppercase text-zinc-400">Brands</h4>
          <div className="max-h-52 space-y-1.5 overflow-y-auto pr-1">
            {brands.map((b) => <label key={b} className="flex cursor-pointer items-center gap-2 text-xs text-zinc-300"><input type="checkbox" checked={selectedBrands.includes(b)} onChange={() => updateParam({ brand: (selectedBrands.includes(b) ? selectedBrands.filter((x) => x !== b) : [...selectedBrands, b]).join(",") })} className="accent-emerald-500" /><span>{b}</span></label>)}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="grid gap-6 lg:grid-cols-12">
        <aside className="hidden lg:col-span-3 lg:block"><div className="card sticky top-32 p-5">{FilterPanel}</div></aside>
        <div className="lg:col-span-9 space-y-4">
          <div className="card flex flex-wrap items-center justify-between gap-3 p-4">
            <div><h1 className="text-lg font-extrabold text-white">{search ? `Results for "${search}"` : category !== "all" ? category.replace(/-/g, " ").toUpperCase() : "All Products"}</h1><p className="text-xs text-zinc-400">Showing {products.length} of {total} items</p></div>
            <div className="flex items-center gap-2">
              <button onClick={() => setMobileFilters(true)} className="btn-secondary py-2 text-xs lg:hidden"><SlidersHorizontal className="h-4 w-4" /> Filters</button>
              <select value={sort} onChange={(e) => updateParam({ sort: e.target.value })} className="input-field w-auto py-2 text-xs">
                <option value="relevance">Sort: Relevance</option><option value="bestseller">Sort: Best Sellers</option><option value="price_asc">Price: Low to High</option><option value="price_desc">Price: High to Low</option><option value="rating">Customer Rating</option><option value="discount">Biggest Discount</option><option value="newest">Newest Arrivals</option>
              </select>
            </div>
          </div>
          {loading ? <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}</div>
            : products.length === 0 ? <div className="card p-12 text-center"><p className="text-lg font-bold text-white">No products matched your filters</p><button onClick={() => setSearchParams({})} className="btn-primary mt-4">Clear All Filters</button></div>
            : <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">{products.map((p) => <ProductCard key={p._id} product={p} />)}</div>}
          {pages > 1 && <div className="flex items-center justify-center gap-2 pt-4">{Array.from({ length: pages }).map((_, i) => <button key={i} onClick={() => { updateParam({ page: i + 1 }); window.scrollTo({ top: 0, behavior: "smooth" }); }} className={`h-9 w-9 rounded-lg text-sm font-bold ${page === i + 1 ? "bg-emerald-500 text-zinc-950" : "border border-zinc-800 bg-zinc-900 text-zinc-300"}`}>{i + 1}</button>)}</div>}
        </div>
      </div>
      {mobileFilters && <div className="fixed inset-0 z-50 flex bg-black/75 lg:hidden"><div className="h-full w-80 overflow-y-auto bg-zinc-950 p-5"><div className="mb-4 flex justify-end"><button onClick={() => setMobileFilters(false)}><X className="h-5 w-5" /></button></div>{FilterPanel}</div><div className="flex-1" onClick={() => setMobileFilters(false)} /></div>}
    </div>
  );
}
