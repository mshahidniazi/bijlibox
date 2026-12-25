import { ORDER_STATUSES, fmtDate } from "@/lib/config";

const TONE = { delivered: "bg-green-100 text-green-800", paid: "bg-green-100 text-green-800", cancelled: "bg-red-100 text-red-700", pending: "bg-amber-100 text-amber-800", unpaid: "bg-amber-100 text-amber-800" };
export const Badge = ({ value }) => <span className={`badge ${TONE[value] || "bg-blue-100 text-blue-800"}`}>{value}</span>;

export function Progress({ order }) {
  if (order.status === "cancelled") return <p className="rounded-xl bg-red-50 p-4 font-semibold text-red-700">This order was cancelled.</p>;
  const at = ORDER_STATUSES.indexOf(order.status);
  return (
    <ol className="grid gap-3 sm:grid-cols-5">
      {ORDER_STATUSES.map((s, i) => {
        const when = order.history.find((h) => h.status === s);
        return <li key={s} className={`border-l-4 pl-3 sm:border-l-0 sm:border-t-4 sm:pl-0 sm:pt-2 ${i <= at ? "border-brand" : "border-line"}`}><b className={`text-sm capitalize ${i <= at ? "text-navy" : "text-muted"}`}>{s}</b><span className="block text-xs text-muted">{when ? fmtDate(when.at) : ""}</span></li>;
      })}
    </ol>
  );
}
