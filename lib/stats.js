// Sales figures count every order that was not cancelled; revenue counts paid orders only.
export function stats(db) {
  const orders = db.orders.filter((o) => o.status !== "cancelled");
  const sum = (list) => list.reduce((s, o) => s + o.total, 0);
  const group = (entries) => Object.entries(entries.reduce((acc, [k, v]) => ({ ...acc, [k]: (acc[k] || 0) + v }), {}));
  const day = (d) => new Date(d).toLocaleDateString("en-CA", { timeZone: "Asia/Karachi" });
  const sold = orders.flatMap((o) => o.items);
  const categoryOf = (id) => db.categories.find((c) => c.slug === db.products.find((p) => p.id === id)?.category)?.name || "Removed";
  return {
    sales: sum(orders),
    revenue: sum(orders.filter((o) => o.payment.status === "paid")),
    orderCount: db.orders.length,
    units: sold.reduce((s, i) => s + i.qty, 0),
    average: orders.length ? sum(orders) / orders.length : 0,
    customers: db.users.filter((u) => u.role === "customer").length,
    low: db.products.filter((p) => p.active && p.stock <= 5),
    byDay: group(orders.map((o) => [day(o.createdAt), o.total])).sort().slice(-14),
    byProduct: group(sold.map((i) => [i.name, i.qty])).sort((a, b) => b[1] - a[1]).slice(0, 8),
    byCategory: group(sold.map((i) => [categoryOf(i.id), i.price * i.qty])).sort((a, b) => b[1] - a[1]),
    byStatus: group(db.orders.map((o) => [o.status, 1])),
  };
}
