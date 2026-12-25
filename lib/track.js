import { readDb } from "./db.js";

const digits = (v) => String(v || "").replace(/\D/g, "").slice(-10);

// Order status is only revealed when the order number AND the phone/email used at checkout match.
export function findOrder(orderId, contact) {
  const c = String(contact || "").trim().toLowerCase();
  const o = readDb().orders.find((x) => x.id === String(orderId || "").trim().toUpperCase());
  if (!o || !c) return null;
  const match = c.includes("@") ? o.customer.email === c : digits(c).length === 10 && digits(c) === digits(o.customer.phone);
  return match ? { id: o.id, status: o.status, history: o.history, total: o.total, createdAt: o.createdAt, city: o.customer.city, payment: o.payment.status, items: o.items.map(({ name, qty }) => ({ name, qty })) } : null;
}
