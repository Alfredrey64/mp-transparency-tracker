// Takes the reader to a card further down the page, and gives it a brief glow so the eye finds it. The card carries the given id.
export function showAnchor(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const calm = document.documentElement.hasAttribute("data-calm") || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  // a card taller than the space under the header is shown from its top, clear of the header
  const tall = el.getBoundingClientRect().height > window.innerHeight - 200;
  el.style.scrollMarginTop = "calc(var(--header-h, 64px) + 16px)";
  el.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: tall ? "start" : "center" });
  el.classList.remove("anchor-flash");
  void el.offsetWidth;
  el.classList.add("anchor-flash");
  if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
  window.setTimeout(() => el.classList.remove("anchor-flash"), 2400);
}
