import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Zap } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

export default function Register() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true);
    try { await register(form); showToast("Account created! ₹500 VoltPay welcome bonus added."); navigate("/"); }
    catch (err) { showToast(err.response?.data?.message || "Registration failed", "error"); } finally { setLoading(false); }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <div className="card p-7 space-y-5">
        <div className="text-center"><div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500 text-zinc-950"><Zap className="h-6 w-6 fill-current" /></div><h1 className="text-2xl font-extrabold text-white">Create Account</h1><p className="mt-1 text-xs text-zinc-400">Get ₹500 VoltPay welcome cashback</p></div>
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <input required placeholder="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" />
          <input required type="email" placeholder="Email Address" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input-field" />
          <input placeholder="Phone Number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input-field" />
          <input required type="password" minLength={6} placeholder="Password (min 6 chars)" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="input-field" />
          <button disabled={loading} type="submit" className="btn-primary w-full py-3">{loading ? "Creating..." : "Create Account"}</button>
        </form>
        <p className="text-center text-xs text-zinc-400">Already have an account? <Link to="/login" className="font-semibold text-emerald-400 hover:underline">Sign In</Link></p>
      </div>
    </div>
  );
}
