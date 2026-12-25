import Link from "next/link";
import { Badge, Progress } from "./Status";
import { money, fmtDate } from "@/lib/config";

export default function OrderView({ o }) {
  return (
    <div className="space-y-4">
      <div className="card p-5"><p className="mb-4 flex flex-wrap items-center gap-3"><b className="text-lg text-navy">{o.id}</b><Badge value={o.status} /><span className="text-sm text-muted">{fmtDate(o.createdAt)}</span></p><Progress order={o} /></div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="card p-5 text-sm"><h2 className="mb-2 font-bold">Items</h2>
          {o.items.map((i) => <p key={i.id} className="flex justify-between gap-3"><Link href={`/products/${i.slug}`} className="text-brand">{i.name} × {i.qty}</Link><span>{money(i.price * i.qty)}</span></p>)}
          <p className="mt-3 flex justify-between border-t border-line pt-2"><span>Subtotal</span><span>{money(o.subtotal)}</span></p>
          {o.discount > 0 && <p className="flex justify-between text-ok"><span>Discount</span><span>− {money(o.discount)}</span></p>}
          <p className="flex justify-between"><span>Delivery ({o.shippingMethod})</span><span>{money(o.shipping)}</span></p>
          <p className="flex justify-between font-bold text-navy"><span>Total</span><span>{money(o.total)}</span></p></div>
        <div className="card space-y-3 p-5 text-sm"><div><h2 className="font-bold">Delivery</h2><p>{o.customer.name}<br />{o.customer.address}, {o.customer.city}<br />{o.customer.phone}</p>{o.customer.notes && <p className="text-muted">Note: {o.customer.notes}</p>}</div>
          <div><h2 className="font-bold">Payment</h2><p>{o.payment.label} <Badge value={o.payment.status} /></p>{o.payment.reference && <p className="text-muted">Reference: {o.payment.reference}</p>}</div></div>
      </div>
    </div>
  );
}
