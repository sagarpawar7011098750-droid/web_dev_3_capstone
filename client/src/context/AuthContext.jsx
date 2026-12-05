import { createContext, useContext, useState, useEffect, useCallback } from "react";
import api from "../services/api";
const AuthContext = createContext();
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pincode, setPincode] = useState(() => localStorage.getItem("voltkart_pincode") || "110001");
  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem("voltkart_token");
    if (!token) { setUser(null); setLoading(false); return; }
    try {
      const { data } = await api.get("/auth/me");
      setUser(data.user);
      if (data.user?.defaultPincode) { setPincode(data.user.defaultPincode); localStorage.setItem("voltkart_pincode", data.user.defaultPincode); }
    } catch { localStorage.removeItem("voltkart_token"); setUser(null); } finally { setLoading(false); }
  }, []);
  useEffect(() => { refreshUser(); }, [refreshUser]);
  const login = async (email, password) => {
    const { data } = await api.post("/auth/login", { email, password });
    localStorage.setItem("voltkart_token", data.token); setUser(data.user);
    if (data.user?.defaultPincode) { setPincode(data.user.defaultPincode); localStorage.setItem("voltkart_pincode", data.user.defaultPincode); }
    return data.user;
  };
  const register = async (payload) => {
    const { data } = await api.post("/auth/register", payload);
    localStorage.setItem("voltkart_token", data.token); setUser(data.user);
    return data.user;
  };
  const logout = () => { localStorage.removeItem("voltkart_token"); setUser(null); };
  const updatePincode = async (pin) => {
    setPincode(pin); localStorage.setItem("voltkart_pincode", pin);
    if (user) { try { const { data } = await api.put("/auth/profile", { defaultPincode: pin }); setUser(data.user); } catch {} }
  };
  return <AuthContext.Provider value={{ user, setUser, loading, login, register, logout, refreshUser, pincode, updatePincode }}>{children}</AuthContext.Provider>;
};
export const useAuth = () => useContext(AuthContext);
