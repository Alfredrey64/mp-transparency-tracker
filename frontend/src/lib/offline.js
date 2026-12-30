import { LOADERS } from "../pageLoaders.js";

// Registers the service worker (public/sw.js) so the site can open without a connection, and tells it which files this visit loaded so
// the whole app is saved after the first visit. Production only: in development it would hold on to old code.

const isBuiltFile = (name) => {
  try {
    const url = new URL(name);
    return url.origin === window.location.origin && /^\/(assets|fonts)\//.test(url.pathname);
  } catch {
    return false;
  }
};
const sameOriginBuiltFiles = () => performance.getEntriesByType("resource").map((entry) => entry.name).filter(isBuiltFile);

// On a first visit, parts of the page are still arriving after the first list has gone, and the worker is not yet looking after the page to see them.
// They are passed on as they come in, so the page opens without a connection with all of it.
function passOnLateFiles(send) {
  if (typeof PerformanceObserver !== "function") return;
  let timer;
  const fresh = [];
  new PerformanceObserver((list) => {
    fresh.push(...list.getEntries().map((entry) => entry.name).filter(isBuiltFile));
    clearTimeout(timer);
    timer = setTimeout(() => send(fresh.splice(0)), 1500);
  }).observe({ type: "resource", buffered: true });
}

// When the site is installed as an app, quietly fetch every page's code once so the whole app works without a connection, not only the pages
// that were opened. Only on a good connection that is not metered, not when the person has asked for less data, and once per app version.
async function saveWholeApp(ready) {
  const link = navigator.connection;
  if (link && (link.saveData || link.type === "cellular" || (link.effectiveType && link.effectiveType !== "4g"))) return;
  const standalone = window.matchMedia?.("(display-mode: standalone)").matches || window.navigator.standalone === true;
  if (!standalone || !navigator.onLine) return;
  const build = document.querySelector('script[type="module"][src*="/assets/"]')?.getAttribute("src") ?? "dev";
  try {
    if (localStorage.getItem("sp-offline-saved") === build) return;
    for (const load of Object.values(LOADERS)) {
      if (!navigator.onLine) return;
      await load().catch(() => {});
      await new Promise((r) => setTimeout(r, 250));
    }
    ready.active?.postMessage({ type: "cache-urls", urls: sameOriginBuiltFiles() });
    localStorage.setItem("sp-offline-saved", build);
  } catch {
    // An extra: if it cannot finish, pages are still saved as they are opened.
  }
}

export function registerOffline() {
  if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return;
  // The worker holds back its saving while the page is in use (see public/sw.js). Leaving the page is the moment to do it.
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") navigator.serviceWorker.controller?.postMessage({ type: "save-now" });
  });
  window.addEventListener("load", async () => {
    try {
      await navigator.serviceWorker.register("/sw.js");
      const ready = await navigator.serviceWorker.ready;
      const send = (urls) => { if (urls.length) ready.active?.postMessage({ type: "cache-urls", urls }); };
      send(sameOriginBuiltFiles());
      passOnLateFiles(send);
      const later = window.requestIdleCallback ?? ((fn) => setTimeout(fn, 4000));
      later(() => saveWholeApp(ready), { timeout: 15000 });
    } catch {
      // Offline support is an extra: if it cannot start, the site works as it always did.
    }
  });
}
