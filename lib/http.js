import { NextResponse } from "next/server";

export class HttpError extends Error {
  constructor(message, status = 400) { super(message); this.status = status; }
}
export const fail = (message, status) => { throw new HttpError(message, status); };

// Wraps a route handler: JSON responses, friendly errors and a same-origin check for writes.
export function api(handler) {
  return async (req, ctx) => {
    try {
      if (req.method !== "GET") {
        const origin = req.headers.get("origin");
        if (origin && new URL(origin).host !== req.headers.get("host")) fail("Cross-site request blocked", 403);
      }
      const out = await handler(req, await ctx?.params);
      return out instanceof Response ? out : NextResponse.json(out ?? { ok: true });
    } catch (e) {
      if (e instanceof HttpError) return NextResponse.json({ error: e.message }, { status: e.status });
      console.error(e);
      return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
    }
  };
}

export async function body(req) {
  try {
    const data = await req.json();
    return data && typeof data === "object" ? data : {};
  } catch { return fail("Invalid request body"); }
}

export const str = (v, max = 200) => String(v ?? "").trim().slice(0, max);

export function need(data, fields) {
  for (const [key, label] of Object.entries(fields)) if (!str(data[key])) fail(`${label} is required`);
}
export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
export const isPhone = (v) => /^\+?[\d\s-]{10,16}$/.test(v);

const hits = new Map();
export function rateLimit(key, max, windowMs = 60000) {
  const now = Date.now();
  const list = (hits.get(key) || []).filter((t) => now - t < windowMs);
  if (list.length >= max) fail("Too many attempts. Please wait a minute and try again.", 429);
  list.push(now);
  hits.set(key, list);
}
export const clientIp = (req) => req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
