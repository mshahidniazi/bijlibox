"use client";
import { useState } from "react";
import { Field } from "@/components/AuthForms";
import { Badge, Progress } from "@/components/Status";
import { send } from "@/components/api";
import { money } from "@/lib/config";

export default function Track() {
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  return (
    <div className="wrap max-w-3xl! py-8"><h1 className="h-page mb-6">Track Your Order</h1>
      <form className="card grid gap-3 p-5 sm:grid-cols-[1fr_1fr_auto] sm:items-end" onSubmit={async (e) => {
        e.preventDefault(); setError(""); setOrder(null);
        try { setOrder((await send("/api/track", "POST", Object.fromEntries(new FormData(e.currentTarget)))).order); } catch (x) { setError(x.message); }
      }}>
        <Field label="Order number" name="orderId" placeholder="BB-1001-A1B2" /><Field label="Phone or email used at checkout" name="contact" />
        <button className="btn-primary">Track</button>
      </form>
      {error && <p role="alert" className="mt-4 text-red-600">{error}</p>}
      {order && <div className="card mt-5 p-5"><p className="mb-4 flex flex-wrap items-center gap-3"><b>{order.id}</b><Badge value={order.status} /><span>{money(order.total)}</span></p><Progress order={order} />
        <p className="mt-4 text-sm text-muted">{order.items.map((i) => `${i.name} × ${i.qty}`).join(", ")} · to {order.city}</p></div>}
    </div>
  );
}
