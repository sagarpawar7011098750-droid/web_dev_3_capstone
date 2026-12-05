import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShoppingBag, Trash2, Bookmark, Tag, Truck, ArrowRight, CheckCircle2 } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import { formatINR, handleImgError } from "../utils/formatters";

export default function Cart() {
  const { user } = useAuth();
  const { cart, updateQty, removeItem, saveForLater, moveToCart, removeSaved, subtotal, mrpTotal, productDiscount } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [activeCoupons, setActiveCoupons] = useState([]);

  useEffect(() => { api.get("/coupons/active").then((res) => setActiveCoupons(res.data.coupons || [])).catch(() => {}); }, []);

  const applyCoupon = async (codeToUse) => {
    const code = (codeToUse || couponInput).trim().toUpperCase();
    if (!code) return;
    try {
      const { data } = await api.post("/coupons/validate", { code, subtotal });
      setAppliedCoupon(data); setCouponInput(data.code);
      showToast(`Coupon ${data.code} applied! Saved ${formatINR(data.discount)}`);
    } catch (err) { setAppliedCoupon(null); showToast(err.response?.data?.message || "Invalid coupon", "error"); }
  };

  if (!user) return <div className="mx-auto max-w-3xl px-4 py-16 text-center"><ShoppingBag className="mx-auto mb-3 h-12 w-12 text-zinc-600" /><h1 className="text-2xl font-extrabold text-white">Your VoltKart Cart</h1><Link to="/login" className="btn-primary mt-5">Sign In</Link></div>;

  const items = cart.items || [], saved = cart.savedForLater || [];
  const deliveryFee = user.isPrime || subtotal >= 499 || subtotal === 0 ? 0 : 49;
  const couponDiscount = appliedCoupon ? appliedCoupon.discount : 0;
  const finalTotal = Math.max(0, subtotal - couponDiscount + deliveryFee);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 space-y-8">
      <h1 className="text-2xl font-extrabold text-white">Shopping Cart ({items.length})</h1>
      {items.length === 0 ? (
        <div className="card p-12 text-center"><ShoppingBag className="mx-auto mb-3 h-12 w-12 text-zinc-600" /><h2 className="text-lg font-bold text-white">Your cart is empty</h2><Link to="/products" className="btn-primary mt-5">Start Shopping</Link></div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-4">
            <div className="card flex items-center gap-3 p-4 text-xs">
              <Truck className="h-5 w-5 text-emerald-400 shrink-0" />
              {deliveryFee === 0 ? <span className="font-semibold text-emerald-400">Your order qualifies for FREE Express Delivery!</span> : <span className="text-zinc-300">Add <strong>{formatINR(499 - subtotal)}</strong> more for FREE delivery!</span>}
            </div>
            {items.map((item) => {
              const p = item.product, unitPrice = p.price + (item.priceDelta || 0), unitMrp = p.mrp + (item.priceDelta || 0);
              return (
                <div key={item._id} className="card flex flex-col gap-4 p-4 sm:flex-row">
                  <Link to={`/products/${p.slug}`} className="h-28 w-28 shrink-0 overflow-hidden rounded-xl bg-zinc-950"><img src={p.images?.[0]} alt={p.title} onError={handleImgError} className="h-full w-full object-cover" /></Link>
                  <div className="flex-1 space-y-1.5">
                    <div className="text-xs font-semibold uppercase text-emerald-400">{p.brand}</div>
                    <Link to={`/products/${p.slug}`} className="text-sm font-bold text-white hover:text-emerald-400">{p.title}</Link>
                    {item.variantLabel && <div className="text-xs text-zinc-400">Variant: {item.variantLabel}</div>}
                    <div className="flex items-baseline gap-2 pt-1"><span className="text-lg font-extrabold text-white">{formatINR(unitPrice * item.quantity)}</span>{unitMrp > unitPrice && <span className="text-xs text-zinc-500 line-through">{formatINR(unitMrp * item.quantity)}</span>}</div>
                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      <div className="flex items-center rounded-lg border border-zinc-800 bg-zinc-950"><button onClick={() => updateQty(item._id, item.quantity - 1)} className="px-2.5 py-1 text-sm">-</button><span className="px-2.5 text-xs font-bold">{item.quantity}</span><button onClick={() => updateQty(item._id, item.quantity + 1)} className="px-2.5 py-1 text-sm">+</button></div>
                      <button onClick={() => saveForLater(item._id)} className="inline-flex items-center gap-1 text-xs text-zinc-300 hover:text-emerald-400"><Bookmark className="h-3.5 w-3.5" /> Save for Later</button>
                      <button onClick={() => removeItem(item._id)} className="inline-flex items-center gap-1 text-xs text-red-400 hover:text-red-300"><Trash2 className="h-3.5 w-3.5" /> Remove</button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="lg:col-span-4 space-y-4">
            <div className="card p-5 space-y-3">
              <h3 className="flex items-center gap-2 text-sm font-bold text-white"><Tag className="h-4 w-4 text-emerald-400" /> Apply Promo Coupon</h3>
              <div className="flex gap-2"><input value={couponInput} onChange={(e) => setCouponInput(e.target.value.toUpperCase())} placeholder="e.g. VOLT10" className="input-field py-2 text-xs uppercase" /><button onClick={() => applyCoupon()} className="btn-secondary py-2 text-xs">Apply</button></div>
              {appliedCoupon && <div className="flex items-center justify-between rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300"><span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4" /> <strong>{appliedCoupon.code}</strong> (-{formatINR(appliedCoupon.discount)})</span><button onClick={() => setAppliedCoupon(null)} className="text-zinc-400">Remove</button></div>}
              <div className="max-h-36 space-y-1.5 overflow-y-auto">
                {activeCoupons.map((c) => <button key={c._id} onClick={() => applyCoupon(c.code)} className="block w-full rounded-lg border border-dashed border-zinc-700 bg-zinc-950/60 p-2 text-left hover:border-emerald-500"><div className="text-xs font-bold text-emerald-400">{c.code}</div><div className="text-[11px] text-zinc-400">{c.description}</div></button>)}
              </div>
            </div>
            <div className="card p-5 space-y-3">
              <h3 className="text-sm font-bold uppercase text-zinc-400">Price Details</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-zinc-300"><span>Total MRP</span><span>{formatINR(mrpTotal)}</span></div>
                <div className="flex justify-between text-emerald-400"><span>Product Discount</span><span>- {formatINR(productDiscount)}</span></div>
                {couponDiscount > 0 && <div className="flex justify-between text-emerald-400"><span>Coupon ({appliedCoupon.code})</span><span>- {formatINR(couponDiscount)}</span></div>}
                <div className="flex justify-between text-zinc-300"><span>Delivery</span><span className="text-emerald-400 font-semibold">{deliveryFee === 0 ? "FREE" : formatINR(deliveryFee)}</span></div>
                <div className="border-t border-zinc-800 pt-3 flex justify-between text-base font-extrabold text-white"><span>Total Payable</span><span>{formatINR(finalTotal)}</span></div>
              </div>
              <button onClick={() => navigate("/checkout", { state: { couponCode: appliedCoupon?.code || "", couponDiscount } })} className="btn-primary w-full py-3">Proceed to Checkout <ArrowRight className="h-4 w-4" /></button>
            </div>
          </div>
        </div>
      )}
      {saved.length > 0 && (
        <section className="space-y-4 border-t border-zinc-800 pt-8">
          <h2 className="text-lg font-bold text-white">Saved for Later ({saved.length})</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {saved.map((s) => (
              <div key={s._id} className="card flex gap-3 p-4">
                <img src={s.product?.images?.[0]} alt="" onError={handleImgError} className="h-20 w-20 rounded-lg object-cover bg-zinc-950" />
                <div className="flex-1 space-y-1"><div className="line-clamp-2 text-xs font-bold text-white">{s.product?.title}</div><div className="text-sm font-extrabold text-emerald-400">{formatINR(s.product?.price)}</div><div className="flex gap-2 pt-1"><button onClick={() => moveToCart(s._id)} className="text-xs font-semibold text-emerald-400 hover:underline">Move to Cart</button><button onClick={() => removeSaved(s._id)} className="text-xs text-red-400 hover:underline">Remove</button></div></div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
