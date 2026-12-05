import { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";
import api from "../services/api";
import { useAuth } from "./AuthContext";
import { useToast } from "./ToastContext";
const CartContext = createContext();
export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [cart, setCart] = useState({ items: [], savedForLater: [] });
  const [cartLoading, setCartLoading] = useState(false);
  const fetchCart = useCallback(async () => {
    if (!user) { setCart({ items: [], savedForLater: [] }); return; }
    try { setCartLoading(true); const { data } = await api.get("/cart"); setCart(data.cart || { items: [], savedForLater: [] }); } catch {} finally { setCartLoading(false); }
  }, [user]);
  useEffect(() => { fetchCart(); }, [fetchCart]);
  const addToCart = async (productId, quantity = 1, variantLabel = "") => {
    if (!user) { showToast("Please log in to add items to your cart.", "info"); return false; }
    try { const { data } = await api.post("/cart/add", { productId, quantity, variantLabel }); setCart(data.cart); showToast("Added to cart!"); return true; }
    catch (err) { showToast(err.response?.data?.message || "Failed to add to cart", "error"); return false; }
  };
  const updateQty = async (itemId, quantity) => { try { const { data } = await api.put("/cart/update", { itemId, quantity }); setCart(data.cart); } catch (err) { showToast(err.response?.data?.message || "Failed to update quantity", "error"); } };
  const removeItem = async (itemId) => { try { const { data } = await api.delete(`/cart/item/${itemId}`); setCart(data.cart); showToast("Removed from cart", "info"); } catch { showToast("Failed to remove item", "error"); } };
  const saveForLater = async (itemId) => { try { const { data } = await api.post(`/cart/save-for-later/${itemId}`); setCart(data.cart); showToast("Saved for later", "info"); } catch { showToast("Could not save item", "error"); } };
  const moveToCart = async (savedId) => { try { const { data } = await api.post(`/cart/move-to-cart/${savedId}`); setCart(data.cart); showToast("Moved back to cart"); } catch { showToast("Could not move item", "error"); } };
  const removeSaved = async (savedId) => { try { const { data } = await api.delete(`/cart/saved/${savedId}`); setCart(data.cart); } catch { showToast("Could not remove saved item", "error"); } };
  const clearCart = async () => { try { const { data } = await api.delete("/cart/clear"); setCart(data.cart); } catch {} };
  const summary = useMemo(() => {
    let itemCount = 0, subtotal = 0, mrpTotal = 0;
    (cart.items || []).forEach((i) => {
      if (!i.product) return;
      itemCount += i.quantity;
      subtotal += (i.product.price + (i.priceDelta || 0)) * i.quantity;
      mrpTotal += (i.product.mrp + (i.priceDelta || 0)) * i.quantity;
    });
    return { itemCount, subtotal, mrpTotal, productDiscount: Math.max(0, mrpTotal - subtotal) };
  }, [cart]);
  return <CartContext.Provider value={{ cart, cartLoading, fetchCart, addToCart, updateQty, removeItem, saveForLater, moveToCart, removeSaved, clearCart, ...summary }}>{children}</CartContext.Provider>;
};
export const useCart = () => useContext(CartContext);
