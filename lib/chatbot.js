import { readDb } from "./db.js";
import { listProducts } from "./shop.js";
import { findOrder } from "./track.js";
import { SITE, money } from "./config.js";

const CATEGORY_WORDS = [
  [/gaming|gamer|pubg|free ?fire/, { category: "gaming-audio" }],
  [/wired|aux|3\.5/, { category: "wired-earphones" }],
  [/ear ?buds?|airpods?|tws|wireless earphones?/, { category: "wireless-earbuds" }],
  [/head ?phones?|head ?set/, { category: "headphones" }],
  [/speakers?/, { category: "bluetooth-speakers" }],
  [/watch(es)?/, { category: "smart-watches" }],
  [/power ?banks?/, { category: "power-banks" }],
  [/cables?|chargers?|adapters?|accessor/, { category: "accessories" }],
  [/earphones?|handsfree/, { category: "wired-earphones" }],
];
const NEEDS = [
  [/noise|anc\b/, "noise-cancelling"], [/gym|fitness|workout|running/, "gym"], [/travel|trip|flight/, "travel"],
  [/gift|present/, "gift"], [/student|study|university/, "student"], [/office|meeting|calls?\b/, "calls"], [/party|outdoor/, "outdoor"],
];

const amount = (n, k) => Math.round(parseFloat(n.replace(/,/g, "")) * (k ? 1000 : 1));
export function parseBudget(t) {
  const num = "(?:rs\\.?|pkr)?\\s*(\\d[\\d,]*(?:\\.\\d+)?)\\s*(k\\b)?";
  let m = t.match(new RegExp(`between\\s+${num}\\s+(?:and|to|-)\\s*${num}`));
  if (m) return { min: amount(m[1], m[2]), max: amount(m[3], m[4]) };
  m = t.match(new RegExp(`(?:under|below|less than|within|max(?:imum)?|upto|up to|budget(?: of| is)?)\\s*${num}`));
  if (m) return { max: amount(m[1], m[2]) };
  m = t.match(new RegExp(`(?:above|over|more than|at least)\\s*${num}`));
  if (m) return { min: amount(m[1], m[2]) };
  m = t.match(new RegExp(`${num}\\s*(?:tak|budget|or less)`));
  return m ? { max: amount(m[1], m[2]) } : null;
}

const card = (p) => ({ name: p.name, price: p.price, slug: p.slug, icon: p.icon, color: p.color, image: p.image, note: p.stock > 0 ? p.categoryName : "Out of stock" });
const reply = (text, extra = {}) => ({ text, products: [], suggestions: [], context: {}, ...extra });
const DEFAULT_SUGGESTIONS = ["Earbuds under Rs. 5,000", "Best headphones for gaming", "Compare AirBeat Pro and Volt Buds ANC", "Track my order", "Return policy"];

function mentioned(products, t) {
  // Longest names first so "Nova Watch Fit" is not also read as "Nova Watch".
  let rest = t;
  const found = [];
  for (const p of [...products].sort((a, b) => b.name.length - a.name.length)) {
    const name = p.name.toLowerCase();
    const at = rest.indexOf(name);
    if (at >= 0) { found.push([t.indexOf(name), p]); rest = rest.replace(name, "#".repeat(name.length)); }
  }
  return found.sort((a, b) => a[0] - b[0]).map((x) => x[1]);
}

export function answer(message, context = {}) {
  const t = String(message).toLowerCase().replace(/\s+/g, " ").trim();
  const db = readDb();
  const products = listProducts(db);
  const orderId = t.match(/bb-?\d{3,}-?[0-9a-f]{4}/i)?.[0].toUpperCase().replace(/^BB-?(\d+)-?([0-9A-F]{4})$/, "BB-$1-$2");
  const contact = t.match(/[^\s@]+@[^\s@]+\.[a-z]{2,}/)?.[0] || t.replace(orderId?.toLowerCase() || "", "").match(/\+?\d[\d\s-]{8,}\d/)?.[0];

  // Order assistance with verification
  const wantsOrder = orderId || /(track|where|status).*(order|parcel|package)|order.*(status|track|where)/.test(t) || (context.intent === "order" && contact);
  if (wantsOrder) {
    const id = orderId || context.orderId;
    if (!id) return reply("Sure. Please send your order number (it looks like BB-1001-A1B2).", { context: { intent: "order" } });
    if (!contact) return reply(`To verify it's you, send the phone number or email used for order ${id}.`, { context: { intent: "order", orderId: id } });
    const o = findOrder(id, contact);
    if (!o) return reply("I couldn't match that order number with those contact details. Please check both and try again.", { context: { intent: "order", orderId: id } });
    return reply(`Order ${o.id} is ${o.status.toUpperCase()}.\nItems: ${o.items.map((i) => `${i.name} × ${i.qty}`).join(", ")}\nTotal: ${money(o.total)} · Payment: ${o.payment}\nCity: ${o.city}`, { suggestions: ["How long does delivery take?"] });
  }

  if (/^(hi|hello|hey|salam|assalam|aoa|good (morning|evening|afternoon))\b/.test(t) && t.length < 40)
    return reply(`Hello! I'm the ${SITE.name} assistant. I can recommend products, find options within your budget, compare items, answer support questions and check your order.`, { suggestions: DEFAULT_SUGGESTIONS });
  if (/^(thanks|thank you|shukria|ok|okay|bye)\b/.test(t)) return reply("You're welcome! Anything else I can help with?");

  const named = mentioned(products, t);
  if (/compare|\bvs\.?\b|versus|difference|better/.test(t)) {
    if (named.length >= 2) {
      const [a, b] = named;
      const row = (label, f) => `${label}: ${a.name}: ${f(a)} | ${b.name}: ${f(b)}`;
      const cheaper = a.price <= b.price ? a : b;
      return reply([row("Price", (p) => money(p.price)), row("Battery", (p) => p.battery), row("Warranty", (p) => p.warranty), row("Features", (p) => p.features.join(", ")),
        `${cheaper.name} is the cheaper option${a.price === b.price ? "" : ` by ${money(Math.abs(a.price - b.price))}`}.`].join("\n\n"),
        { products: [card(a), card(b)], suggestions: ["Delivery charges"] });
    }
    return reply("Tell me the two product names, for example: Compare Sonic X and Sonic Air. You can also use the Compare page.", { suggestions: ["Compare Sonic X and Sonic Air"] });
  }

  if (named.length) {
    const p = named[0];
    return reply(`${p.name} by ${p.brand}: ${money(p.price)}${p.discount ? ` (${p.discount}% off)` : ""}.\n${p.description}\nBattery: ${p.battery} · Warranty: ${p.warranty}\nFeatures: ${p.features.join(", ")}\n${p.stock > 0 ? (p.stock <= 5 ? `Only ${p.stock} left in stock.` : "In stock.") : "Currently out of stock."}`,
      { products: [card(p)] });
  }

  // Recommendations and budget finder
  const budget = parseBudget(t);
  const category = CATEGORY_WORDS.find(([re]) => re.test(t))?.[1].category;
  const tag = NEEDS.find(([re]) => re.test(t))?.[1];
  const policy = /return|refund|warranty|deliver|shipping|payment|cancel|coupon|contact/.test(t.replace(/noise[- ]?cancel\w*/g, ""));
  const shopping = budget || (!policy && (category || tag || /recommend|suggest|best|show|need|want|looking for|buy/.test(t)));
  if (shopping) {
    let list = products.filter((p) => p.stock > 0
      && (!category || p.category === category || (category === "gaming-audio" && p.tags.includes("gaming")))
      && (!tag || p.tags.includes(tag))
      && (!budget?.max || p.price <= budget.max) && (!budget?.min || p.price >= budget.min));
    if (list.length) {
      list = list.sort((a, b) => (b.flags.includes("bestseller") - a.flags.includes("bestseller")) || b.price - a.price).slice(0, 3);
      return reply(`Here ${list.length === 1 ? "is a good option" : "are some good options"}${budget?.max ? ` under ${money(budget.max)}` : ""}:`, { products: list.map(card), suggestions: ["Delivery charges", "Warranty"] });
    }
    if (category || tag || budget) {
      const near = products.filter((p) => p.stock > 0 && (!category || p.category === category)).sort((a, b) => a.price - b.price).slice(0, 3);
      return reply("Nothing in stock matches all of that. These are the closest, lowest priced first:", { products: near.map(card) });
    }
    return reply("Happy to help. What type of product and what budget? For example: speakers under 5000.", { suggestions: DEFAULT_SUGGESTIONS.slice(0, 2) });
  }

  // Knowledge base (editable in Admin → AI Chatbot)
  const words = new Set(t.match(/[a-z0-9]+/g) || []);
  const best = db.faqs.map((f) => ({ f, score: f.keywords.toLowerCase().split(/[\s,]+/).filter((k) => k && (words.has(k) || words.has(k + "s"))).length }))
    .sort((a, b) => b.score - a.score)[0];
  if (best?.score > 0) return reply(best.f.answer, { suggestions: ["Track my order", "Delivery charges"] });

  return reply(`I'm not sure about that one. I can help with ${SITE.name} products, budgets, comparisons, delivery, returns, warranty and orders, or you can reach our team at ${SITE.email}.`,
    { suggestions: DEFAULT_SUGGESTIONS, fallback: true });
}

// Optional: free-tier Gemini answers questions the built-in engine cannot. Order data is never sent.
export async function askGemini(message) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  const db = readDb();
  const facts = [
    ...listProducts(db).map((p) => `${p.name} (${p.categoryName}) Rs.${p.price}, ${p.stock > 0 ? "in stock" : "out of stock"}, battery ${p.battery}: ${p.features.join(", ")}`),
    ...db.faqs.map((f) => `Q: ${f.question} A: ${f.answer}`),
  ].join("\n");
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${process.env.GEMINI_MODEL || "gemini-flash-latest"}:generateContent`, {
      method: "POST", signal: AbortSignal.timeout(12000),
      headers: { "content-type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: `You are the ${SITE.name} shop assistant. Answer briefly, using only the facts below. If they don't cover it, say so and suggest ${SITE.email}. Plain text only.\n\n${facts}` }] },
        contents: [{ role: "user", parts: [{ text: message }] }],
      }),
    });
    if (!res.ok) { console.warn("Gemini request failed:", res.status); return null; }
    const json = await res.json();
    return json.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("").trim() || null;
  } catch (e) { console.warn("Gemini unavailable:", e.message); return null; }
}
