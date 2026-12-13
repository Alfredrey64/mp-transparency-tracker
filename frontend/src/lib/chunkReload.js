// When a new version of the site is published while someone still has it open, the files the old version would load next no longer exist,
// and opening a page they had not visited yet fails. Vite reports that as a "preload error", and the browser words it differently
// ("Failed to fetch dynamically imported module", or in Safari "'text/html' is not a valid JavaScript MIME type", because the host answers a missing file with a web page).
//
// The same words appear for two harmless things: a connection that dropped for a moment, and a reader who has started going somewhere else (Safari drops the files
// still on their way). So reloading follows two rules. A file fetched in the background, ahead of being needed, reloads nothing unless the server confirms that a newer
// version really has been published. The page being looked at may reload once to recover. Neither ever reloads while the reader is on their way out.
//
// With no connection the saved copies are all the visitor has, so nothing is thrown away unless the site can actually be reached.

const KEY = "sp-reloaded-for-update";

// Does this error mean "a file of the site has been replaced by a newer publish" and not "a page has a bug"?
export function isStaleFileError(error) {
  const text = `${error?.name ?? ""} ${error?.message ?? error ?? ""}`;
  return /Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed|not a valid JavaScript MIME type|Unable to preload CSS|Loading (CSS )?chunk [\w-]+ failed|ChunkLoadError/i.test(text);
}

// The reader has started going somewhere else (another address, another site, the reload button). It is forgotten after a moment, because some links, such as an
// email address, say they are leaving and then do not.
let leftAt = 0;
export const isLeaving = () => Date.now() - leftAt < 10000;

// Has a newer version been published since this page was opened? The page's own first script carries a name that changes with every publish (it lists the other files),
// so the server's page no longer naming it means there is a newer one. Anything that stops the question being answered counts as no.
export async function isNewVersion(win = window) {
  const mine = win.document?.querySelector('script[type="module"][src^="/assets/"]')?.getAttribute("src");
  if (!mine || !win.fetch || win.navigator?.onLine === false) return false;
  try {
    const answer = await Promise.race([win.fetch(`/?version-check=${Date.now()}`, { cache: "no-store" }), new Promise((resolve) => setTimeout(resolve, 4000))]);
    if (!answer?.ok) return false;
    const html = await answer.text();
    return /<script[^>]+src="\/assets\//.test(html) && !html.includes(mine);
  } catch {
    return false;
  }
}

// Is the site there to fetch a new copy from? A HEAD request is not answered by the service worker, so this asks the real server.
async function reachable(win) {
  if (win.navigator?.onLine === false) return false;
  if (!win.fetch) return true;
  try {
    const answer = await Promise.race([win.fetch("/", { method: "HEAD", cache: "no-store" }), new Promise((resolve) => setTimeout(resolve, 3000))]);
    return Boolean(answer?.ok);
  } catch {
    return false;
  }
}

// Forgets the service worker and every saved copy it kept, so the reload cannot be answered from an old publish. Never waits more than a moment, never throws.
export async function clearSavedFiles(win = window) {
  if (!(await reachable(win))) return;
  const work = (async () => {
    try { for (const r of (await win.navigator?.serviceWorker?.getRegistrations?.()) ?? []) await r.unregister(); } catch { /* nothing to forget */ }
    try { for (const k of (await win.caches?.keys?.()) ?? []) await win.caches.delete(k); } catch { /* nothing to forget */ }
  })();
  await Promise.race([work, new Promise((resolve) => setTimeout(resolve, 1500))]);
}

// Reloads (after clearing saved copies) unless that was already done a moment ago in this tab. Returns whether a reload was started.
export function reloadForUpdate(win = window, storage = window.sessionStorage) {
  // Offline, a reload cannot fetch anything new. On the way out, it would drag the reader back.
  if (win.navigator?.onLine === false || isLeaving()) return false;
  let already;
  try {
    already = storage.getItem(KEY) === "1";
    if (!already) storage.setItem(KEY, "1");
  } catch {
    already = true; // Storage blocked: do not risk a loop.
  }
  if (already) return false;
  clearSavedFiles(win).then(() => { if (!isLeaving()) win.location.reload(); });
  return true;
}

// Watches for files that fail in the background (a page fetched ahead of time, the search's word lists, a map's data). A page the reader is waiting for is dealt with by
// its error box (components/ErrorBoundary.jsx), which also calls reloadForUpdate.
export function installChunkReload(win = window, storage = window.sessionStorage) {
  const background = () => {
    if (isLeaving()) return;
    isNewVersion(win).then((newer) => { if (newer) reloadForUpdate(win, storage); });
  };
  const rejected = (event) => { if (isStaleFileError(event.reason)) background(); };
  const leaving = () => { leftAt = Date.now(); };
  const back = () => { leftAt = 0; };
  const listeners = [["vite:preloadError", background], ["unhandledrejection", rejected], ["beforeunload", leaving], ["pagehide", leaving], ["pageshow", back]];
  back();
  for (const [name, fn] of listeners) win.addEventListener(name, fn);
  // Once a page has loaded fine, a later update can trigger one more reload.
  const clear = () => { try { storage.removeItem(KEY); } catch { /* nothing to clear */ } };
  const timer = setTimeout(clear, 15000);
  return () => { for (const [name, fn] of listeners) win.removeEventListener(name, fn); clearTimeout(timer); };
}
