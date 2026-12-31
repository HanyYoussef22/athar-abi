import { readFileSync } from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
const scope = "https://hanyyoussef22.github.io/athar-abi/";
const files = new Map(),
  events = {};
const read = (n) => readFileSync("dist/" + (n === "./" ? "index.html" : n));
const manifest = JSON.parse(read("manifest.webmanifest"));
assert.equal(manifest.display, "standalone");
for (const icon of manifest.icons) {
  const data = read(icon.src);
  assert.equal(icon.sizes, data.readUInt32BE(16) + "x" + data.readUInt32BE(20));
}
const cache = {
  addAll: async (paths) => {
    for (const file of paths) files.set(new URL(file, scope).href, read(file));
  },
  match: async (r) => files.get(typeof r === "string" ? r : r.url),
};
vm.runInNewContext(read("sw.js").toString(), {
  Response,
  self: {
    registration: { scope },
    clients: { claim() {} },
    addEventListener: (ev, cb) => (events[ev] = cb),
  },
  caches: { open: async () => cache, keys: async () => [] },
  fetch: () => {
    throw Error("offline");
  },
});
for (const name of ["install", "activate"])
  await events[name]({ waitUntil: (p) => p });
for (const url of files.keys()) {
  let result;
  events.fetch({ request: new Request(url), respondWith: (p) => (result = p) });
  assert((await result).length > 0);
}
assert([...files.keys()].some((x) => x.includes("Quran-")));
assert([...files.keys()].some((x) => x.includes("Sections-")));
console.log(
  files.size +
    " files available in simulated offline cache, both icons validated",
);
const audioURL = scope + "audio/test.mp3?v=4";
const audio = read(
  "audio/" + JSON.parse(readFileSync("src/data.json")).tracks[0][0] + ".mp3",
);
files.set(audioURL, new Response(audio));
let result;
events.fetch({
  request: new Request(audioURL, { headers: { Range: "bytes=120-399" } }),
  respondWith: (p) => (result = p),
});
const part = await result;
assert.equal(part.status, 206);
assert.deepEqual(
  Buffer.from(await part.arrayBuffer()),
  audio.subarray(120, 400),
);
console.log("Cached audio seeking verified");
const duaURL = scope + "audio/duaa.m4a";
files.set(
  duaURL,
  new Response(read("audio/duaa.m4a"), {
    headers: { "Content-Type": "audio/mp4" },
  }),
);
events.fetch({
  request: new Request(duaURL, { headers: { Range: "bytes=0-99" } }),
  respondWith: (p) => (result = p),
});
const duaPart = await result;
assert.equal(duaPart.status, 206);
assert.equal(duaPart.headers.get("Content-Type"), "audio/mp4");
assert.equal((await duaPart.arrayBuffer()).byteLength, 100);
assert([...files.keys()].some((x) => x.includes("simple-")));
console.log("Offline prayer seeking and Quran search asset verified");
const media = JSON.parse(readFileSync("src/media.json"));
for (const [name, [bytes, peaks]] of Object.entries(media)) {
  assert.equal(read("audio/" + name).length, bytes);
  if (name.endsWith(".mp3")) assert.equal(peaks.length, 70);
}
const existing = [...files.keys()].filter((url) =>
  url.startsWith(scope + "assets/"),
);
const reused = new Map();
let downloads = [];
vm.runInNewContext(read("sw.js").toString(), {
  self: {
    registration: { scope },
    addEventListener: (ev, cb) => (events[ev] = cb),
  },
  caches: {
    keys: async () => ["athar-abi-old"],
    open: async (name) =>
      name === "athar-abi-old"
        ? { match: async (path) => files.get(scope + path) }
        : {
            put: async (k, v) => reused.set(k, v),
            addAll: async (paths) => (downloads = paths),
          },
  },
});
await events.install({ waitUntil: (p) => p });
assert.equal(reused.size, existing.length);
assert(downloads.every((v) => !v.startsWith("assets/")));
assert(downloads.includes("index.html"));
console.log(
  "Reused",
  reused.size,
  "unchanged assets. Audio metadata checked:",
  Object.keys(media).length,
);
