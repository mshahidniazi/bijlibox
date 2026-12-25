"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Field } from "./AuthForms";
import Summary from "./Summary";
import useQuote from "./useQuote";
import { money, SITE } from "@/lib/config";

export default function CheckoutForm({ user }) {
  const router = useRouter();
  const [shipping, setShipping] = useState("standard");
  const [picked, setPicked] = useState(user?.addresses[0] || null);
  const { q, error } = useQuote(shipping);
  if (error) return <p className="text-red-600">{error}</p>;
  if (!q) return <div className="skeleton h-64" />;
  if (!q.lines.length) return <p className="card p-8 text-center">Your cart is empty. <Link href="/shop" className="text-brand">Browse products</Link></p>;
  return (
    <form className="grid gap-6 lg:grid-cols-[1fr_22rem]" onSubmit={(e) => {
      e.preventDefault();
      try { sessionStorage.setItem("bb_checkout", JSON.stringify({ customer: Object.fromEntries(new FormData(e.currentTarget)), shipping })); } catch {}
      router.push("/payment");
    }}>
      <div className="card grid h-fit gap-3 p-5 sm:grid-cols-2">
        {user?.addresses.length > 0 && <label className="sm:col-span-2"><span className="label">Saved address</span><select className="input" onChange={(e) => setPicked(user.addresses.find((a) => a.id === e.target.value))}>{user.addresses.map((a) => <option key={a.id} value={a.id}>{a.label}: {a.address}, {a.city}</option>)}</select></label>}
        <Field label="Full name" name="name" defaultValue={user?.name} />
        <Field label="Email" name="email" type="email" defaultValue={user?.email} />
        <Field label="Phone number" name="phone" type="tel" pattern="\+?[\d\s\-]{10,16}" title="For example 03001234567" defaultValue={user?.phone} />
        <Field key={"c" + picked?.id} label="City" name="city" defaultValue={picked?.city} />
        <div className="sm:col-span-2"><Field key={"a" + picked?.id} label="Delivery address" name="address" defaultValue={picked?.address} /></div>
        <div className="sm:col-span-2"><Field label="Order notes (optional)" name="notes" required={false} /></div>
        <fieldset className="grid gap-2 sm:col-span-2"><legend className="label">Delivery method</legend>
          {[["standard", `Standard (2–6 days): ${money(SITE.shippingStandard)}, free over ${money(SITE.freeShippingFrom)}`], ["express", `Express (1–2 days): ${money(SITE.shippingExpress)}`]].map(([v, l]) => <label key={v} className="flex gap-2 rounded-xl border border-line p-3 text-sm"><input type="radio" name="shipping" checked={shipping === v} onChange={() => setShipping(v)} />{l}</label>)}
        </fieldset>
      </div>
      <aside className="card h-fit p-5"><h2 className="mb-3 font-bold">Order summary</h2><Summary q={q} items />{q.problems.length > 0 ? <p className="mt-3 text-sm text-red-600">{q.problems.join(" ")} <Link href="/cart" className="underline">Update cart</Link></p> : <button className="btn-primary mt-4 w-full">Continue to payment →</button>}</aside>
    </form>
  );
}
