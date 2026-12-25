"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";

const Store = createContext(null);
export const useStore = () => useContext(Store);

const load = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
const save = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} };

export default function Providers({ children }) {
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [coupon, setCouponState] = useState("");
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState("");
  const [bump, setBump] = useState(0);

  useEffect(() => {
    const sync = () => { setCart(load("bb_cart", [])); setWishlist(load("bb_wishlist", [])); setCouponState(load("bb_coupon", "")); setReady(true); };
    sync();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(""), 2500); return () => clearTimeout(t); }, [toast]);

  const updateCart = useCallback((fn) => setCart((old) => { const next = fn(old); save("bb_cart", next); return next; }), []);
  const add = (id, qty = 1, name = "Item") => {
    updateCart((c) => {
      const found = c.find((x) => x.id === id);
      return found ? c.map((x) => x.id === id ? { id, qty: Math.min(10, x.qty + qty) } : x) : [...c, { id, qty: Math.min(10, qty) }];
    });
    setBump((b) => b + 1);
    setToast(`${name} added to cart`);
  };
  const setQty = (id, qty) => updateCart((c) => qty <= 0 ? c.filter((x) => x.id !== id) : c.map((x) => x.id === id ? { id, qty: Math.min(10, qty) } : x));
  const clearCart = useCallback(() => { updateCart(() => []); setCouponState(""); save("bb_coupon", ""); }, [updateCart]);
  const setCoupon = (c) => { setCouponState(c); save("bb_coupon", c); };
  const toggleWish = (id) => setWishlist((w) => { const next = w.includes(id) ? w.filter((x) => x !== id) : [...w, id]; save("bb_wishlist", next); return next; });

  return (
    <Store.Provider value={{ cart, wishlist, coupon, ready, bump, add, setQty, clearCart, setCoupon, toggleWish, notify: setToast, count: cart.reduce((s, x) => s + x.qty, 0) }}>
      <MotionConfig reducedMotion="user">
        {children}
        <AnimatePresence>
          {toast && <motion.div role="status" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} className="fixed bottom-5 left-5 z-60 max-w-[70vw] rounded-full bg-navy px-5 py-3 text-sm font-medium text-white shadow-xl">{toast}</motion.div>}
        </AnimatePresence>
      </MotionConfig>
    </Store.Provider>
  );
}
