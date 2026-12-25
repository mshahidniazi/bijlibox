import { api, body, str, need, fail } from "@/lib/http";
import { mutate, nextId } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/seed";
import { ORDER_STATUSES, PAYMENT_STATUSES } from "@/lib/config";

const num = (v, label, min = 0) => { const n = Number(v); if (v === "" || !Number.isFinite(n) || n < min) fail(`${label} must be a number of at least ${min}`); return Math.round(n); };
const link = (v) => { const s = str(v, 300); if (s && !/^(\/(?!\/)|https:\/\/)/.test(s)) fail("Links must start with / or https://"); return s; };
const find = (list, id, key = "id") => list.find((x) => x[key] === id) || fail("Record not found", 404);

const cleaners = {
  products(d, db) {
    need(d, { name: "Name", category: "Category", brand: "Brand", description: "Description" });
    find(db.categories, d.category, "slug");
    return {
      name: str(d.name, 100), category: d.category, brand: str(d.brand, 50), price: num(d.price, "Price", 1), oldPrice: num(d.oldPrice || 0, "Old price"),
      stock: num(d.stock, "Stock"), color: /^#[0-9a-f]{6}$/i.test(d.color) ? d.color : "#1d2939", image: link(d.image), battery: str(d.battery, 40) || "Not applicable",
      warranty: str(d.warranty, 40) || "12 months", features: (Array.isArray(d.features) ? d.features : str(d.features, 600).split(",")).map((x) => str(x, 80)).filter(Boolean),
      tags: str(d.tags, 200).toLowerCase(), flags: (Array.isArray(d.flags) ? d.flags : str(d.flags).split(/[\s,]+/)).filter((f) => ["featured", "trending", "new", "bestseller"].includes(f)),
      description: str(d.description, 1000), active: d.active !== false && d.active !== "false",
    };
  },
  categories: (d) => { need(d, { name: "Name" }); return { name: str(d.name, 60), icon: str(d.icon, 20) || "accessory", description: str(d.description, 200) }; },
  coupons(d) {
    const code = str(d.code, 20).toUpperCase().replace(/[^A-Z0-9]/g, "") || fail("Code is required");
    const type = d.type === "flat" ? "flat" : "percent";
    const value = num(d.value, "Value", 1);
    if (type === "percent" && value > 90) fail("Percent discount cannot exceed 90");
    return { code, type, value, minSubtotal: num(d.minSubtotal || 0, "Minimum subtotal"), active: d.active !== false && d.active !== "false" };
  },
  banners: (d) => { need(d, { title: "Title" }); return { title: str(d.title, 80), highlight: str(d.highlight, 80), text: str(d.text, 200), cta: str(d.cta, 40) || "Shop now", href: link(d.href) || "/shop", active: d.active !== false && d.active !== "false" }; },
  faqs: (d) => { need(d, { question: "Question", keywords: "Keywords", answer: "Answer" }); return { question: str(d.question, 150), keywords: str(d.keywords, 300).toLowerCase(), answer: str(d.answer, 800) }; },
};

export const POST = api(async (req, { resource }) => {
  await requireAdmin();
  const d = await body(req);
  const clean = cleaners[resource] || fail("Unknown resource", 404);
  return mutate((db) => {
    const data = clean(d, db);
    if (resource === "products") {
      const slug = slugify(data.name) || fail("Name needs letters or numbers");
      if (db.products.some((p) => p.slug === slug)) fail("A product with this name already exists");
      db.products.unshift({ id: nextId(db, "product"), slug, ...data, createdAt: new Date().toISOString() });
    } else if (resource === "categories") {
      const slug = slugify(data.name) || fail("Name needs letters or numbers");
      if (db.categories.some((c) => c.slug === slug)) fail("That category already exists");
      db.categories.push({ slug, ...data });
    } else {
      if (resource === "coupons" && db.coupons.some((c) => c.code === data.code)) fail("That code already exists");
      db[resource].push({ id: nextId(db, resource.slice(0, -1)), ...data });
    }
    return { ok: true };
  });
});

export const PATCH = api(async (req, { resource }) => {
  const admin = await requireAdmin();
  const d = await body(req);
  return mutate((db) => {
    if (resource === "orders") {
      const o = find(db.orders, d.id);
      if (d.status && d.status !== o.status) {
        if (![...ORDER_STATUSES, "cancelled"].includes(d.status)) fail("Invalid status");
        if (o.status === "cancelled") fail("A cancelled order cannot be reopened");
        if (d.status === "cancelled") {
          if (o.status === "delivered") fail("A delivered order cannot be cancelled");
          for (const it of o.items) { const p = db.products.find((x) => x.id === it.id); if (p) p.stock += it.qty; }
        }
        o.status = d.status;
        o.history.push({ status: d.status, at: new Date().toISOString() });
        if (d.status === "delivered" && o.payment.method === "cod") o.payment.status = "paid";
      }
      if (d.paymentStatus) { if (!PAYMENT_STATUSES.includes(d.paymentStatus)) fail("Invalid payment status"); o.payment.status = d.paymentStatus; }
    } else if (resource === "inventory") {
      find(db.products, d.id).stock = num(d.stock, "Stock");
    } else if (resource === "customers") {
      if (d.id === admin.id) fail("You cannot block yourself");
      find(db.users, d.id).blocked = !!d.blocked;
    } else if (resource === "reviews") {
      find(db.reviews, d.id).approved = !!d.approved;
    } else {
      const clean = cleaners[resource] || fail("Unknown resource", 404);
      const key = resource === "categories" ? "slug" : "id";
      const item = find(db[resource], d[key], key);
      const data = clean({ ...item, ...d }, db);
      if (resource === "coupons" && db.coupons.some((c) => c.code === data.code && c.id !== item.id)) fail("That code already exists");
      Object.assign(item, data);
    }
    return { ok: true };
  });
});

export const DELETE = api(async (req, { resource }) => {
  await requireAdmin();
  const { id } = await body(req);
  return mutate((db) => {
    if (!["products", "categories", "coupons", "banners", "faqs", "reviews", "messages"].includes(resource)) fail("Unknown resource", 404);
    const key = resource === "categories" ? "slug" : "id";
    find(db[resource], id, key);
    if (resource === "categories" && db.products.some((p) => p.category === id)) fail("Move or delete this category's products first");
    db[resource] = db[resource].filter((x) => x[key] !== id);
    return { ok: true };
  });
});
