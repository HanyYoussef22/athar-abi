import React from "react";
import DATA from "./data.json";
const { useState: S, useEffect: E, useRef: R } = React;
const { tracks, names, prayers, captions, phrases } = DATA;
const get = (k, d) => {
  try {
    return JSON.parse(localStorage.getItem("athar." + k)) ?? d;
  } catch {
    return d;
  }
};
function save(k, v) {
  try {
    localStorage.setItem("athar." + k, JSON.stringify(v));
  } catch {}
}
function useSaved(k, d) {
  let [x, set] = S(() => get(k, d));
  E(() => save(k, x), [x, k]);
  return [x, set];
}
export {
  S,
  E,
  R,
  useSaved,
  save,
  get,
  tracks,
  names,
  prayers,
  captions,
  phrases,
};
export const normalize = (x) =>
  x
    .trim()
    .replace(/[إأآ]/g, "ا")
    .replace(/[ً-ْ]/g, "")
    .replace(/^سورة\s+/, "");
