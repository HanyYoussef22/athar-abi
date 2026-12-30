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
export function swipe(move) {
  let x, y;
  return {
    onTouchStart: (e) => {
      x = e.touches[0].clientX;
      y = e.touches[0].clientY;
    },
    onTouchEnd: (e) => {
      const t = e.changedTouches[0],
        dx = t.clientX - x;
      if (
        Math.abs(dx) > 65 &&
        Math.abs(dx) > 2 * Math.abs(t.clientY - y) &&
        !window.getSelection()?.toString()
      )
        move(dx > 0 ? 1 : -1);
    },
  };
}
