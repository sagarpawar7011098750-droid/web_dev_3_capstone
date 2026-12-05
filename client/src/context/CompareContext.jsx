import { createContext, useContext, useState } from "react";
import { useToast } from "./ToastContext";
const CompareContext = createContext();
export const CompareProvider = ({ children }) => {
  const { showToast } = useToast();
  const [compareItems, setCompareItems] = useState([]);
  const toggleCompare = (product) => {
    setCompareItems((prev) => {
      if (prev.some((p) => p._id === product._id)) return prev.filter((p) => p._id !== product._id);
      if (prev.length >= 3) { showToast("You can compare up to 3 products at a time.", "info"); return prev; }
      showToast(`Added ${product.brand} item to compare`, "info");
      return [...prev, product];
    });
  };
  return <CompareContext.Provider value={{ compareItems, toggleCompare, removeCompare: (id) => setCompareItems((p) => p.filter((x) => x._id !== id)), clearCompare: () => setCompareItems([]), isCompared: (id) => compareItems.some((p) => p._id === id) }}>{children}</CompareContext.Provider>;
};
export const useCompare = () => useContext(CompareContext);
