"use client";
import { useEffect, useState } from "react";
import { useStore } from "./Providers";
import { send } from "./api";

export default function useQuote(shipping = "standard") {
  const { cart, coupon, ready } = useStore();
  const [q, setQ] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!ready) return;
    let live = true;
    send("/api/quote", "POST", { items: cart, coupon, shipping }).then((d) => live && (setQ(d), setError(""))).catch((e) => live && setError(e.message));
    return () => { live = false; };
  }, [cart, coupon, shipping, ready]);
  return { q, error };
}
