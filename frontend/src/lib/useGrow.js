// For content that changes in place (a box appearing, a "Show more" list): the element glides from its old height to its new one instead of the page below jumping.
// Give the returned ref to the element and pass whatever changes its content as `key`. Its height is remembered as it goes, so there is an old one to start from.
// With `fade`, what is inside fades in as well, for a whole view that is swapped for another.
import { useCallback, useLayoutEffect, useRef } from "react";
import { toCss } from "./zoom.js";

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
export const growTime = (distance) => Math.round(Math.min(460, 240 + Math.abs(distance) * 0.2));

export function useGrow(key, { fade = false } = {}) {
  const node = useRef(null);
  const height = useRef(null);
  const moving = useRef(null);
  const watch = useRef(null);
  // the element may arrive after the first draw (once data is in), so watching starts when it does
  const ref = useCallback((el) => {
    watch.current?.disconnect();
    node.current = el;
    if (!el || typeof ResizeObserver === "undefined") return;
    watch.current = new ResizeObserver(() => { if (moving.current?.playState !== "running") height.current = toCss(el.getBoundingClientRect().height); });
    watch.current.observe(el);
  }, []);
  useLayoutEffect(() => {
    const el = node.current;
    if (!el) return;
    // pressed again on the way: start from where it has got to
    const from = moving.current?.playState === "running" ? toCss(el.getBoundingClientRect().height) : height.current;
    moving.current?.cancel();
    const to = toCss(el.getBoundingClientRect().height);
    height.current = to;
    if (from === null || !el.animate || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    if (fade) for (const child of el.children) child.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 360, easing: "ease-out" });
    if (Math.abs(to - from) < 2) return;
    // Only the bottom edge is cut. `overflow: hidden` would also shave anything raised above the top or casting a shadow to the sides, and would make this element the one
    // that anything sticky inside it holds to, which drops such a box down the screen for as long as the glide lasts.
    const clipPath = "inset(-40px -40px 0px -40px)";
    moving.current = el.animate([{ height: `${from}px`, clipPath }, { height: `${to}px`, clipPath }], { duration: growTime(to - from), easing: EASE });
  }, [key, fade]);
  return ref;
}
