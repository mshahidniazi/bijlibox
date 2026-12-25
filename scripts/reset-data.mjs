import fs from "node:fs";
fs.rmSync("data", { recursive: true, force: true });
console.log("Data reset. Fresh sample data is created on the next request.");
