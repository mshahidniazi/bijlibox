import { readDb } from "./db.js";
import { SITE } from "./config.js";

export function decorate(db, p) {
  const reviews = db.reviews.filter((r) => r.productId === p.id && r.approved);
  return {
    ...p,
    categoryName: db.categories.find((c) => c.slug === p.category)?.name || p.category,
    icon: db.categories.find((c) => c.slug === p.category)?.icon || "accessory",
    discount: p.oldPrice > p.price ? Math.round((1 - p.price / p.oldPrice) * 100) : 0,
    reviewCount: reviews.length,
    rating: reviews.length ? Number((reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)) : 0,
  };
}

export function listProducts(db = readDb()) {
  return db.products.filter((p) => p.active).map((p) => decorate(db, p));
}

export function filterProducts(items, q = {}) {
  const words = String(q.q || "").toLowerCase().split(/\s+/).filter(Boolean);
  let out = items.filter((p) => {
    const hay = `${p.name} ${p.brand} ${p.categoryName} ${p.tags} ${p.features.join(" ")}`.toLowerCase();
    return words.every((w) => hay.includes(w) || (w.endsWith("s") && hay.includes(w.slice(0, -1))))
      && (!q.category || p.category === q.category)
      && (!q.brand || p.brand === q.brand)
      && (!q.min || p.price >= Number(q.min))
      && (!q.max || p.price <= Number(q.max))
      && (q.stock !== "1" || p.stock > 0);
  });
  const sorters = {
    "price-asc": (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
    discount: (a, b) => b.discount - a.discount,
    rating: (a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount,
    name: (a, b) => a.name.localeCompare(b.name),
  };
  if (sorters[q.sort]) out = [...out].sort(sorters[q.sort]);
  return out;
}

// The server is the only source of truth for prices, stock, discounts and shipping.
export function quote(db, items = [], code = "", method = "standard") {
  const wanted = new Map();
  for (const it of Array.isArray(items) ? items.slice(0, 50) : []) {
    const qty = Math.floor(Number(it?.qty));
    if (qty > 0) wanted.set(String(it.id), (wanted.get(String(it.id)) || 0) + qty);
  }
  const lines = [];
  const problems = [];
  for (const [id, requested] of wanted) {
    const p = db.products.find((x) => x.id === id && x.active);
    if (!p) { problems.push("An item in your cart is no longer available."); continue; }
    const qty = Math.min(requested, p.stock, 10);
    if (qty < requested) problems.push(p.stock === 0 ? `${p.name} is out of stock.` : `${p.name}: only ${qty} can be ordered.`);
    if (qty > 0) lines.push({ ...decorate(db, p), qty, total: p.price * qty });
  }
  const subtotal = lines.reduce((s, l) => s + l.total, 0);
  let discount = 0, coupon = null, couponError = "";
  if (code) {
    const c = db.coupons.find((x) => x.code === String(code).trim().toUpperCase() && x.active);
    if (!c) couponError = "That coupon code is not valid.";
    else if (subtotal < c.minSubtotal) couponError = `This coupon needs a subtotal of Rs. ${c.minSubtotal.toLocaleString("en-US")}.`;
    else {
      coupon = c.code;
      discount = Math.min(subtotal, Math.round(c.type === "percent" ? (subtotal * c.value) / 100 : c.value));
    }
  }
  const shipping = !lines.length ? 0 : method === "express" ? SITE.shippingExpress : subtotal - discount >= SITE.freeShippingFrom ? 0 : SITE.shippingStandard;
  return { lines, problems, subtotal, discount, coupon, couponError, shipping, total: subtotal - discount + shipping };
}
