"use client";
import { useRouter } from "next/navigation";
import { send } from "./api";
import { useStore } from "./Providers";
export default function CancelOrder({ id }) {
  const router = useRouter();
  const { notify } = useStore();
  return <button className="btn-outline mt-4 text-red-600" onClick={async () => {
    if (!confirm("Cancel this order?")) return;
    try { await send("/api/orders", "DELETE", { id }); notify("Order cancelled"); router.refresh(); } catch (x) { notify(x.message); }
  }}>Cancel order</button>;
}
