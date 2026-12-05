import { Link } from "react-router-dom";
import { Zap, ShieldCheck, Truck, RotateCcw, CreditCard, ArrowUp } from "lucide-react";
export default function Footer() {
  return (
    <footer className="no-print mt-16 border-t border-zinc-800 bg-zinc-950">
      <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="flex w-full items-center justify-center gap-2 border-b border-zinc-800 bg-zinc-900/80 py-3 text-xs font-semibold text-zinc-300 hover:bg-zinc-800 hover:text-emerald-400"><ArrowUp className="h-3.5 w-3.5" /> Back to Top</button>
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 border-b border-zinc-800/80 px-4 py-8 md:grid-cols-4">
        {[{ icon: ShieldCheck, title: "100% Genuine Products", desc: "VoltKart Assured Quality Checks" }, { icon: Truck, title: "Express Pan-India Delivery", desc: "Free shipping on ₹499+ & VoltPlus" }, { icon: RotateCcw, title: "Easy 7-Day Returns", desc: "Instant refunds to VoltPay or Bank" }, { icon: CreditCard, title: "100% Secure Payments", desc: "UPI, Cards, NetBanking & COD" }].map(({ icon: Icon, title, desc }) => (
          <div key={title} className="flex items-start gap-3"><div className="rounded-lg bg-emerald-500/10 p-2.5 text-emerald-400"><Icon className="h-5 w-5" /></div><div><div className="text-sm font-semibold text-white">{title}</div><div className="text-xs text-zinc-400">{desc}</div></div></div>
        ))}
      </div>
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 py-10 md:grid-cols-4">
        <div><div className="mb-3 flex items-center gap-2"><Zap className="h-5 w-5 text-emerald-400" /><span className="text-lg font-extrabold text-white">VoltKart</span></div><p className="text-xs leading-relaxed text-zinc-400">Full-stack MERN e-commerce platform built for high-speed discovery, rich comparisons, coupons, order tracking, and admin analytics.</p></div>
        <div><h4 className="mb-3 text-xs font-bold uppercase text-zinc-300">Shop Categories</h4><ul className="space-y-2 text-xs text-zinc-400"><li><Link to="/products?category=smartphones" className="hover:text-emerald-400">Smartphones</Link></li><li><Link to="/products?category=laptops-tablets" className="hover:text-emerald-400">Laptops & Tablets</Link></li><li><Link to="/products?category=audio-wearables" className="hover:text-emerald-400">Audio & Wearables</Link></li><li><Link to="/products?category=gaming" className="hover:text-emerald-400">Gaming & Gear</Link></li></ul></div>
        <div><h4 className="mb-3 text-xs font-bold uppercase text-zinc-300">Your Account</h4><ul className="space-y-2 text-xs text-zinc-400"><li><Link to="/profile" className="hover:text-emerald-400">Profile & VoltPlus</Link></li><li><Link to="/orders" className="hover:text-emerald-400">Track Your Orders</Link></li><li><Link to="/wishlist" className="hover:text-emerald-400">Saved Wishlist</Link></li><li><Link to="/compare" className="hover:text-emerald-400">Compare Products</Link></li></ul></div>
        <div><h4 className="mb-3 text-xs font-bold uppercase text-zinc-300">Active Promo Codes</h4><ul className="space-y-2 text-xs text-zinc-400"><li><span className="font-mono font-bold text-emerald-400">VOLT10</span> — 10% off above ₹999</li><li><span className="font-mono font-bold text-emerald-400">FIRST500</span> — ₹500 off above ₹2,499</li><li><span className="font-mono font-bold text-emerald-400">MEGA20</span> — 20% off above ₹15,000</li><li><span className="font-mono font-bold text-emerald-400">STUDENT15</span> — 15% Student Deal</li></ul></div>
      </div>
      <div className="border-t border-zinc-900 py-4 text-center text-xs text-zinc-500">© {new Date().getFullYear()} VoltKart India Pvt. Ltd. • Built with MongoDB, Express, React & Tailwind CSS.</div>
    </footer>
  );
}
