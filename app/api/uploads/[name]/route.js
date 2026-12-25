import fs from "node:fs";
import path from "node:path";
import { api, fail } from "@/lib/http";
import { DATA_DIR } from "@/lib/db";

const TYPES = { png: "image/png", jpg: "image/jpeg", webp: "image/webp" };

export const GET = api(async (_req, { name }) => {
  const m = /^[a-f0-9]{16}\.(png|jpg|webp)$/.exec(name) || fail("Not found", 404);
  const file = path.join(DATA_DIR, "uploads", name);
  if (!fs.existsSync(file)) fail("Not found", 404);
  return new Response(fs.readFileSync(file), { headers: { "content-type": TYPES[m[1]], "cache-control": "public, max-age=31536000, immutable" } });
});
