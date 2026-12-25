import Link from "next/link";
import { Stat, Bars, Table } from "@/components/admin/Ui";
import { ActionButton } from "@/components/admin/Actions";
import { Badge } from "@/components/Status";
import { readDb } from "@/lib/db";
import { stats } from "@/lib/stats";
import { money, fmtDate } from "@/lib/config";
import { getUser } from "@/lib/auth";

export default async function Dashboard() {
  if ((await getUser())?.role !== "admin") return null;
  const db = readDb();
  const s = stats(db);
  return (
    <div className="space-y-5">
      <h1 className="h-page">Admin Dashboard</h1>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Total sales" value={money(s.sales)} /><Stat label="Revenue (paid)" value={money(s.revenue)} /><Stat label="Orders" value={s.orderCount} /><Stat label="Customers" value={s.customers} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Bars title="Sales, last 14 active days" data={s.byDay} format={money} />
        <div className="card p-5"><h2 className="mb-2 font-bold">Low stock</h2>{s.low.map((p) => <p key={p.id} className="flex justify-between text-sm"><span>{p.name}</span><b className="text-red-600">{p.stock} left</b></p>)}<Link href="/admin/inventory" className="mt-2 inline-block text-sm text-brand">Manage inventory →</Link></div>
      </div>
      <h2 className="text-xl font-bold">Recent orders</h2>
      <Table head={["Order", "Customer", "Total", "Status", "Date"]} rows={db.orders.slice(0, 6).map((o) => [o.id, o.customer.name, money(o.total), <Badge value={o.status} />, fmtDate(o.createdAt)])} />
      <h2 className="text-xl font-bold">Contact messages</h2>
      <Table head={["From", "Message", "Date", ""]} rows={db.messages.slice(0, 20).map((m) => [<>{m.name}<span className="block text-xs text-muted">{m.email} {m.phone}</span></>, m.message, fmtDate(m.createdAt), <ActionButton resource="messages" method="DELETE" data={{ id: m.id }}>Delete</ActionButton>])} />
    </div>
  );
}
