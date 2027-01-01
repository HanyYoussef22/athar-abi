import fs from "node:fs";
const read = (n) => JSON.parse(fs.readFileSync("src/" + n + ".json"));
import { clean, reconstruct } from "./src/normalize.js";
import assert from "node:assert/strict";
const expected = [];
const simple = read("simple"),
  verses = read("verses"),
  patches = {};
const words = new Map();
for (const [i, v] of verses.entries()) {
  const target = clean(
    v[1] === 1 && ![1, 9].includes(v[0])
      ? simple[i].split(" ").slice(4).join(" ")
      : simple[i],
  );
  expected.push(target);
  const a = clean(v[5]).split(" "),
    b = target.split(" ");
  if (a.length !== b.length) {
    patches[i] = target;
    continue;
  }
  const edits = [];
  for (let j = 0; j < a.length; j++)
    if (a[j] !== b[j]) {
      if (!words.has(b[j])) words.set(b[j], words.size);
      edits.push(j, words.get(b[j]));
    }
  if (edits.length) patches[i] = edits;
}
assert.deepEqual(
  reconstruct(verses, { patches, words: [...words.keys()] }),
  expected,
);
fs.writeFileSync(
  "src/simple-index.json",
  JSON.stringify({ patches, words: [...words.keys()] }),
);
