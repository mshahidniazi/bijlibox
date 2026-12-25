"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Summary from "@/components/Summary";
import useQuote from "@/components/useQuote";
import { useStore } from "@/components/Providers";
import { send } from "@/components/api";
import { PAYMENT_METHODS } from "@/lib/config";

export default function Payment() {
  const router = useRouter();
  const { cart, coupon, clearCart } = useStore();
  const [checkout, setCheckout] = useState(undefined);
  const [method, setMethod] = useState("cod");
  const [reference, setReference] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { q } = useQuote(checkout?.shipping);
  useEffect(() => { try { setCheckout(JSON.parse(sessionStorage.getItem("bb_checkout"))); } catch { setCheckout(null); } }, []);

  if (checkout === null) return <div className="wrap py-20 text-center"><p>Please enter your delivery details first.</p><Link href="/checkout" className="btn-primary mt-4">Go to checkout</Link></div>;
  if (!checkout || !q) return <div className="wrap py-10"><div className="skeleton h-64" /></div>;

  async function place(e) {
    e.preventDefault(); setBusy(true); setError("");
    try {
      const order = await send("/api/orders", "POST", { ...checkout, items: cart, coupon: q.coupon, payment: method, reference });
      sessionStorage.removeItem("bb_checkout");
      router.push(`/order-confirmation/${order.id}?key=${order.key}`);
      clearCart();
    } catch (x) { setError(x.message); setBusy(false); }
  }
  const manual = ["jazzcash", "easypaisa", "bank"].includes(method);
  return (
    <div className="wrap py-8"><h1 className="h-page mb-6">Payment</h1>
      <form onSubmit={place} className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <fieldset className="card space-y-3 p-5"><legend className="sr-only">Payment method</legend>
          {PAYMENT_METHODS.map((m) => <label key={m.id} className={`flex cursor-pointer gap-3 rounded-xl border p-4 ${method === m.id ? "border-brand bg-brand/5" : "border-line"}`}><input type="radio" name="m" checked={method === m.id} onChange={() => setMethod(m.id)} /><span><b className="text-navy">{m.label}</b><span className="block text-sm text-muted">{m.note}</span></span></label>)}
          {manual && <label className="block"><span className="label">Transaction ID</span><input className="input" required minLength={6} value={reference} onChange={(e) => setReference(e.target.value)} /></label>}
        </fieldset>
        <aside className="card h-fit p-5"><h2 className="mb-3 font-bold">Order summary</h2><Summary q={q} items />
          {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
          <button className="btn-primary mt-4 w-full" disabled={busy || !cart.length}>{busy ? "Placing order..." : "Place order"}</button>
          <Link href="/checkout" className="mt-3 block text-center text-sm text-muted">← Edit details</Link></aside>
      </form>
    </div>
  );
}
