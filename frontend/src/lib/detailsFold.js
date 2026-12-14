import { toCss } from "./zoom.js";
// A native <details> box snaps open and shut: the page below jumps by the height of its contents in a single frame. This makes every such box on the site fold with
// the same timing as the rest (lib/foldMotion.js): it grows to its own height on a soft ease-out and closes a little quicker. Nothing about the box changes for
// anyone using it: the `open` attribute is set at once (so the content can be found, focused and read straight away), the keyboard works as before (Enter and Space
// on the summary arrive as a click), and the `toggle` event still fires. Only the height is animated, and only when the browser allows animation and the reader has
// not asked for reduced motion. Add data-no-fold to a box that should keep the browser's own behaviour.
const OPEN = { duration: 340, easing: "cubic-bezier(0.22, 1, 0.36, 1)" };
const SHUT = { duration: 240, easing: "cubic-bezier(0.4, 0, 0.2, 1)" };
const running = new WeakMap();

function fold(details) {
  if (!details.querySelector(":scope > summary")) return false;
  const before = running.get(details);
  const now = toCss(details.getBoundingClientRect().height);
  before?.anim.cancel();
  // Pressed again part-way through, it turns round from where it is.
  const opening = before ? !before.opening : !details.open;
  const keep = details.style.overflow;
  // Both heights are measured by really opening and closing it, so borders, padding and a styled summary are all counted. Nothing is painted in between.
  const was = details.open;
  details.open = true;
  const full = toCss(details.getBoundingClientRect().height);
  details.open = false;
  const shut = toCss(details.getBoundingClientRect().height);
  details.open = was || opening;
  const from = before ? now : opening ? shut : full;
  const to = opening ? full : shut;
  details.style.overflow = "hidden";
  const anim = details.animate({ height: [`${from}px`, `${to}px`] }, { ...(opening ? OPEN : SHUT), fill: "none" });
  running.set(details, { anim, opening });
  const finish = (completed) => {
    if (running.get(details)?.anim !== anim) return;
    running.delete(details);
    details.style.overflow = keep;
    if (completed && !opening) details.open = false;
  };
  anim.onfinish = () => finish(true);
  anim.oncancel = () => finish(false);
  return true;
}

export function installDetailsFold(root = document) {
  const onClick = (e) => {
    if (e.defaultPrevented || e.button > 0) return;
    const summary = e.target?.closest?.("summary");
    const details = summary?.parentElement;
    if (!details || details.tagName !== "DETAILS" || details.hasAttribute("data-no-fold")) return;
    if (typeof details.animate !== "function" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    // A link or button inside the summary keeps its own job.
    const control = e.target.closest("a, button, input, select, textarea");
    if (control && summary.contains(control)) return;
    if (fold(details)) e.preventDefault();
  };
  root.addEventListener("click", onClick);
  return () => root.removeEventListener("click", onClick);
}
