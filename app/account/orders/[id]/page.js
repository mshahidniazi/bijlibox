import { notFound } from "next/navigation";
import OrderView from "@/components/OrderView";
import CancelOrder from "@/components/CancelOrder";
import { getUser } from "@/lib/auth";
import { readDb } from "@/lib/db";
export const metadata = { title: "Order Details" };
export default async function Order({ params }) {
  const user = await getUser();
  if (!user) return null;
  const { id } = await params;
  const o = readDb().orders.find((x) => x.id === id && x.userId === user.id);
  if (!o) notFound();
  return <><h1 className="h-page mb-6">Order Details</h1><OrderView o={o} />{o.status === "pending" && <CancelOrder id={o.id} />}</>;
}
