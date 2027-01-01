import fs from "node:fs";
import { createHash } from "node:crypto";
fs.rmSync("dist/audio/full-recording.m4a", { force: true });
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

fs.writeFileSync("dist/version.json",JSON.stringify({release:"2.1.1",commit:process.env.GITHUB_SHA||"local",version}));

fs.rmSync("dist/audio/20261231_083411-2.mp3",{force:true});
