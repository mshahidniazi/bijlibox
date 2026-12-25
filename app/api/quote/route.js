import { api, body } from "@/lib/http";
import { readDb } from "@/lib/db";
import { quote } from "@/lib/shop";

export const POST = api(async (req) => {
  const d = await body(req);
  return quote(readDb(), d.items, d.coupon, d.shipping);
});
