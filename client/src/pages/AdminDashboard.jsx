import { useState, useEffect, useCallback } from "react";
import { BarChart3, Package, ShoppingBag, Tag, Users, AlertTriangle, Plus, Trash2, IndianRupee } from "lucide-react";
import api from "../services/api";
import { useToast } from "../context/ToastContext";
import { formatINR, formatDate } from "../utils/formatters";

export default function AdminDashboard() {
  const { showToast } = useToast();
  const [tab, setTab] = useState("analytics");
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newProd, setNewProd] = useState({ title: "", brand: "", category: "", mrp: "", price: "", stock: 25, description: "", image: "" });
  const [newCoupon, setNewCoupon] = useState({ code: "", description: "", discountType: "percent", discountValue: 10, minOrderAmount: 999, maxDiscount: 1500 });

  const loadAll = useCallback(async () => {
    try {
      const [sRes, pRes, oRes, uRes] = await Promise.all([api.get("/admin/stats"), api.get("/products?limit=48&sort=newest"), api.get("/admin/orders"), api.get("/admin/users")]);
      setStats(sRes.data); setProducts(pRes.data.products || []); setOrders(oRes.data.orders || []); setUsers(uRes.data.users || []);
      if (sRes.data.categories?.[0]) setNewProd((prev) => (prev.category ? prev : { ...prev, category: sRes.data.categories[0]._id }));
    } catch { showToast("Failed to load admin console", "error"); } finally { setLoading(false); }
  }, [showToast]);

  useEffect(() => { loadAll(); }, [loadAll]);

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    try {
      await api.post("/products", { ...newProd, mrp: Number(newProd.mrp), price: Number(newProd.price), stock: Number(newProd.stock), images: newProd.image ? [newProd.image] : ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80"] });
      showToast("Product added!"); setNewProd({ ...newProd, title: "", brand: "", mrp: "", price: "", description: "", image: "" }); loadAll();
    } catch (err) { showToast(err.response?.data?.message || "Failed", "error"); }
  };

  const handleCreateCoupon = async (e) => {
    e.preventDefault();
    try {
      await api.post("/coupons", { ...newCoupon, expiresAt: new Date(Date.now() + 60 * 86400000) });
      showToast("Coupon created!"); setNewCoupon({ code: "", description: "", discountType: "percent", discountValue: 10, minOrderAmount: 999, maxDiscount: 1500 }); loadAll();
    } catch (err) { showToast(err.response?.data?.message || "Failed", "error"); }
  };

  if (loading || !stats) return <div className="py-16 text-center text-zinc-400">Loading Admin Console...</div>;
  const maxGMV = Math.max(1, ...(stats.categoryStats || []).map((c) => c.estimatedGMV || 0));

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div><h1 className="text-2xl font-extrabold text-white">VoltKart Admin Console</h1><p className="text-xs text-zinc-400">Analytics, inventory, order fulfillment & promo engine</p></div>
        <div className="flex flex-wrap gap-2">
          {[{ id: "analytics", label: "Analytics", icon: BarChart3 }, { id: "products", label: `Products (${stats.kpis.totalProducts})`, icon: Package }, { id: "orders", label: `Orders (${orders.length})`, icon: ShoppingBag }, { id: "coupons", label: `Coupons (${stats.coupons.length})`, icon: Tag }, { id: "users", label: `Users (${users.length})`, icon: Users }].map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setTab(id)} className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold ${tab === id ? "bg-emerald-500 text-zinc-950" : "border border-zinc-800 bg-zinc-900 text-zinc-300"}`}><Icon className="h-3.5 w-3.5" /> {label}</button>
          ))}
        </div>
      </div>

      {tab === "analytics" && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="card p-5"><div className="flex justify-between text-xs text-zinc-400"><span>Order Revenue</span><IndianRupee className="h-4 w-4 text-emerald-400" /></div><div className="mt-2 text-2xl font-black text-emerald-400">{formatINR(stats.kpis.totalRevenue)}</div></div>
            <div className="card p-5"><div className="text-xs text-zinc-400">Total Orders</div><div className="mt-2 text-2xl font-black text-white">{stats.kpis.totalOrders}</div></div>
            <div className="card p-5"><div className="text-xs text-zinc-400">Catalog Products</div><div className="mt-2 text-2xl font-black text-white">{stats.kpis.totalProducts}</div></div>
            <div className="card p-5 border-amber-500/30"><div className="flex justify-between text-xs text-amber-400"><span>Low Stock Alerts</span><AlertTriangle className="h-4 w-4" /></div><div className="mt-2 text-2xl font-black text-amber-400">{stats.kpis.lowStockCount}</div></div>
          </div>
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7 card p-5 space-y-4">
              <h3 className="text-sm font-bold text-white">Category Sales Performance (GMV)</h3>
              {(stats.categoryStats || []).map((c) => <div key={c.name} className="space-y-1"><div className="flex justify-between text-xs"><span className="font-semibold text-zinc-200">{c.name} ({c.productCount} SKUs)</span><span className="font-mono text-emerald-400">{formatINR(c.estimatedGMV)}</span></div><div className="h-2.5 rounded-full bg-zinc-800"><div className="h-full rounded-full bg-emerald-500" style={{ width: `${Math.max(5, Math.round((c.estimatedGMV / maxGMV) * 100))}%` }} /></div></div>)}
            </div>
            <div className="lg:col-span-5 card p-5 space-y-3">
              <h3 className="flex items-center gap-2 text-sm font-bold text-amber-400"><AlertTriangle className="h-4 w-4" /> Low Stock Inventory</h3>
              <div className="space-y-2 max-h-80 overflow-y-auto">{(stats.lowStockProducts || []).map((p) => <div key={p._id} className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-950/60 px-3 py-2 text-xs"><div className="truncate pr-2"><div className="font-semibold text-white truncate">{p.title}</div><div className="text-[11px] text-zinc-500">{p.brand}</div></div><span className="rounded bg-red-500/15 px-2 py-0.5 font-bold text-red-400">{p.stock} left</span></div>)}</div>
            </div>
          </div>
        </div>
      )}

      {tab === "products" && (
        <div className="space-y-6">
          <form onSubmit={handleCreateProduct} className="card grid gap-3 p-5 sm:grid-cols-4">
            <h3 className="sm:col-span-4 flex items-center gap-2 text-sm font-bold text-white"><Plus className="h-4 w-4 text-emerald-400" /> Add New Product</h3>
            <input required placeholder="Product Title" value={newProd.title} onChange={(e) => setNewProd({ ...newProd, title: e.target.value })} className="input-field text-xs sm:col-span-2" />
            <input required placeholder="Brand" value={newProd.brand} onChange={(e) => setNewProd({ ...newProd, brand: e.target.value })} className="input-field text-xs" />
            <select value={newProd.category} onChange={(e) => setNewProd({ ...newProd, category: e.target.value })} className="input-field text-xs">{stats.categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}</select>
            <input required type="number" placeholder="MRP (₹)" value={newProd.mrp} onChange={(e) => setNewProd({ ...newProd, mrp: e.target.value })} className="input-field text-xs" />
            <input required type="number" placeholder="Selling Price (₹)" value={newProd.price} onChange={(e) => setNewProd({ ...newProd, price: e.target.value })} className="input-field text-xs" />
            <input required type="number" placeholder="Stock" value={newProd.stock} onChange={(e) => setNewProd({ ...newProd, stock: e.target.value })} className="input-field text-xs" />
            <input placeholder="Image URL (optional)" value={newProd.image} onChange={(e) => setNewProd({ ...newProd, image: e.target.value })} className="input-field text-xs" />
            <input required placeholder="Description" value={newProd.description} onChange={(e) => setNewProd({ ...newProd, description: e.target.value })} className="input-field text-xs sm:col-span-3" />
            <button type="submit" className="btn-primary text-xs">Add Product</button>
          </form>
          <div className="card overflow-x-auto"><table className="w-full text-left text-xs"><thead className="border-b border-zinc-800 bg-zinc-950/60 text-zinc-400"><tr><th className="p-3">Product</th><th className="p-3">Brand</th><th className="p-3">Price</th><th className="p-3">Stock</th><th className="p-3 text-right">Action</th></tr></thead><tbody className="divide-y divide-zinc-800/70">{products.map((p) => <tr key={p._id}><td className="p-3 font-semibold text-white">{p.title}</td><td className="p-3 text-zinc-400">{p.brand}</td><td className="p-3 font-bold text-emerald-400">{formatINR(p.price)}</td><td className="p-3 text-zinc-300">{p.stock}</td><td className="p-3 text-right"><button onClick={async () => { await api.delete(`/products/${p._id}`); showToast("Deleted", "info"); loadAll(); }} className="text-red-400"><Trash2 className="h-4 w-4 inline" /></button></td></tr>)}</tbody></table></div>
        </div>
      )}

      {tab === "orders" && (
        <div className="card overflow-x-auto"><table className="w-full text-left text-xs"><thead className="border-b border-zinc-800 bg-zinc-950/60 text-zinc-400"><tr><th className="p-3">Order #</th><th className="p-3">Customer</th><th className="p-3">Date</th><th className="p-3">Total</th><th className="p-3">Status</th></tr></thead><tbody className="divide-y divide-zinc-800/70">{orders.map((o) => <tr key={o._id}><td className="p-3 font-mono font-bold text-white">{o.orderNumber}</td><td className="p-3 text-zinc-300">{o.user?.name || "Customer"}</td><td className="p-3 text-zinc-400">{formatDate(o.createdAt)}</td><td className="p-3 font-bold text-emerald-400">{formatINR(o.pricing?.totalAmount)}</td><td className="p-3"><select value={o.orderStatus} onChange={async (e) => { await api.put(`/admin/orders/${o._id}/status`, { orderStatus: e.target.value }); showToast("Status updated"); loadAll(); }} className="input-field w-auto py-1 text-xs">{["placed", "confirmed", "packed", "shipped", "out_for_delivery", "delivered", "cancelled"].map((st) => <option key={st} value={st}>{st.replace(/_/g, " ").toUpperCase()}</option>)}</select></td></tr>)}</tbody></table></div>
      )}

      {tab === "coupons" && (
        <div className="space-y-6">
          <form onSubmit={handleCreateCoupon} className="card grid gap-3 p-5 sm:grid-cols-3">
            <input required placeholder="Code (e.g. DIWALI25)" value={newCoupon.code} onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })} className="input-field text-xs" />
            <input required placeholder="Description" value={newCoupon.description} onChange={(e) => setNewCoupon({ ...newCoupon, description: e.target.value })} className="input-field text-xs sm:col-span-2" />
            <select value={newCoupon.discountType} onChange={(e) => setNewCoupon({ ...newCoupon, discountType: e.target.value })} className="input-field text-xs"><option value="percent">Percentage (%)</option><option value="flat">Flat Amount (₹)</option></select>
            <input required type="number" placeholder="Value" value={newCoupon.discountValue} onChange={(e) => setNewCoupon({ ...newCoupon, discountValue: Number(e.target.value) })} className="input-field text-xs" />
            <input required type="number" placeholder="Min Order (₹)" value={newCoupon.minOrderAmount} onChange={(e) => setNewCoupon({ ...newCoupon, minOrderAmount: Number(e.target.value) })} className="input-field text-xs" />
            <button type="submit" className="btn-primary sm:col-span-3 py-2 text-xs">Create Promo Coupon</button>
          </form>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{stats.coupons.map((c) => <div key={c._id} className="card p-4 space-y-2"><div className="flex items-center justify-between"><span className="font-mono text-base font-extrabold text-emerald-400">{c.code}</span><button onClick={async () => { await api.put(`/coupons/${c._id}/toggle`); loadAll(); }} className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${c.isActive ? "bg-emerald-500/20 text-emerald-400" : "bg-zinc-800 text-zinc-500"}`}>{c.isActive ? "ACTIVE" : "PAUSED"}</button></div><p className="text-xs text-zinc-400">{c.description}</p><div className="flex justify-between text-[11px] text-zinc-500"><span>Used: {c.usedCount}/{c.usageLimit}</span><button onClick={async () => { await api.delete(`/coupons/${c._id}`); loadAll(); }} className="text-red-400 hover:underline">Delete</button></div></div>)}</div>
        </div>
      )}

      {tab === "users" && (
        <div className="card overflow-x-auto"><table className="w-full text-left text-xs"><thead className="border-b border-zinc-800 bg-zinc-950/60 text-zinc-400"><tr><th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Role</th><th className="p-3">VoltPlus</th><th className="p-3">Wallet</th></tr></thead><tbody className="divide-y divide-zinc-800/70">{users.map((u) => <tr key={u._id}><td className="p-3 font-semibold text-white">{u.name}</td><td className="p-3 text-zinc-400">{u.email}</td><td className="p-3 uppercase text-emerald-400 font-bold">{u.role}</td><td className="p-3">{u.isPrime ? "Yes" : "No"}</td><td className="p-3 text-zinc-200">{formatINR(u.walletBalance)}</td></tr>)}</tbody></table></div>
      )}
    </div>
  );
}
