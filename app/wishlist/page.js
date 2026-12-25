"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import Grid from "@/components/Grid";
import { useStore } from "@/components/Providers";

export default function Wishlist() {
  const { wishlist, ready } = useStore();
  const [items, setItems] = useState(null);
  useEffect(() => {
    if (!ready) return;
    if (!wishlist.length) return setItems([]);
    fetch(`/api/products?ids=${wishlist.join(",")}`).then((r) => r.json()).then((d) => setItems(d.products));
  }, [ready, wishlist]);
  return (
    <div className="wrap py-8"><h1 className="h-page mb-6">My Wishlist</h1>
      {items === null ? <div className="skeleton h-64" /> : items.length ? <Grid products={items} /> :
        <div className="card p-10 text-center"><p className="text-muted">Your wishlist is empty. Tap the heart on any product.</p><Link href="/shop" className="btn-primary mt-4">Start shopping</Link></div>}
    </div>
  );
}
