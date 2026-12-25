"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "./Providers";
import { WishButton } from "./ProductCard";
import { send } from "./api";

export default function ProductActions({ p }) {
  const [qty, setQty] = useState(1);
  const { add } = useStore();
  const router = useRouter();
  const max = Math.min(p.stock, 10);
  return (
    <div className="mt-6 flex flex-wrap items-center gap-3">
      <div className="flex items-center rounded-full border border-line bg-white">
        <button className="px-4 py-2" onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Decrease quantity">−</button>
        <span className="w-8 text-center font-semibold" aria-live="polite">{qty}</span>
        <button className="px-4 py-2" onClick={() => setQty(Math.min(max, qty + 1))} aria-label="Increase quantity">+</button>
      </div>
      <button className="btn-primary" disabled={max < 1} onClick={() => add(p.id, qty, p.name)}>Add to Cart</button>
      <button className="btn bg-navy text-white" disabled={max < 1} onClick={() => { add(p.id, qty, p.name); router.push("/checkout"); }}>Buy Now</button>
      <WishButton id={p.id} />
    </div>
  );
}

export function ReviewForm({ productId, signedIn }) {
  const [msg, setMsg] = useState("");
  if (!signedIn) return <p className="text-sm text-muted"><a href="/login" className="font-semibold text-brand">Sign in</a> to write a review.</p>;
  return (
    <form className="grid max-w-lg gap-3" onSubmit={async (e) => {
      e.preventDefault();
      const form = e.currentTarget;
      try { const r = await send("/api/reviews", "POST", { productId, ...Object.fromEntries(new FormData(form)) }); setMsg(r.message); form.reset(); }
      catch (x) { setMsg(x.message); }
    }}>
      <label><span className="label">Rating</span><select name="rating" className="input">{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{"★".repeat(n)}</option>)}</select></label>
      <label><span className="label">Comment</span><textarea name="comment" required minLength={3} maxLength={500} className="input" rows={3} /></label>
      <button className="btn-primary w-fit">Submit review</button>
      {msg && <p role="status" className="text-sm text-brand">{msg}</p>}
    </form>
  );
}
