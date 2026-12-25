import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { api, fail } from "@/lib/http";
import { requireAdmin } from "@/lib/auth";
import { DATA_DIR } from "@/lib/db";

// File type is decided by the file's first bytes, never by its name.
const sniff = (b) => b[0] === 0x89 && b[1] === 0x50 ? "png" : b[0] === 0xff && b[1] === 0xd8 ? "jpg" : b.toString("ascii", 8, 12) === "WEBP" ? "webp" : null;

export const POST = api(async (req) => {
  await requireAdmin();
  const file = (await req.formData()).get("file");
  if (!file || typeof file === "string") fail("Choose an image");
  if (file.size > 3 * 1024 * 1024) fail("Image must be under 3 MB");
  const bytes = Buffer.from(await file.arrayBuffer());
  const ext = sniff(bytes) || fail("Only PNG, JPG or WEBP images are allowed");
  const name = `${crypto.randomBytes(8).toString("hex")}.${ext}`;
  const dir = path.join(DATA_DIR, "uploads");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, name), bytes);
  return { url: `/api/uploads/${name}` };
});
