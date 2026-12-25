import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { cookies } from "next/headers";
import { readDb, DATA_DIR } from "./db.js";
import { fail } from "./http.js";

const COOKIE = "bb_session";

function secret() {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET;
  const file = path.join(DATA_DIR, "secret.key");
  if (!fs.existsSync(file)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(file, crypto.randomBytes(32).toString("hex"), { mode: 0o600 });
  }
  return fs.readFileSync(file, "utf8");
}

const sign = (data) => crypto.createHmac("sha256", secret()).update(data).digest("base64url");

export async function startSession(user, remember) {
  const age = remember ? 60 * 60 * 24 * 30 : 60 * 60 * 24;
  // pv ties the session to the current password, so changing it signs out other devices.
  const data = Buffer.from(JSON.stringify({ id: user.id, pv: user.password.slice(0, 12), exp: Date.now() + age * 1000 })).toString("base64url");
  (await cookies()).set(COOKIE, `${data}.${sign(data)}`, {
    httpOnly: true, sameSite: "lax", path: "/", maxAge: remember ? age : undefined,
    secure: process.env.COOKIE_SECURE === "true",
  });
}

export async function endSession() { (await cookies()).delete(COOKIE); }

export const safeUser = ({ password, ...u }) => u;

export async function getUser() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const [data, mac] = token.split(".");
  const expected = sign(data);
  if (!mac || mac.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(mac), Buffer.from(expected))) return null;
  const { id, pv, exp } = JSON.parse(Buffer.from(data, "base64url").toString());
  if (Date.now() > exp) return null;
  const user = readDb().users.find((u) => u.id === id);
  return user && !user.blocked && user.password.startsWith(pv) ? safeUser(user) : null;
}

export async function requireUser() {
  return (await getUser()) || fail("Please sign in first", 401);
}
export async function requireAdmin() {
  const user = await requireUser();
  return user.role === "admin" ? user : fail("Admin access only", 403);
}
