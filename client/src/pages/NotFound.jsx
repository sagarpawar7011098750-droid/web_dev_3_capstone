import { Link } from "react-router-dom";
export default function NotFound() {
  return <div className="mx-auto max-w-xl px-4 py-24 text-center"><div className="text-6xl font-black text-emerald-400">404</div><h1 className="mt-2 text-2xl font-bold text-white">Page Not Found</h1><Link to="/" className="btn-primary mt-6">Back to Home</Link></div>;
}
