import { money } from "@/lib/config";
export default function Summary({ q, items = false }) {
  return (
    <dl className="space-y-2 text-sm">
      {items && q.lines.map((l) => <div key={l.id} className="flex justify-between gap-3"><dt>{l.name} × {l.qty}</dt><dd className="whitespace-nowrap">{money(l.total)}</dd></div>)}
      <div className="flex justify-between border-t border-line pt-2"><dt>Subtotal</dt><dd>{money(q.subtotal)}</dd></div>
      {q.discount > 0 && <div className="flex justify-between text-ok"><dt>Discount ({q.coupon})</dt><dd>− {money(q.discount)}</dd></div>}
      <div className="flex justify-between"><dt>Delivery</dt><dd>{q.shipping ? money(q.shipping) : "Free"}</dd></div>
      <div className="flex justify-between border-t border-line pt-2 text-base font-bold text-navy"><dt>Total</dt><dd>{money(q.total)}</dd></div>
    </dl>
  );
}
