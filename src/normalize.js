export const clean = (x) =>
  x
    .normalize("NFKD")
    .replace(/[\p{M}ـ]/gu, "")
    .replace(/[ٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/\s+/g, " ")
    .trim();
export function reconstruct(verses, { words, patches }) {
  return verses.map((v, i) => {
    const changes = patches[i];
    if (typeof changes === "string") return changes;
    const base = clean(v[5]);
    if (!changes) return base;
    const tokens = base.split(" ");
    for (let k = 0; k < changes.length; k += 2)
      tokens[changes[k]] = words[changes[k + 1]];
    return tokens.join(" ");
  });
}
