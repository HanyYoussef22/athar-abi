import fs from "node:fs";
import { createHash } from "node:crypto";
const assets = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "icon-192.png",
  "icon-512.png",
  ...fs.readdirSync("dist/assets").map((f) => "assets/" + f),
];
const version = createHash("sha256")
  .update(
    JSON.stringify(assets) +
      fs.readFileSync("dist/index.html") +
      fs.readFileSync("worker.js"),
  )
  .digest("hex")
  .slice(0, 12);
fs.writeFileSync(
  "dist/sw.js",
  "const cacheName='athar-abi-" +
    version +
    "',assets=" +
    JSON.stringify(assets) +
    ";\n" +
    fs.readFileSync("worker.js", "utf8"),
);
