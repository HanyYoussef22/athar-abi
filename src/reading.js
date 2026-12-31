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
      if (
        e.touches.length !== 1 ||
        e.target.closest("button,select,a") ||
        window.visualViewport?.scale > 1
      ) {
        x = null;
        return;
      }
      x = e.touches[0].clientX;
      y = e.touches[0].clientY;
    },
    onTouchCancel: () => {
      x = null;
    },
    onTouchEnd: (e) => {
      if (x == null || e.touches.length || window.visualViewport?.scale > 1)
        return;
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
import { S, E } from "./shared";
export function useReading(route) {
  const home = "#" + route,
    path = home + "/read";
  const [active, set] = S(location.hash === path);
  E(() => {
    const sync = () => set(location.hash === path);
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  function enter() {
    if (location.hash !== path) {
      history.pushState({ reader: true }, "", path);
      set(true);
    }
    window.scrollTo(0, 0);
  }
  function leave() {
    if (history.state?.reader) history.back();
    else {
      history.replaceState(null, "", home);
      set(false);
      window.scrollTo(0, 0);
    }
  }
  E(() => {
    if (!active) return;
    function escape(e) {
      if (e.key === "Escape") leave();
    }
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [active]);
  return [active, enter, leave];
}
