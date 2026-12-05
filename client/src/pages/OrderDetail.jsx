import { useState, useEffect, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { CheckCircle2, Printer, XCircle, RotateCcw, ArrowLeft, MapPin, CreditCard } from "lucide-react";
import api from "../services/api";
import { useToast } from "../context/ToastContext";
import { formatINR, formatDate, formatDateTime, handleImgError } from "../utils/formatters";

const TRACK_STEPS = ["placed", "confirmed", "packed", "shipped", "out_for_delivery", "delivered"];

export default function OrderDetail() {
  const { id } = useParams();
  const { showToast } = useToast();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reason, setReason] = useState("");
  const [actionModal, setActionModal] = useState(null);

  const loadOrder = useCallback(async () => {
    try { const { data } = await api.get(`/orders/${id}`); setOrder(data.order); } catch { setOrder(null); } finally { setLoading(false); }
  }, [id]);

  useEffect(() => { loadOrder(); }, [loadOrder]);

  const submitAction = async () => {
    try {
      const { data } = await api.put(actionModal === "cancel" ? `/orders/${id}/cancel` : `/orders/${id}/return`, { reason });
      setOrder(data.order); showToast(data.message); setActionModal(null); setReason("");
    } catch (err) { showToast(err.response?.data?.message || "Action failed", "error"); }
  };

  if (loading) return <div className="py-16 text-center text-zinc-400">Loading order...</div>;
  if (!order) return <div className="py-16 text-center text-white">Order not found.</div>;

  const currentIdx = TRACK_STEPS.indexOf(order.orderStatus);
  const isNeg = ["cancelled", "returned"].includes(order.orderStatus);

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <Link to="/orders" className="inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-emerald-400"><ArrowLeft className="h-4 w-4" /> Back to My Orders</Link>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => window.print()} className="btn-secondary text-xs"><Printer className="h-4 w-4" /> Print GST Invoice</button>
          {!isNeg && order.orderStatus !== "delivered" && <button onClick={() => setActionModal("cancel")} className="btn-danger text-xs"><XCircle className="h-4 w-4" /> Cancel Order</button>}
          {order.orderStatus === "delivered" && <button onClick={() => setActionModal("return")} className="btn-secondary text-xs border-amber-500/40 text-amber-400"><RotateCcw className="h-4 w-4" /> Request Return</button>}
        </div>
      </div>

      <div className="card p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-zinc-800 pb-4">
          <div><div className="text-xs font-bold uppercase text-emerald-400">VoltKart Tax Invoice & Order Tracker</div><h1 className="mt-1 text-2xl font-extrabold text-white">Order #{order.orderNumber}</h1><p className="text-xs text-zinc-400">Invoice: <span className="font-mono text-zinc-200">{order.invoiceNumber}</span> • {formatDateTime(order.createdAt)}</p></div>
          <div className="text-right"><span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold uppercase text-emerald-400">{order.orderStatus.replace(/_/g, " ")}</span>{!isNeg && order.orderStatus !== "delivered" && <div className="mt-1.5 text-xs text-zinc-400">Est. Delivery: <strong>{formatDate(order.estimatedDelivery)}</strong></div>}</div>
        </div>
        {!isNeg && (
          <div className="grid grid-cols-3 gap-3 py-4 sm:grid-cols-6">
            {TRACK_STEPS.map((step, i) => (
              <div key={step} className="flex flex-col items-center text-center">
                <div className={`flex h-8 w-8 items-center justify-center rounded-full border-2 ${i <= currentIdx ? "border-emerald-500 bg-emerald-500 text-zinc-950" : "border-zinc-700 bg-zinc-900 text-zinc-500"}`}><CheckCircle2 className="h-4 w-4" /></div>
                <span className={`mt-2 text-[11px] font-semibold capitalize ${i <= currentIdx ? "text-emerald-400" : "text-zinc-500"}`}>{step.replace(/_/g, " ")}</span>
              </div>
            ))}
          </div>
        )}
        <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-4 space-y-2">
          <h3 className="text-xs font-bold uppercase text-zinc-400">Shipment Activity</h3>
          {(order.trackingHistory || []).slice().reverse().map((t, i) => <div key={i} className="flex flex-wrap justify-between gap-2 text-xs"><div className="text-zinc-200"><span className="font-bold uppercase text-emerald-400">[{t.status.replace(/_/g, " ")}]</span> {t.message} <span className="text-zinc-500">— {t.location}</span></div><span className="text-zinc-500">{formatDateTime(t.timestamp)}</span></div>)}
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-12">
        <div className="md:col-span-7 card p-5 space-y-3">
          <h3 className="text-sm font-bold text-white">Items Ordered</h3>
          {order.items.map((item, idx) => <div key={idx} className="flex items-center gap-3 border-b border-zinc-800/80 pb-3 last:border-0"><img src={item.image} alt="" onError={handleImgError} className="h-16 w-16 rounded-lg object-cover bg-zinc-950" /><div className="flex-1"><div className="text-sm font-bold text-white">{item.title}</div><div className="text-xs text-zinc-400">{item.brand} {item.variantLabel ? `• ${item.variantLabel}` : ""} • Qty: {item.quantity}</div></div><div className="font-bold text-white">{formatINR(item.price * item.quantity)}</div></div>)}
        </div>
        <div className="md:col-span-5 space-y-4">
          <div className="card p-5 space-y-2 text-xs"><h3 className="flex items-center gap-1.5 text-sm font-bold text-white"><MapPin className="h-4 w-4 text-emerald-400" /> Delivery Address</h3><div className="font-semibold text-zinc-200">{order.shippingAddress?.fullName}</div><div className="text-zinc-400">{order.shippingAddress?.line1}, {order.shippingAddress?.city}, {order.shippingAddress?.state} - {order.shippingAddress?.pincode}</div></div>
          <div className="card p-5 space-y-2 text-xs">
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-white"><CreditCard className="h-4 w-4 text-emerald-400" /> Payment & GST Breakdown</h3>
            <div className="flex justify-between text-zinc-400"><span>Method</span><span className="text-zinc-200">{order.paymentMethod} ({order.paymentStatus.toUpperCase()})</span></div>
            <div className="flex justify-between text-zinc-400"><span>Subtotal</span><span className="text-zinc-200">{formatINR(order.pricing?.subtotal)}</span></div>
            {order.pricing?.couponDiscount > 0 && <div className="flex justify-between text-emerald-400"><span>Coupon ({order.pricing.couponCode})</span><span>- {formatINR(order.pricing.couponDiscount)}</span></div>}
            <div className="flex justify-between text-zinc-400"><span>Included GST (18%)</span><span className="text-zinc-200">{formatINR(order.pricing?.taxAmount)}</span></div>
            <div className="flex justify-between border-t border-zinc-800 pt-2 text-sm font-extrabold text-white"><span>Grand Total</span><span className="text-emerald-400">{formatINR(order.pricing?.totalAmount)}</span></div>
          </div>
        </div>
      </div>

      {actionModal && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-950 p-6 space-y-4">
            <h3 className="text-lg font-bold text-white">{actionModal === "cancel" ? "Cancel Order?" : "Request Return?"}</h3>
            <textarea rows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason..." className="input-field" />
            <div className="flex justify-end gap-2"><button onClick={() => setActionModal(null)} className="btn-secondary">Close</button><button onClick={submitAction} className="btn-danger">Confirm</button></div>
          </div>
        </div>
      )}
    </div>
  );
}
