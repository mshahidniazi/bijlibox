import { api, body, fail, rateLimit, clientIp } from "@/lib/http";
import { findOrder } from "@/lib/track";

export const POST = api(async (req) => {
  rateLimit(`track:${clientIp(req)}`, 15);
  const d = await body(req);
  return { order: findOrder(d.orderId, d.contact) || fail("No order matches those details", 404) };
});
