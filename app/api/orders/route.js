import crypto from "node:crypto";
import { api, body, str, need, fail, isEmail, isPhone, rateLimit, clientIp } from "@/lib/http";
import { mutate, nextId } from "@/lib/db";
import { getUser, requireUser } from "@/lib/auth";
import { quote } from "@/lib/shop";
import { PAYMENT_METHODS } from "@/lib/config";

export const POST = api(async (req) => {
  rateLimit(`order:${clientIp(req)}`, 10);
  const d = await body(req);
  const c = d.customer || {};
  need(c, { name: "Full name", email: "Email", phone: "Phone number", address: "Delivery address", city: "City" });
  if (!isEmail(str(c.email))) fail("Enter a valid email address");
  if (!isPhone(str(c.phone))) fail("Enter a valid phone number");
  const method = PAYMENT_METHODS.find((m) => m.id === d.payment) || fail("Choose a payment method");
  const manual = ["jazzcash", "easypaisa", "bank"].includes(method.id);
  if (manual && str(d.reference).length < 6) fail("Enter the transaction ID (at least 6 characters)");
  const user = await getUser();

  return mutate((db) => {
    const q = quote(db, d.items, d.coupon, d.shipping);
    if (q.problems.length) fail(q.problems.join(" "), 409);
    if (!q.lines.length) fail("Your cart is empty");
    for (const l of q.lines) db.products.find((p) => p.id === l.id).stock -= l.qty;
    db.counters.order++;
    const now = new Date().toISOString();
    const order = {
      id: `BB-${db.counters.order}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`,
      key: crypto.randomBytes(16).toString("hex"),
      userId: user?.id || null,
      customer: { name: str(c.name, 80), email: str(c.email).toLowerCase(), phone: str(c.phone, 20), address: str(c.address, 250), city: str(c.city, 60), notes: str(c.notes, 300) },
      items: q.lines.map((l) => ({ id: l.id, slug: l.slug, name: l.name, price: l.price, qty: l.qty })),
      subtotal: q.subtotal, discount: q.discount, coupon: q.coupon, shipping: q.shipping, total: q.total,
      shippingMethod: d.shipping === "express" ? "express" : "standard",
      payment: { method: method.id, label: method.label, reference: manual ? str(d.reference, 40) : method.id === "card" ? "DEMO-" + Date.now() : "",
        status: method.id === "card" ? "paid" : manual ? "awaiting verification" : "unpaid" },
      status: "pending", history: [{ status: "pending", at: now }], createdAt: now,
    };
    db.orders.unshift(order);
    return { id: order.id, key: order.key };
  });
});

// Customers may cancel their own order while it is still pending.
export const DELETE = api(async (req) => {
  const user = await requireUser();
  const { id } = await body(req);
  mutate((db) => {
    const o = db.orders.find((x) => x.id === id && x.userId === user.id) || fail("Order not found", 404);
    if (o.status !== "pending") fail("Only pending orders can be cancelled");
    o.status = "cancelled";
    o.history.push({ status: "cancelled", at: new Date().toISOString() });
    for (const it of o.items) { const p = db.products.find((x) => x.id === it.id); if (p) p.stock += it.qty; }
  });
  return { ok: true };
});
