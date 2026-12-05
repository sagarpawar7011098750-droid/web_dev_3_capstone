import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, Zap, Flame, TrendingUp, Award, Clock, Crown, ArrowRight, Tag } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import ProductCard from "../components/ProductCard";
import SkeletonCard from "../components/SkeletonCard";
import { handleImgError } from "../utils/formatters";

const HERO_SLIDES = [
  { badge: "VOLTKART MEGA ELECTRONICS SALE", title: "Flagship 5G Phones & OLED Laptops", subtitle: "Up to 35% off + Extra ₹5,000 instant discount with code MEGA20", cta: "Shop Flagships", link: "/products?category=smartphones", gradient: "from-emerald-950 via-zinc-900 to-zinc-950", accent: "text-emerald-400", img: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=1000&q=80" },
  { badge: "NEXT-GEN GAMING ARENA", title: "PS5 Slim, RTX Laptops & 180Hz Monitors", subtitle: "Build your dream dark-mode setup with No-Cost EMI & Free Express Delivery", cta: "Explore Gaming", link: "/products?category=gaming", gradient: "from-indigo-950 via-zinc-900 to-zinc-950", accent: "text-indigo-400", img: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1000&q=80" },
  { badge: "STYLE & STREETWEAR DROP", title: "Sneakers, Denim & Everyday Essentials", subtitle: "Flat ₹500 off on orders above ₹2,499 with code FIRST500", cta: "Shop Fashion", link: "/products?category=mens-fashion", gradient: "from-amber-950 via-zinc-900 to-zinc-950", accent: "text-amber-400", img: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1000&q=80" },
  { badge: "SMART HOME & FITNESS", title: "Upgrade Your Home & Gym Routine", subtitle: "Air Fryers, OLED TVs, Whey Protein & Adjustable Dumbbells", cta: "Browse Deals", link: "/products?flashDeal=true", gradient: "from-teal-950 via-zinc-900 to-zinc-950", accent: "text-teal-400", img: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=1000&q=80" },
];

function FlashTimer() {
  const [secs, setSecs] = useState(5 * 3600 + 42 * 60 + 18);
  useEffect(() => { const id = setInterval(() => setSecs((s) => (s > 0 ? s - 1 : 21600)), 1000); return () => clearInterval(id); }, []);
  return <div className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-mono font-bold text-amber-400"><Clock className="h-3.5 w-3.5" /><span>{String(Math.floor(secs / 3600)).padStart(2, "0")}h : {String(Math.floor((secs % 3600) / 60)).padStart(2, "0")}m : {String(secs % 60).padStart(2, "0")}s</span></div>;
}

function ProductSection({ title, subtitle, icon: Icon, badge, products, viewAllLink, loading }) {
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400"><Icon className="h-5 w-5" /></div>
          <div><div className="flex items-center gap-2.5"><h2 className="text-xl font-extrabold text-white">{title}</h2>{badge}</div>{subtitle && <p className="text-xs text-zinc-400">{subtitle}</p>}</div>
        </div>
        {viewAllLink && <Link to={viewAllLink} className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 hover:underline">View All <ArrowRight className="h-3.5 w-3.5" /></Link>}
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {loading ? Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />) : products.slice(0, 8).map((p) => <ProductCard key={p._id} product={p} />)}
      </div>
    </section>
  );
}

export default function Home() {
  const { user } = useAuth();
  const [slide, setSlide] = useState(0);
  const [data, setData] = useState({ categories: [], flashDeals: [], bestsellers: [], topRated: [], dealsUnder2000: [], featured: [] });
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { const id = setInterval(() => setSlide((s) => (s + 1) % HERO_SLIDES.length), 5500); return () => clearInterval(id); }, []);
  useEffect(() => { api.get("/products/home").then((res) => setData(res.data)).catch(() => {}).finally(() => setLoading(false)); }, []);
  useEffect(() => { if (!user) { setRecentlyViewed([]); return; } api.get("/auth/recently-viewed").then((res) => setRecentlyViewed(res.data.products || [])).catch(() => {}); }, [user]);

  const activeSlide = HERO_SLIDES[slide];
  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-6">
      <div className={`relative overflow-hidden rounded-3xl border border-zinc-800 bg-gradient-to-r ${activeSlide.gradient}`}>
        <div className="grid items-center gap-6 p-7 md:grid-cols-12 md:p-12">
          <div className="space-y-4 md:col-span-7">
            <span className={`inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-900/80 px-3 py-1 text-[11px] font-bold tracking-wider ${activeSlide.accent}`}><Zap className="h-3.5 w-3.5 fill-current" /> {activeSlide.badge}</span>
            <h1 className="text-3xl font-black leading-tight text-white md:text-5xl">{activeSlide.title}</h1>
            <p className="max-w-xl text-sm text-zinc-300 md:text-base">{activeSlide.subtitle}</p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link to={activeSlide.link} className="btn-primary px-6 py-3">{activeSlide.cta} <ArrowRight className="h-4 w-4" /></Link>
              <Link to="/products" className="btn-secondary px-5 py-3">Explore All 90+ Items</Link>
            </div>
          </div>
          <div className="md:col-span-5"><div className="overflow-hidden rounded-2xl border border-zinc-700/60 bg-zinc-900/50 shadow-2xl"><img src={activeSlide.img} alt={activeSlide.title} onError={handleImgError} className="h-56 w-full object-cover md:h-72" /></div></div>
        </div>
        <button onClick={() => setSlide((s) => (s - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)} className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full border border-zinc-700 bg-zinc-950/80 p-2 text-zinc-300 hover:text-white"><ChevronLeft className="h-5 w-5" /></button>
        <button onClick={() => setSlide((s) => (s + 1) % HERO_SLIDES.length)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border border-zinc-700 bg-zinc-950/80 p-2 text-zinc-300 hover:text-white"><ChevronRight className="h-5 w-5" /></button>
      </div>

      <section className="space-y-4">
        <div className="flex items-center justify-between"><h2 className="text-lg font-extrabold text-white">Shop by Category</h2><Link to="/products" className="text-xs font-semibold text-emerald-400 hover:underline">All Categories →</Link></div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5 lg:grid-cols-10">
          {data.categories.map((cat) => (
            <Link key={cat._id} to={`/products?category=${cat.slug}`} className="group flex flex-col items-center rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-3 text-center hover:border-emerald-500/50">
              <img src={cat.image} alt={cat.name} onError={handleImgError} className="mb-2 h-14 w-14 rounded-xl object-cover ring-1 ring-zinc-700 group-hover:scale-105 transition" />
              <span className="line-clamp-2 text-[11px] font-semibold text-zinc-200 group-hover:text-emerald-400">{cat.name}</span>
            </Link>
          ))}
        </div>
      </section>

      <ProductSection title="Flash Deals of the Day" subtitle="Limited-time price drops across top brands" icon={Flame} badge={<FlashTimer />} products={data.flashDeals} viewAllLink="/products?flashDeal=true" loading={loading} />

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-500/30 bg-gradient-to-r from-amber-500/10 via-zinc-900 to-emerald-500/10 p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-400/20 text-amber-400"><Crown className="h-6 w-6" /></div>
          <div><h3 className="text-lg font-extrabold text-white">Unlock Free 1-Day Delivery & Early Flash Access with VoltPlus</h3><p className="text-xs text-zinc-400">Activate free inside your Profile • Zero shipping fees on every order</p></div>
        </div>
        <Link to={user ? "/profile" : "/register"} className="btn-amber">{user?.isPrime ? "Manage VoltPlus" : "Try VoltPlus Free"}</Link>
      </div>

      <ProductSection title="Trending Best Sellers" subtitle="Most ordered products by VoltKart shoppers" icon={TrendingUp} products={data.bestsellers} viewAllLink="/products?sort=bestseller" loading={loading} />
      <ProductSection title="Steal Deals Under ₹2,000" subtitle="Pocket-friendly bestsellers with big discounts" icon={Tag} products={data.dealsUnder2000} viewAllLink="/products?maxPrice=2000&sort=discount" loading={loading} />
      <ProductSection title="Top Rated by Customers (4.5★+)" subtitle="Highest customer satisfaction & verified reviews" icon={Award} products={data.topRated} viewAllLink="/products?minRating=4.5&sort=rating" loading={loading} />
      {recentlyViewed.length > 0 && <ProductSection title="Pick Up Where You Left Off" subtitle="Your recently viewed products" icon={Clock} products={recentlyViewed.slice(0, 4)} loading={false} />}
    </div>
  );
}
