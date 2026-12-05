import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Zap } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

export default function Login() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const redirect = useLocation().state?.from || "/";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true);
    try { const user = await login(email, password); showToast(`Welcome back, ${user.name}!`); navigate(redirect, { replace: true }); }
    catch (err) { showToast(err.response?.data?.message || "Invalid credentials", "error"); } finally { setLoading(false); }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <div className="card p-7 space-y-5">
        <div className="text-center"><div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500 text-zinc-950"><Zap className="h-6 w-6 fill-current" /></div><h1 className="text-2xl font-extrabold text-white">Sign in to VoltKart</h1></div>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={() => { setEmail("sagar@voltkart.in"); setPassword("User@123"); }} className="btn-secondary py-2 text-xs">Demo Customer</button>
          <button type="button" onClick={() => { setEmail("admin@voltkart.in"); setPassword("Admin@123"); }} className="btn-secondary py-2 text-xs border-amber-500/40 text-amber-400">Demo Admin</button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" className="input-field" />
          <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="input-field" />
          <button disabled={loading} type="submit" className="btn-primary w-full py-3">{loading ? "Signing in..." : "Sign In"}</button>
        </form>
        <p className="text-center text-xs text-zinc-400">New to VoltKart? <Link to="/register" className="font-semibold text-emerald-400 hover:underline">Create an account</Link></p>
      </div>
    </div>
  );
}
