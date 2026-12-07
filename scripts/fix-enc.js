const fs = require("fs");
let raw = fs.readFileSync("scripts/migrate-local-to-neon.ts");
if (raw.length >= 2 && raw[0] === 0xff && raw[1] === 0xfe) {
  raw = Buffer.from(raw.slice(2).toString("utf16le"), "utf8");
}
if (raw.length >= 3 && raw[0] === 0xef && raw[1] === 0xbb && raw[2] === 0xbf) {
  raw = raw.slice(3);
}
fs.writeFileSync("scripts/migrate-local-to-neon.ts", raw);
console.log("Clean UTF-8 bytes:", fs.statSync("scripts/migrate-local-to-neon.ts").size);