import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { MapPin, CreditCard, ShieldCheck, Wallet, Banknote, Smartphone, Plus, CheckCircle2 } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import { formatINR, handleImgError } from "../utils/formatters";

export default function Checkout() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { user, setUser, refreshUser } = useAuth();
  const { cart, fetchCart, subtotal } = useCart();
  const { showToast } = useToast();

  const buyNowItem = state?.buyNowItem || null;
  const couponCode = state?.couponCode || "";
  const couponDiscount = state?.couponDiscount || 0;

  const addresses = user?.addresses || [];
  const [selectedAddrIdx, setSelectedAddrIdx] = useState(Math.max(0, addresses.findIndex((a) => a.isDefault)));
  const [showNewAddr, setShowNewAddr] = useState(addresses.length === 0);
  const [newAddr, setNewAddr] = useState({ label: "Home", fullName: user?.name || "", phone: user?.phone || "", line1: "", line2: "", city: "", state: "", pincode: "" });
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [upiId, setUpiId] = useState("sagar@okaxis");
  const [cardLast4, setCardLast4] = useState("4242");
  const [placing, setPlacing] = useState(false);

  const itemsList = buyNowItem ? [buyNowItem] : (cart.items || []).map((i) => ({ productId: i.product._id, title: i.product.title, brand: i.product.brand, image: i.product.images?.[0], price: i.product.price + (i.priceDelta || 0), quantity: i.quantity, variantLabel: i.variantLabel }));
  const orderSubtotal = buyNowItem ? buyNowItem.price * buyNowItem.quantity : subtotal;
  const deliveryFee = user?.isPrime || orderSubtotal >= 499 ? 0 : 49;
  const totalPayable = Math.max(0, orderSubtotal - couponDiscount + deliveryFee);

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    try { const { data } = await api.post("/auth/addresses", { ...newAddr, isDefault: true }); setUser(data.user); setSelectedAddrIdx(data.user.addresses.length - 1); setShowNewAddr(false); showToast("Address saved!"); }
    catch (err) { showToast(err.response?.data?.message || "Failed to save address", "error"); }
  };

  const handlePlaceOrder = async () => {
    const shippingAddress = addresses[selectedAddrIdx];
    if (!shippingAddress) return showToast("Please add and select a delivery address.", "error");
    setPlacing(true);
    try {
      const summary = paymentMethod === "UPI" ? `UPI (${upiId})` : paymentMethod === "CARD" ? `Card •••• ${cardLast4.slice(-4)}` : paymentMethod;
      const { data } = await api.post("/orders", { shippingAddress, paymentMethod, paymentDetails: { summary }, couponCode, buyNowItem: buyNowItem ? { productId: buyNowItem.productId, quantity: buyNowItem.quantity, variantLabel: buyNowItem.variantLabel } : null });
      await fetchCart(); await refreshUser();
      showToast("Order placed successfully!");
      navigate(`/orders/${data.order._id}`);
    } catch (err) { showToast(err.response?.data?.message || "Order placement failed", "error"); } finally { setPlacing(false); }
  };

  if (itemsList.length === 0) return <div className="mx-auto max-w-2xl px-4 py-16 text-center"><h2 className="text-xl font-bold text-white">Nothing to checkout</h2><button onClick={() => navigate("/products")} className="btn-primary mt-4">Shop Now</button></div>;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <h1 className="mb-6 text-2xl font-extrabold text-white">Secure Checkout</h1>
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-6">
          <div className="card p-5 space-y-4">
            <div className="flex items-center justify-between"><h2 className="flex items-center gap-2 text-base font-bold text-white"><MapPin className="h-5 w-5 text-emerald-400" /> 1. Delivery Address</h2><button onClick={() => setShowNewAddr((p) => !p)} className="btn-secondary py-1.5 text-xs"><Plus className="h-3.5 w-3.5" /> Add New</button></div>
            {addresses.length > 0 && (
              <div className="grid gap-3 sm:grid-cols-2">{addresses.map((addr, idx) => (
                <button key={addr._id || idx} onClick={() => setSelectedAddrIdx(idx)} className={`rounded-xl border p-4 text-left ${selectedAddrIdx === idx ? "border-emerald-500 bg-emerald-500/10" : "border-zinc-800 bg-zinc-950/60"}`}>
                  <div className="flex items-center justify-between"><span className="rounded bg-zinc-800 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-400">{addr.label}</span>{selectedAddrIdx === idx && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}</div>
                  <div className="mt-2 text-sm font-bold text-white">{addr.fullName}</div>
                  <div className="text-xs text-zinc-400">{addr.line1}, {addr.city}, {addr.state} - {addr.pincode}</div>
                </button>
              ))}</div>
            )}
            {showNewAddr && (
              <form onSubmit={handleSaveAddress} className="grid gap-3 border-t border-zinc-800 pt-4 sm:grid-cols-2">
                <input required placeholder="Full Name" value={newAddr.fullName} onChange={(e) => setNewAddr({ ...newAddr, fullName: e.target.value })} className="input-field" />
                <input required placeholder="10-digit Phone" value={newAddr.phone} onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })} className="input-field" />
                <input required placeholder="House / Flat / Street" value={newAddr.line1} onChange={(e) => setNewAddr({ ...newAddr, line1: e.target.value })} className="input-field sm:col-span-2" />
                <input required placeholder="City" value={newAddr.city} onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })} className="input-field" />
                <input required placeholder="State" value={newAddr.state} onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })} className="input-field" />
                <input required maxLength={6} placeholder="Pincode" value={newAddr.pincode} onChange={(e) => setNewAddr({ ...newAddr, pincode: e.target.value })} className="input-field" />
                <select value={newAddr.label} onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })} className="input-field"><option>Home</option><option>Work</option><option>College</option></select>
                <button type="submit" className="btn-primary sm:col-span-2">Save & Deliver Here</button>
              </form>
            )}
          </div>
          <div className="card p-5 space-y-4">
            <h2 className="flex items-center gap-2 text-base font-bold text-white"><CreditCard className="h-5 w-5 text-emerald-400" /> 2. Payment Method</h2>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {[{ id: "UPI", label: "UPI (GPay / PhonePe / Paytm)", icon: Smartphone }, { id: "CARD", label: "Credit / Debit Card", icon: CreditCard }, { id: "WALLET", label: `VoltPay Wallet (${formatINR(user?.walletBalance || 0)})`, icon: Wallet }, { id: "COD", label: "Cash on Delivery", icon: Banknote }].map(({ id, label, icon: Icon }) => (
                <button key={id} onClick={() => setPaymentMethod(id)} className={`flex items-center gap-3 rounded-xl border p-3.5 text-left text-xs font-semibold ${paymentMethod === id ? "border-emerald-500 bg-emerald-500/15 text-emerald-300" : "border-zinc-800 bg-zinc-950/60 text-zinc-300"}`}><Icon className="h-4 w-4 shrink-0" /><span>{label}</span></button>
              ))}
            </div>
            {paymentMethod === "UPI" && <input value={upiId} onChange={(e) => setUpiId(e.target.value)} placeholder="Enter UPI ID" className="input-field max-w-sm text-xs" />}
            {paymentMethod === "CARD" && <input value={cardLast4} onChange={(e) => setCardLast4(e.target.value)} placeholder="Card Number (Demo)" className="input-field max-w-sm text-xs" />}
          </div>
        </div>
        <div className="lg:col-span-4">
          <div className="card sticky top-28 p-5 space-y-4">
            <h3 className="text-sm font-bold uppercase text-zinc-400">Order Summary</h3>
            <div className="max-h-60 space-y-3 overflow-y-auto">{itemsList.map((item, i) => <div key={i} className="flex items-center gap-3"><img src={item.image} alt="" onError={handleImgError} className="h-12 w-12 rounded-lg object-cover bg-zinc-950" /><div className="min-w-0 flex-1"><div className="truncate text-xs font-semibold text-white">{item.title}</div><div className="text-[11px] text-zinc-400">Qty: {item.quantity} • {formatINR(item.price)}</div></div></div>)}</div>
            <div className="space-y-2 border-t border-zinc-800 pt-3 text-sm">
              <div className="flex justify-between text-zinc-300"><span>Subtotal</span><span>{formatINR(orderSubtotal)}</span></div>
              {couponDiscount > 0 && <div className="flex justify-between text-emerald-400"><span>Coupon ({couponCode})</span><span>- {formatINR(couponDiscount)}</span></div>}
              <div className="flex justify-between text-zinc-300"><span>Delivery</span><span className="text-emerald-400">{deliveryFee === 0 ? "FREE" : formatINR(deliveryFee)}</span></div>
              <div className="flex justify-between border-t border-zinc-800 pt-2 text-base font-extrabold text-white"><span>Total Payable</span><span>{formatINR(totalPayable)}</span></div>
            </div>
            <button disabled={placing} onClick={handlePlaceOrder} className="btn-primary w-full py-3">{placing ? "Processing..." : `Pay ${formatINR(totalPayable)} & Place Order`}</button>
            <div className="flex items-center justify-center gap-1.5 text-[11px] text-zinc-500"><ShieldCheck className="h-3.5 w-3.5 text-emerald-400" /> 256-bit Encrypted VoltKart Checkout</div>
          </div>
        </div>
      </div>
    </div>
  );
}
