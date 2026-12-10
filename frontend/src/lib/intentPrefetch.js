import { preloadView } from "../pageLoaders";
import { lowData } from "./lowData";

// A page's code is fetched the moment someone shows they are about to go there (a finger touching a link, a pointer resting on one for a moment, the keyboard landing on one), so by the time
// the press is finished the page is usually already here and the change is instant. Pages are otherwise fetched only on the press itself. Nothing is fetched on a slow or data-saving connection.
// Fetching is by page name, which preloadView does only once, so repeated hovers cost nothing. This file is loaded after the page has settled (App.jsx), not with the first visit.

// "/payWork", "#/payWork/x" and "/lords/3680?a=b" all name the page "payWork" or "lords"; an outside link, a new-tab link or a download names nothing.
export function pageKeyOf(link) {
  const href = link?.getAttribute?.("href");
  if (!href || !/^(#\/|\/(?!\/))/.test(href)) return null;
  if ((link.target && link.target !== "_self") || link.hasAttribute("download")) return null;
  return href.replace(/^#?\//, "").split(/[/?#]/)[0] || null;
}

const DWELL_MS = 65; // a pointer passing over a row of links is not a decision; one resting on a link for this long is

export function installIntentPrefetch(root = document) {
  if (lowData()) return () => {};
  let timer = 0;
  const linkOf = (event) => (event.target instanceof Element ? event.target.closest("a[href]") : null);
  const now = (event) => { const key = pageKeyOf(linkOf(event)); if (key) preloadView(key); };
  const hover = (event) => {
    clearTimeout(timer);
    if (event.pointerType === "touch") return now(event); // a touch is already a decision
    const key = pageKeyOf(linkOf(event));
    if (key) timer = setTimeout(() => preloadView(key), DWELL_MS);
  };
  const leave = () => clearTimeout(timer);
  const opts = { passive: true, capture: true };
  root.addEventListener("pointerover", hover, opts);
  root.addEventListener("pointerout", leave, opts);
  root.addEventListener("touchstart", now, opts);
  root.addEventListener("focusin", now, opts);
  return () => {
    clearTimeout(timer);
    root.removeEventListener("pointerover", hover, opts);
    root.removeEventListener("pointerout", leave, opts);
    root.removeEventListener("touchstart", now, opts);
    root.removeEventListener("focusin", now, opts);
  };
}
