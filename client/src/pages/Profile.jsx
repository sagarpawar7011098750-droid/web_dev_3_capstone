import { useState } from "react";
import { User, Crown, Wallet, MapPin, Trash2, CheckCircle2, Plus } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { formatINR } from "../utils/formatters";

export default function Profile() {
  const { user, setUser } = useAuth();
  const { showToast } = useToast();
  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addr, setAddr] = useState({ label: "Home", fullName: user?.name || "", phone: user?.phone || "", line1: "", city: "", state: "", pincode: "" });

  const handleSaveProfile = async (e) => { e.preventDefault(); const { data } = await api.put("/auth/profile", { name, phone }); setUser(data.user); showToast("Profile updated!"); };
  const handleTogglePrime = async () => { const { data } = await api.post("/auth/voltplus"); setUser(data.user); showToast(data.message); };
  const handleAddAddress = async (e) => { e.preventDefault(); const { data } = await api.post("/auth/addresses", { ...addr, isDefault: true }); setUser(data.user); setShowAddrForm(false); showToast("Address added!"); };

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 space-y-6">
      <h1 className="text-2xl font-extrabold text-white">Account & Preferences</h1>
      <div className="grid gap-4 md:grid-cols-3">
        <div className="card p-5 space-y-3 border-amber-500/30">
          <div className="flex items-center justify-between"><Crown className="h-6 w-6 text-amber-400" /><span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${user?.isPrime ? "bg-amber-400 text-zinc-950" : "bg-zinc-800 text-zinc-400"}`}>{user?.isPrime ? "ACTIVE" : "FREE TIER"}</span></div>
          <h3 className="font-bold text-white">VoltPlus Membership</h3>
          <p className="text-xs text-zinc-400">Free 1-Day Express Delivery & Early Flash Sale Access.</p>
          <button onClick={handleTogglePrime} className="btn-amber w-full py-2 text-xs">{user?.isPrime ? "Cancel Membership" : "Activate VoltPlus Free"}</button>
        </div>
        <div className="card p-5 space-y-3"><Wallet className="h-6 w-6 text-emerald-400" /><h3 className="font-bold text-white">VoltPay Wallet</h3><div className="text-3xl font-black text-emerald-400">{formatINR(user?.walletBalance || 0)}</div><p className="text-xs text-zinc-400">Instant 1-click checkout balance.</p></div>
        <form onSubmit={handleSaveProfile} className="card p-5 space-y-3">
          <div className="flex items-center gap-2 font-bold text-white"><User className="h-5 w-5 text-emerald-400" /> Personal Info</div>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name" className="input-field py-2 text-xs" />
          <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone" className="input-field py-2 text-xs" />
          <button type="submit" className="btn-primary w-full py-2 text-xs">Save Changes</button>
        </form>
      </div>
      <div className="card p-6 space-y-4">
        <div className="flex items-center justify-between"><h2 className="flex items-center gap-2 text-lg font-bold text-white"><MapPin className="h-5 w-5 text-emerald-400" /> Saved Addresses ({user?.addresses?.length || 0})</h2><button onClick={() => setShowAddrForm((p) => !p)} className="btn-primary py-2 text-xs"><Plus className="h-4 w-4" /> Add Address</button></div>
        {showAddrForm && (
          <form onSubmit={handleAddAddress} className="grid gap-3 rounded-xl border border-zinc-800 bg-zinc-950 p-4 sm:grid-cols-2">
            <input required placeholder="Full Name" value={addr.fullName} onChange={(e) => setAddr({ ...addr, fullName: e.target.value })} className="input-field text-xs" />
            <input required placeholder="Phone" value={addr.phone} onChange={(e) => setAddr({ ...addr, phone: e.target.value })} className="input-field text-xs" />
            <input required placeholder="Address Line 1" value={addr.line1} onChange={(e) => setAddr({ ...addr, line1: e.target.value })} className="input-field text-xs sm:col-span-2" />
            <input required placeholder="City" value={addr.city} onChange={(e) => setAddr({ ...addr, city: e.target.value })} className="input-field text-xs" />
            <input required placeholder="State" value={addr.state} onChange={(e) => setAddr({ ...addr, state: e.target.value })} className="input-field text-xs" />
            <input required maxLength={6} placeholder="Pincode" value={addr.pincode} onChange={(e) => setAddr({ ...addr, pincode: e.target.value })} className="input-field text-xs" />
            <select value={addr.label} onChange={(e) => setAddr({ ...addr, label: e.target.value })} className="input-field text-xs"><option>Home</option><option>Work</option><option>College</option></select>
            <button type="submit" className="btn-primary sm:col-span-2 py-2 text-xs">Save Address</button>
          </form>
        )}
        <div className="grid gap-3 sm:grid-cols-2">
          {(user?.addresses || []).map((a) => (
            <div key={a._id} className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4 space-y-1.5">
              <div className="flex items-center justify-between"><span className="rounded bg-zinc-800 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-400">{a.label}</span>{a.isDefault ? <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400"><CheckCircle2 className="h-3.5 w-3.5" /> Default</span> : <button onClick={async () => { const { data } = await api.put(`/auth/addresses/${a._id}/default`); setUser(data.user); }} className="text-[11px] text-zinc-400 hover:text-emerald-400">Set Default</button>}</div>
              <div className="text-sm font-bold text-white">{a.fullName}</div>
              <div className="text-xs text-zinc-400">{a.line1}, {a.city}, {a.state} - {a.pincode}</div>
              <div className="flex justify-between pt-2 text-xs text-zinc-400"><span>{a.phone}</span><button onClick={async () => { const { data } = await api.delete(`/auth/addresses/${a._id}`); setUser(data.user); }} className="text-red-400"><Trash2 className="h-4 w-4" /></button></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
