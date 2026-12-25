import { api, body, str, need, fail, isEmail, rateLimit, clientIp } from "@/lib/http";
import { mutate, nextId } from "@/lib/db";

export const POST = api(async (req) => {
  rateLimit(`contact:${clientIp(req)}`, 5);
  const d = await body(req);
  need(d, { name: "Name", email: "Email", message: "Message" });
  if (!isEmail(str(d.email))) fail("Enter a valid email address");
  mutate((db) => db.messages.unshift({ id: nextId(db, "message"), name: str(d.name, 80), email: str(d.email), phone: str(d.phone, 20), message: str(d.message, 1000), createdAt: new Date().toISOString() }));
  return { message: "Thanks! Your message has been received." };
});
