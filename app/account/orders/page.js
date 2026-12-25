import Link from "next/link";
import { Badge } from "@/components/Status";
import { getUser } from "@/lib/auth";
import { readDb } from "@/lib/db";
import { money, fmtDate } from "@/lib/config";
export const metadata = { title: "My Orders" };
export default async function Orders() {
  const user = await getUser();
  if (!user) return null;
  const orders = readDb().orders.filter((o) => o.userId === user.id);
  return (
    <><h1 className="h-page mb-6">My Orders</h1>
      {!orders.length ? <p className="card p-8 text-center text-muted">No orders yet. <Link href="/shop" className="text-brand">Start shopping</Link></p> :
        <div className="card overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-slate-50 text-muted"><tr>{["Order", "Date", "Amount", "Status", ""].map((h) => <th key={h} className="p-3">{h}</th>)}</tr></thead>
          <tbody>{orders.map((o) => <tr key={o.id} className="border-t border-line"><td className="p-3 font-semibold">{o.id}</td><td className="p-3">{fmtDate(o.createdAt)}</td><td className="p-3">{money(o.total)}</td><td className="p-3"><Badge value={o.status} /></td><td className="p-3"><Link href={`/account/orders/${o.id}`} className="text-brand">Details</Link></td></tr>)}</tbody></table></div>}
    </>
  );
}
