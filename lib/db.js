import fs from "node:fs";
import path from "node:path";
import { seed } from "./seed.js";

// A small JSON-file database: zero setup, easy to inspect. Suits local use and a single server.
export const DATA_DIR = path.join(process.cwd(), "data");
const FILE = path.join(DATA_DIR, "db.json");

function write(db) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = `${FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, FILE);
}

export function readDb() {
  if (!fs.existsSync(FILE)) write(seed());
  return JSON.parse(fs.readFileSync(FILE, "utf8"));
}

// Read, change and save synchronously so two requests cannot interleave. Throwing discards changes.
export function mutate(fn) {
  const db = readDb();
  const result = fn(db);
  write(db);
  return result;
}

export function nextId(db, key, prefix = key[0]) {
  db.counters[key] = (db.counters[key] || 0) + 1;
  return prefix + db.counters[key];
}
