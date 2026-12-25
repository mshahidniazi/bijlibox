import Link from "next/link";
import { notFound } from "next/navigation";
import OrderView from "@/components/OrderView";
import { readDb } from "@/lib/db";
export const metadata = { title: "Order Confirmed", robots: { index: false } };
export default async function Confirmation({ params, searchParams }) {
  const { id } = await params;
  const { key } = await searchParams;
  const o = readDb().orders.find((x) => x.id === id && x.key === key);
  if (!o) notFound();
  return (
    <div className="wrap max-w-4xl! py-10">
      <div className="mb-6 text-center"><p className="mx-auto grid size-16 place-items-center rounded-full bg-ok text-3xl text-white">✓</p>
        <h1 className="h-page mt-3">Order placed successfully!</h1><p className="text-muted">Save your order number: <b className="text-navy">{o.id}</b></p>
        <div className="mt-4 flex justify-center gap-3"><Link href="/track" className="btn-primary">Track order</Link><Link href="/shop" className="btn-outline">Continue shopping</Link></div></div>
      <OrderView o={o} />
    </div>
  );
}
