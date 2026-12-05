import { createContext, useContext, useState, useCallback } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
const ToastContext = createContext();
export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const showToast = useCallback((message, type = "success") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3200);
  }, []);
  const dismiss = (id) => setToasts((prev) => prev.filter((t) => t.id !== id));
  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="no-print fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm">
        {toasts.map((t) => (
          <div key={t.id} className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-sm shadow-2xl backdrop-blur-md ${t.type === "error" ? "border-red-500/40 bg-zinc-900/95 text-red-200" : t.type === "info" ? "border-blue-500/40 bg-zinc-900/95 text-blue-200" : "border-emerald-500/40 bg-zinc-900/95 text-emerald-200"}`}>
            {t.type === "error" ? <AlertCircle className="h-4 w-4 shrink-0 text-red-400" /> : t.type === "info" ? <Info className="h-4 w-4 shrink-0 text-blue-400" /> : <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />}
            <span className="flex-1">{t.message}</span>
            <button onClick={() => dismiss(t.id)} className="text-zinc-500 hover:text-zinc-200"><X className="h-4 w-4" /></button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};
export const useToast = () => useContext(ToastContext);
