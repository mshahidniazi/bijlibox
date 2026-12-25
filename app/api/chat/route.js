import { api, body, str, fail, rateLimit, clientIp } from "@/lib/http";
import { answer, askGemini } from "@/lib/chatbot";
import { mutate } from "@/lib/db";

export const POST = api(async (req) => {
  rateLimit(`chat:${clientIp(req)}`, 30);
  const d = await body(req);
  const message = str(d.message, 300);
  if (!message) fail("Type a message");
  const out = answer(message, d.context);
  if (out.fallback) {
    const ai = await askGemini(message);
    if (ai) out.text = ai;
    // Keep unanswered questions so the admin can add them to the knowledge base.
    else mutate((db) => { db.chatLog = [{ question: message.replace(/\d{6,}|\S+@\S+/g, "•••"), at: new Date().toISOString() }, ...(db.chatLog || [])].slice(0, 30); });
  }
  return out;
});
