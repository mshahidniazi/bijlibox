"use client";
import Link from "next/link";
import { useState } from "react";
import Art from "@/components/Art";
import Summary from "@/components/Summary";
import useQuote from "@/components/useQuote";
import { useStore } from "@/components/Providers";
import { money } from "@/lib/config";

export default function Cart() {
  const { cart, coupon, setCoupon, setQty, ready } = useStore();
  const { q, error } = useQuote();
  const [code, setCode] = useState("");
  if (error) return <p className="wrap py-10 text-red-600">{error}</p>;
  if (!ready || !q) return <div className="wrap py-10"><div className="skeleton h-64" /></div>;
  if (!cart.length) return <div className="wrap py-20 text-center"><h1 className="h-page">Your cart is empty</h1><Link href="/shop" className="btn-primary mt-6">Browse products</Link></div>;
  return (
    <div className="wrap py-8"><h1 className="h-page mb-6">Shopping Cart</h1>
      {q.problems.map((p) => <p key={p} className="mb-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">{p}</p>)}
      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <ul className="space-y-3">
          {q.lines.map((l) => (
            <li key={l.id} className="card flex flex-wrap items-center gap-4 p-3">
              <Art icon={l.icon} color={l.color} image={l.image} alt={l.name} className="size-20 rounded-xl bg-slate-50" />
              <div className="min-w-32 flex-1"><Link href={`/products/${l.slug}`} className="font-semibold text-navy">{l.name}</Link><p className="text-sm text-muted">{money(l.price)}</p></div>
              <div className="flex items-center rounded-full border border-line"><button className="px-3 py-1" onClick={() => setQty(l.id, l.qty - 1)} aria-label="Decrease">−</button><span className="w-6 text-center text-sm">{l.qty}</span><button className="px-3 py-1" disabled={l.qty >= Math.min(l.stock, 10)} onClick={() => setQty(l.id, l.qty + 1)} aria-label="Increase">+</button></div>
              <b className="w-24 text-right text-navy">{money(l.total)}</b>
              <button className="text-sm text-red-600" onClick={() => setQty(l.id, 0)}>Remove</button>
            </li>
          ))}
          {cart.filter((c) => !q.lines.some((l) => l.id === c.id)).map((c) => <li key={c.id} className="card flex justify-between p-3 text-sm"><span>Unavailable item</span><button className="text-red-600" onClick={() => setQty(c.id, 0)}>Remove</button></li>)}
        </ul>
        <aside className="card h-fit p-5">
          <form className="mb-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); setCoupon(code.trim().toUpperCase()); }}>
            <input className="input" placeholder="Coupon code" aria-label="Coupon code" value={code} onChange={(e) => setCode(e.target.value)} />
            <button className="btn-outline">Apply</button>
          </form>
          {coupon && <p className={`mb-3 text-xs ${q.couponError ? "text-red-600" : "text-ok"}`}>{q.couponError || `${q.coupon} applied.`} <button className="underline" onClick={() => setCoupon("")}>Remove</button></p>}
          <Summary q={q} />
          {q.lines.length > 0 && <Link href="/checkout" className="btn-primary mt-4 w-full">Checkout →</Link>}
        </aside>
      </div>
    </div>
  );
}
