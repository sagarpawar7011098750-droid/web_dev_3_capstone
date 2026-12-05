import { createContext, useContext, useState, useEffect, useCallback } from "react";
import api from "../services/api";
import { useAuth } from "./AuthContext";
import { useToast } from "./ToastContext";
const WishlistContext = createContext();
export const WishlistProvider = ({ children }) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [wishlist, setWishlist] = useState([]);
  const fetchWishlist = useCallback(async () => {
    if (!user) { setWishlist([]); return; }
    try { const { data } = await api.get("/wishlist"); setWishlist(data.products || []); } catch {}
  }, [user]);
  useEffect(() => { fetchWishlist(); }, [fetchWishlist]);
  const toggleWishlist = async (productId) => {
    if (!user) { showToast("Log in to save items to your wishlist.", "info"); return; }
    try { const { data } = await api.post(`/wishlist/toggle/${productId}`); setWishlist(data.products || []); showToast(data.added ? "Saved to wishlist" : "Removed from wishlist", "info"); }
    catch { showToast("Failed to update wishlist", "error"); }
  };
  const isWishlisted = (productId) => wishlist.some((p) => p._id === productId);
  return <WishlistContext.Provider value={{ wishlist, toggleWishlist, isWishlisted, fetchWishlist }}>{children}</WishlistContext.Provider>;
};
export const useWishlist = () => useContext(WishlistContext);
