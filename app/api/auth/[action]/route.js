import crypto from "node:crypto";
import { api, body, str, need, fail, isEmail, isPhone, rateLimit, clientIp } from "@/lib/http";
import { mutate, readDb, nextId } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/password";
import { startSession, endSession, safeUser } from "@/lib/auth";

export const POST = api(async (req, { action }) => {
  if (action === "logout") { await endSession(); return { ok: true }; }
  const data = await body(req);
  const email = str(data.email).toLowerCase();
  rateLimit(`${action}:${clientIp(req)}:${email}`, 8);
  if (!isEmail(email)) fail("Enter a valid email address");

  if (action === "login") {
    const user = readDb().users.find((u) => u.email === email);
    if (!user || !verifyPassword(String(data.password || ""), user.password)) fail("Incorrect email or password", 401);
    if (user.blocked) fail("This account has been blocked. Please contact support.", 403);
    await startSession(user, !!data.remember);
    return { user: safeUser(user) };
  }

  const password = String(data.password || "");
  const checkPassword = () => { if (password.length < 8 || password.length > 100) fail("Password must be at least 8 characters"); };

  if (action === "register") {
    need(data, { name: "Full name", phone: "Phone number" });
    if (!isPhone(str(data.phone))) fail("Enter a valid phone number");
    checkPassword();
    const user = mutate((db) => {
      if (db.users.some((u) => u.email === email)) fail("An account with this email already exists", 409);
      const u = { id: nextId(db, "user"), name: str(data.name, 80), email, phone: str(data.phone, 20), password: hashPassword(password), role: "customer", blocked: false, addresses: [], createdAt: new Date().toISOString() };
      db.users.push(u);
      return u;
    });
    await startSession(user, true);
    return { user: safeUser(user) };
  }

  const demo = process.env.NODE_ENV !== "production" || process.env.DEMO_MODE === "true";

  if (action === "forgot") {
    const code = String(crypto.randomInt(100000, 1000000));
    const exists = mutate((db) => {
      if (!db.users.some((u) => u.email === email)) return false;
      db.resets = db.resets.filter((r) => r.email !== email);
      db.resets.push({ email, hash: hashPassword(code), expires: Date.now() + 15 * 60000, tries: 0 });
      return true;
    });
    // Plug an email service in here. Until then the code goes to the server console.
    if (exists) console.log(`[BijliBox] Password reset code for ${email}: ${code}`);
    return { message: "If that email has an account, a 6-digit code has been created (valid 15 minutes).", demoCode: demo && exists ? code : undefined };
  }

  if (action === "reset") {
    checkPassword();
    const ok = mutate((db) => {
      const r = db.resets.find((x) => x.email === email);
      if (!r || r.expires < Date.now() || r.tries >= 5) return false;
      r.tries++;
      if (!verifyPassword(str(data.code), r.hash)) return false;
      db.users.find((u) => u.email === email).password = hashPassword(password);
      db.resets = db.resets.filter((x) => x !== r);
      return true;
    });
    if (!ok) fail("That code is wrong or has expired");
    return { message: "Password updated. You can sign in now." };
  }

  fail("Unknown action", 404);
});
