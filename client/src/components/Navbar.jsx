import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Zap, Search, ShoppingCart, Heart, User, MapPin, LogOut, Package, ShieldCheck, Crown, ChevronDown, X, Scale, Menu } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { useCompare } from "../context/CompareContext";
import { formatINR, handleImgError } from "../utils/formatters";

const QUICK_CATS = [
  { name: "All Deals", slug: "" }, { name: "Smartphones", slug: "smartphones" }, { name: "Laptops & Tablets", slug: "laptops-tablets" },
  { name: "Audio & Wearables", slug: "audio-wearables" }, { name: "Men's Fashion", slug: "mens-fashion" }, { name: "Women's Fashion", slug: "womens-fashion" },
  { name: "Home & Kitchen", slug: "home-kitchen" }, { name: "Appliances", slug: "appliances" }, { name: "Gaming", slug: "gaming" },
  { name: "Books", slug: "books" }, { name: "Fitness", slug: "fitness-sports" },
];

export default function Navbar() {
  const { user, logout, pincode, updatePincode } = useAuth();
  const { itemCount } = useCart();
  const { wishlist } = useWishlist();
  const { compareItems } = useCompare();
  const navigate = useNavigate();

  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState({ products: [], categories: [], brands: [] });
  const [showDropdown, setShowDropdown] = useState(false);
  const [showAccountMenu, setShowAccountMenu] = useState(false);
  const [showPinModal, setShowPinModal] = useState(false);
  const [pinInput, setPinInput] = useState(pincode);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [recentSearches, setRecentSearches] = useState(() => {
    try { return JSON.parse(localStorage.getItem("voltkart_recent_searches") || "[]"); } catch { return []; }
  });
  const searchRef = useRef(null);

  useEffect(() => {
    const fn = (e) => { if (searchRef.current && !searchRef.current.contains(e.target)) setShowDropdown(false); };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, []);

  useEffect(() => {
    if (!query.trim()) { setSuggestions({ products: [], categories: [], brands: [] }); return; }
    const t = setTimeout(async () => {
      try { const { data } = await api.get(`/products/autocomplete?q=${encodeURIComponent(query.trim())}`); setSuggestions(data); } catch {}
    }, 200);
    return () => clearTimeout(t);
  }, [query]);

  const executeSearch = (term) => {
    const clean = term.trim();
    if (!clean) return;
    const updated = [clean, ...recentSearches.filter((s) => s !== clean)].slice(0, 6);
    setRecentSearches(updated);
    localStorage.setItem("voltkart_recent_searches", JSON.stringify(updated));
    setShowDropdown(false);
    navigate(`/products?search=${encodeURIComponent(clean)}`);
  };

  return (
    <header className="no-print sticky top-0 z-40 border-b border-zinc-800/90 bg-zinc-950/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3">
        <Link to="/" className="flex shrink-0 items-center gap-2 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500 text-zinc-950 shadow-lg shadow-emerald-500/20">
            <Zap className="h-5 w-5 fill-current" />
          </div>
          <div className="leading-tight">
            <span className="text-lg font-extrabold tracking-tight text-white">Volt<span className="text-emerald-400">Kart</span></span>
            <div className="flex items-center gap-1 text-[10px] font-medium text-amber-400">
              <Crown className="h-2.5 w-2.5" /> {user?.isPrime ? "VoltPlus Member" : "Explore Plus"}
            </div>
          </div>
        </Link>

        <button onClick={() => { setPinInput(pincode); setShowPinModal(true); }} className="hidden lg:flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900/80 px-2.5 py-1.5 text-left text-xs hover:border-emerald-500/50">
          <MapPin className="h-4 w-4 text-emerald-400 shrink-0" />
          <div><div className="text-[10px] text-zinc-400">Deliver to</div><div className="font-semibold text-zinc-100">India {pincode}</div></div>
        </button>

        <div ref={searchRef} className="relative flex-1">
          <form onSubmit={(e) => { e.preventDefault(); executeSearch(query); }} className="flex items-center overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900 focus-within:border-emerald-500">
            <input type="text" value={query} onFocus={() => setShowDropdown(true)} onChange={(e) => { setQuery(e.target.value); setShowDropdown(true); }} placeholder="Search for smartphones, laptops, sneakers, brands & more..." className="w-full bg-transparent px-4 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none" />
            {query && <button type="button" onClick={() => setQuery("")} className="px-2 text-zinc-500 hover:text-zinc-200"><X className="h-4 w-4" /></button>}
            <button type="submit" className="flex items-center justify-center bg-emerald-500 px-4 py-2.5 text-zinc-950 hover:bg-emerald-400"><Search className="h-4 w-4" /></button>
          </form>

          {showDropdown && (query.trim() || recentSearches.length > 0) && (
            <div className="absolute left-0 right-0 top-full mt-1.5 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 shadow-2xl">
              {!query.trim() && recentSearches.length > 0 && (
                <div className="p-3">
                  <div className="mb-2 flex items-center justify-between text-xs font-semibold uppercase text-zinc-500">
                    <span>Recent Searches</span>
                    <button onClick={() => { setRecentSearches([]); localStorage.removeItem("voltkart_recent_searches"); }} className="text-emerald-400 hover:underline">Clear</button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {recentSearches.map((term) => <button key={term} onClick={() => { setQuery(term); executeSearch(term); }} className="rounded-lg bg-zinc-900 px-3 py-1 text-xs text-zinc-300 hover:bg-zinc-800">{term}</button>)}
                  </div>
                </div>
              )}
              {query.trim() && (
                <div className="divide-y divide-zinc-800/80 max-h-96 overflow-y-auto">
                  {suggestions.categories?.length > 0 && (
                    <div className="p-2.5">
                      {suggestions.categories.map((c) => (
                        <button key={c._id} onClick={() => { setShowDropdown(false); navigate(`/products?category=${c.slug}`); }} className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-sm text-zinc-200 hover:bg-zinc-900">
                          <span>in {c.name}</span><span className="text-xs text-emerald-400">Browse →</span>
                        </button>
                      ))}
                    </div>
                  )}
                  {suggestions.products?.length > 0 ? (
                    <div className="p-2">
                      {suggestions.products.map((p) => (
                        <Link key={p._id} to={`/products/${p.slug}`} onClick={() => setShowDropdown(false)} className="flex items-center gap-3 rounded-lg p-2 hover:bg-zinc-900">
                          <img src={p.images?.[0]} alt={p.title} onError={handleImgError} className="h-10 w-10 rounded-md object-cover bg-zinc-800" />
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-sm font-medium text-zinc-100">{p.title}</div>
                            <div className="text-xs text-zinc-400">{p.brand} • <span className="font-semibold text-emerald-400">{formatINR(p.price)}</span></div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  ) : <div className="p-4 text-center text-sm text-zinc-500">Press Enter to search for "{query}"</div>}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="hidden md:flex items-center gap-2">
          {compareItems.length > 0 && (
            <Link to="/compare" className="flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-300">
              <Scale className="h-4 w-4" /> Compare ({compareItems.length})
            </Link>
          )}
          {user ? (
            <div className="relative">
              <button onClick={() => setShowAccountMenu((p) => !p)} className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm font-medium text-zinc-200 hover:border-zinc-700">
                <User className="h-4 w-4 text-emerald-400" /><span className="max-w-[90px] truncate">{user.name.split(" ")[0]}</span><ChevronDown className="h-3.5 w-3.5 text-zinc-400" />
              </button>
              {showAccountMenu && (
                <div onMouseLeave={() => setShowAccountMenu(false)} className="absolute right-0 top-full mt-1.5 w-56 rounded-xl border border-zinc-800 bg-zinc-950 p-1.5 shadow-2xl">
                  <div className="border-b border-zinc-800 px-3 py-2"><div className="text-sm font-semibold text-white truncate">{user.name}</div><div className="text-xs text-zinc-400 truncate">{user.email}</div></div>
                  <Link to="/profile" onClick={() => setShowAccountMenu(false)} className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-zinc-200 hover:bg-zinc-900"><User className="h-4 w-4 text-emerald-400" /> My Profile & Addresses</Link>
                  <Link to="/orders" onClick={() => setShowAccountMenu(false)} className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-zinc-200 hover:bg-zinc-900"><Package className="h-4 w-4 text-emerald-400" /> My Orders & Tracking</Link>
                  <Link to="/wishlist" onClick={() => setShowAccountMenu(false)} className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-zinc-200 hover:bg-zinc-900"><Heart className="h-4 w-4 text-emerald-400" /> Wishlist ({wishlist.length})</Link>
                  {user.role === "admin" && <Link to="/admin" onClick={() => setShowAccountMenu(false)} className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-amber-400 hover:bg-zinc-900"><ShieldCheck className="h-4 w-4" /> Admin Console</Link>}
                  <button onClick={() => { setShowAccountMenu(false); logout(); navigate("/"); }} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-red-400 hover:bg-zinc-900"><LogOut className="h-4 w-4" /> Sign Out</button>
                </div>
              )}
            </div>
          ) : <Link to="/login" className="btn-primary py-2">Sign In</Link>}

          <Link to="/wishlist" className="relative flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-300 hover:text-white">
            <Heart className="h-4 w-4" />
            {wishlist.length > 0 && <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-pink-500 px-1 text-[10px] font-bold text-white">{wishlist.length}</span>}
          </Link>

          <Link to="/cart" className="relative flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-sm font-semibold text-zinc-100 hover:border-emerald-500/50">
            <ShoppingCart className="h-4 w-4 text-emerald-400" /><span>Cart</span>
            {itemCount > 0 && <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-emerald-500 px-1.5 text-xs font-bold text-zinc-950">{itemCount}</span>}
          </Link>
        </div>

        <div className="flex md:hidden items-center gap-2">
          <Link to="/cart" className="relative p-2 text-zinc-200"><ShoppingCart className="h-5 w-5 text-emerald-400" />{itemCount > 0 && <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-emerald-500 px-1 text-[10px] font-bold text-zinc-950">{itemCount}</span>}</Link>
          <button onClick={() => setMobileMenu((p) => !p)} className="rounded-lg border border-zinc-800 p-2 text-zinc-300"><Menu className="h-5 w-5" /></button>
        </div>
      </div>

      <div className="border-t border-zinc-800/70 bg-zinc-900/50">
        <div className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4 py-2 no-scrollbar">
          {QUICK_CATS.map((cat) => <Link key={cat.name} to={cat.slug ? `/products?category=${cat.slug}` : "/products"} className="shrink-0 rounded-lg px-3 py-1 text-xs font-medium text-zinc-300 hover:bg-zinc-800 hover:text-emerald-400">{cat.name}</Link>)}
          <Link to="/products?flashDeal=true" className="shrink-0 rounded-lg bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-400 hover:bg-amber-500/25">⚡ Flash Sale</Link>
        </div>
      </div>

      {mobileMenu && (
        <div className="border-t border-zinc-800 bg-zinc-950 p-4 md:hidden space-y-2">
          {user ? (
            <>
              <div className="pb-2 text-sm font-semibold text-emerald-400">Hi, {user.name}</div>
              <Link to="/profile" onClick={() => setMobileMenu(false)} className="block py-1.5 text-sm text-zinc-200">Profile & Addresses</Link>
              <Link to="/orders" onClick={() => setMobileMenu(false)} className="block py-1.5 text-sm text-zinc-200">My Orders</Link>
              <Link to="/wishlist" onClick={() => setMobileMenu(false)} className="block py-1.5 text-sm text-zinc-200">Wishlist ({wishlist.length})</Link>
              {user.role === "admin" && <Link to="/admin" onClick={() => setMobileMenu(false)} className="block py-1.5 text-sm text-amber-400">Admin Console</Link>}
              <button onClick={() => { logout(); setMobileMenu(false); }} className="block py-1.5 text-sm text-red-400">Sign Out</button>
            </>
          ) : <Link to="/login" onClick={() => setMobileMenu(false)} className="btn-primary w-full">Sign In / Register</Link>}
        </div>
      )}

      {showPinModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-zinc-800 bg-zinc-950 p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between"><h3 className="text-base font-bold text-white">Choose Delivery Location</h3><button onClick={() => setShowPinModal(false)} className="text-zinc-400 hover:text-white"><X className="h-5 w-5" /></button></div>
            <form onSubmit={(e) => { e.preventDefault(); if (/^\d{6}$/.test(pinInput.trim())) { updatePincode(pinInput.trim()); setShowPinModal(false); } }} className="space-y-3">
              <input type="text" maxLength={6} value={pinInput} onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ""))} placeholder="e.g. 110001" className="input-field" />
              <button type="submit" className="btn-primary w-full">Update Pincode</button>
            </form>
          </div>
        </div>
      )}
    </header>
  );
}
