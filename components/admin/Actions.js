"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { send } from "../api";
import { useStore } from "../Providers";

function useAction() {
  const router = useRouter();
  const { notify } = useStore();
  return async (resource, data, method = "PATCH") => {
    try { await send(`/api/admin/${resource}`, method, data); notify("Saved"); }
    catch (x) { notify(x.message); }
    router.refresh();
  };
}

export function Select({ resource, id, field, value, options }) {
  const act = useAction();
  return <select key={value} className="input w-auto py-1.5 capitalize" aria-label={field} defaultValue={value} onChange={(e) => act(resource, { id, [field]: e.target.value })}>{options.map((o) => <option key={o} value={o}>{o}</option>)}</select>;
}

export function ActionButton({ resource, data, method, children, className = "btn-outline btn-sm" }) {
  const act = useAction();
  return <button className={className} onClick={() => (method !== "DELETE" || confirm("Delete this record?")) && act(resource, data, method)}>{children}</button>;
}

export function StockInput({ id, stock }) {
  const act = useAction();
  const [v, setV] = useState(stock);
  return <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); act("inventory", { id, stock: v }); }}><input type="number" min="0" required className="input w-24 py-1.5" aria-label="Stock" value={v} onChange={(e) => setV(e.target.value)} /><button className="btn-outline btn-sm">Update</button></form>;
}
