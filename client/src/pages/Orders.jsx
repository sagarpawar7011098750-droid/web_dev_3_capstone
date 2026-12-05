import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Package, ChevronRight, Truck } from "lucide-react";
import api from "../services/api";
import { formatINR, formatDate, handleImgError } from "../utils/formatters";

const STATUS_BADGE = { placed: "bg-zinc-800 text-zinc-200", confirmed: "bg-sky-500/15 text-sky-400", packed: "bg-indigo-500/15 text-indigo-400", shipped: "bg-amber-500/15 text-amber-400", out_for_delivery: "bg-purple-500/15 text-purple-400", delivered: "bg-emerald-500/15 text-emerald-400", cancelled: "bg-red-500/15 text-red-400", returned: "bg-orange-500/15 text-orange-400" };

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { api.get("/orders/my").then((res) => setOrders(res.data.orders || [])).finally(() => setLoading(false)); }, []);
  if (loading) return <div className="py-16 text-center text-zinc-400">Loading your orders...</div>;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 space-y-6">
      <div className="flex items-center justify-between"><h1 className="text-2xl font-extrabold text-white">My Orders ({orders.length})</h1><Link to="/products" className="btn-secondary text-xs">Continue Shopping</Link></div>
      {orders.length === 0 ? (
        <div className="card p-12 text-center"><Package className="mx-auto mb-3 h-12 w-12 text-zinc-600" /><p className="text-lg font-bold text-white">No orders yet</p><Link to="/products" className="btn-primary mt-4">Explore Deals</Link></div>
      ) : (
        <div className="space-y-4">{orders.map((order) => (
          <Link key={order._id} to={`/orders/${order._id}`} className="card block p-5 hover:border-emerald-500/40">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 pb-3 text-xs">
              <div className="flex flex-wrap gap-4">
                <div><span className="text-zinc-500">Order #</span><div className="font-mono font-bold text-white">{order.orderNumber}</div></div>
                <div><span className="text-zinc-500">Placed</span><div className="font-semibold text-zinc-200">{formatDate(order.createdAt)}</div></div>
                <div><span className="text-zinc-500">Total</span><div className="font-bold text-emerald-400">{formatINR(order.pricing?.totalAmount)}</div></div>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase ${STATUS_BADGE[order.orderStatus] || "bg-zinc-800"}`}>{order.orderStatus?.replace(/_/g, " ")}</span>
            </div>
            <div className="mt-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 overflow-x-auto">{order.items.slice(0, 3).map((item, idx) => <div key={idx} className="flex items-center gap-2.5"><img src={item.image} alt="" onError={handleImgError} className="h-14 w-14 rounded-lg object-cover bg-zinc-950" /><div className="max-w-[200px]"><div className="truncate text-sm font-semibold text-white">{item.title}</div><div className="text-xs text-zinc-400">Qty: {item.quantity} • {formatINR(item.price)}</div></div></div>)}</div>
              <div className="flex items-center gap-1 text-xs font-semibold text-emerald-400 shrink-0"><Truck className="h-4 w-4" /> Track & Invoice <ChevronRight className="h-4 w-4" /></div>
            </div>
          </Link>
        ))}</div>
      )}
    </div>
  );
}
