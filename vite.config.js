import "./make-index.mjs";
import fs from "node:fs";
const sizes = Object.fromEntries(
  fs
    .readdirSync("public/audio")
    .filter((n) => /\.(mp3|m4a)$/.test(n) && n !== "full-recording.m4a")
    .map((n) => [n, fs.statSync("public/audio/" + n).size]),
);
export default {
  base: "/athar-abi/",
  esbuild: { jsx: "automatic" },
  define: { __AUDIO_SIZES__: JSON.stringify(sizes) },
};
