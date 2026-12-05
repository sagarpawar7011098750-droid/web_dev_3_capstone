import { Link } from "react-router-dom";
import { Scale, X, ArrowRight } from "lucide-react";
import { useCompare } from "../context/CompareContext";
import { handleImgError } from "../utils/formatters";
export default function CompareBar() {
  const { compareItems, removeCompare, clearCompare } = useCompare();
  if (compareItems.length === 0) return null;
  return (
    <div className="no-print fixed bottom-4 left-1/2 z-40 w-[95%] max-w-3xl -translate-x-1/2 rounded-2xl border border-emerald-500/40 bg-zinc-950/95 p-3 shadow-2xl backdrop-blur-lg">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2"><Scale className="h-5 w-5 text-emerald-400" /><span className="text-sm font-bold text-white">Compare ({compareItems.length}/3)</span></div>
        <div className="flex flex-1 items-center gap-2 overflow-x-auto">
          {compareItems.map((p) => (
            <div key={p._id} className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-2 py-1">
              <img src={p.images?.[0]} alt={p.title} onError={handleImgError} className="h-7 w-7 rounded object-cover" />
              <span className="max-w-[110px] truncate text-xs text-zinc-200">{p.title}</span>
              <button onClick={() => removeCompare(p._id)} className="text-zinc-500 hover:text-red-400"><X className="h-3.5 w-3.5" /></button>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button onClick={clearCompare} className="text-xs text-zinc-400 hover:text-white">Clear</button>
          <Link to="/compare" className="btn-primary py-1.5 text-xs">Compare Now <ArrowRight className="h-3.5 w-3.5" /></Link>
        </div>
      </div>
    </div>
  );
}
