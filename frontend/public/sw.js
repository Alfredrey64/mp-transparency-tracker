// Domesday Live service worker: lets the site open and keep working without a connection, using what was loaded before.
//
//   Everything is asked for from the network first. The saved copy is used when the network is gone, erroring or slow (4 s for pages and files, 5 s for figures).
//   The built files never change under one name and are served marked so, so the browser's own cache answers for them at once.
//   Copies are not written while someone is using the page. A second or two after any write, Safari's engine holds every request for about a second, which showed
//   as a stall when changing page. So in that engine copies wait until the page is put away (or has been left alone for a long while), and elsewhere for a second
//   of quiet. Reading the saved store first, as this worker once did, caused the same stall, so it is only read when the network fails or is slow.
//
// Nothing here uses cookies or sends anything anywhere new. Uploads, posts and other requests are left alone.
// Bump VERSION to throw away everything saved so far (v2 did: v1 could keep the home page's HTML under the address of a script that had been replaced by a newer
// publish, because the host answers a missing file with the home page, and that copy then failed every later load of the page that needed the script).

const VERSION = "sp-v2";
const PAGES = `${VERSION}-pages`;
const FILES = `${VERSION}-files`;
const DATA = `${VERSION}-data`;
// The built app is now over 470 files and the page asks for all of them to be saved, so the limit must stay well above that: at 500 the oldest saved files (here the tax data) were being trimmed away and an unvisited page failed offline.
const MAX_FILES = 900;
const MAX_DATA = 150;
const DATA_WAIT_MS = 5000;
const NAV_WAIT_MS = 4000;
// Every browser on an iPhone or iPad uses Safari's engine, whatever it is called, so they all count here.
const AGENT = self.navigator?.userAgent ?? "";
const SAFARI_ENGINE = /AppleWebKit/.test(AGENT) && !/Chrom(e|ium)\//.test(AGENT);
const QUIET_MS = SAFARI_ENGINE ? 20000 : 1000;

const OFFLINE_PAGE = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Offline | Domesday Live</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#EDE5D3;color:#1c1b22;font-family:system-ui,sans-serif;padding:24px;text-align:center}main{max-width:420px}h1{font-size:24px;margin:0 0 8px}p{line-height:1.55;margin:0 0 16px}a{color:#3730a3;font-weight:600}</style></head><body><main><h1>You are offline</h1><p>This page was not saved the last time you were connected. Pages you have already opened will still work, and everything loads again once you are back online.</p><p><a href="/">Try the home page</a></p></main></body></html>`;

// The app itself and the loading picture, so both can be drawn without a connection.
const saveShell = () => caches.open(PAGES).then((cache) => cache.add("/")).catch(() => {})
  .then(() => caches.open(FILES)).then((cache) => cache.add("/chamber.svg")).catch(() => {});

self.addEventListener("install", (event) => {
  if (!SAFARI_ENGINE) return event.waitUntil(saveShell().then(() => self.skipWaiting()));
  whenQuiet(saveShell); // not waited for: taking over the page must not wait for the write
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(names.filter((n) => !n.startsWith(VERSION)).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

// The page tells us which files it loaded, so the whole app is saved after the first visit, not only what is asked for from now on.
self.addEventListener("message", (event) => {
  // The page has been put away (another tab or app is in front), so nobody can be held up: write what is waiting now.
  if (event.data?.type === "save-now") return event.waitUntil(saveNow());
  if (event.data?.type !== "cache-urls" || !Array.isArray(event.data.urls)) return;
  const wanted = event.data.urls.filter((u) => typeof u === "string" && isBuiltFile(new URL(u, self.location.href)));
  event.waitUntil(whenQuiet(async () => {
    const cache = await caches.open(FILES);
    for (const url of wanted) {
      if (!(await cache.match(url, { ignoreVary: true }))) await cache.add(url).catch(() => {});
    }
    await trim(cache, MAX_FILES);
  }));
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  whenQuiet(); // something is being asked for, so any saving waits a little longer

  if (url.origin === self.location.origin) {
    if (url.pathname.startsWith("/_vercel/")) return;
    // Live answers (the headlines): a saved copy here would show old news as if it were new. The host already keeps each answer for fifteen minutes.
    if (url.pathname.startsWith("/api/")) return;
    // Asked for fresh, on purpose (the check for a newer version): leave it to the network and keep no copy.
    if (request.cache === "no-store") return;
    if (request.mode === "navigate") return event.respondWith(page(request, url, event));
    return event.respondWith(file(request, FILES, MAX_FILES, NAV_WAIT_MS, event));
  }
  if (url.hostname.endsWith(".supabase.co") && url.pathname.startsWith("/rest/v1/")) {
    return event.respondWith(file(request, DATA, MAX_DATA, DATA_WAIT_MS, event));
  }
});

function isBuiltFile(url) {
  return url.origin === self.location.origin && /^\/(assets|fonts)\//.test(url.pathname);
}

async function trim(cache, max) {
  const keys = await cache.keys();
  for (const key of keys.slice(0, Math.max(0, keys.length - max))) await cache.delete(key);
}

// A script, style or data file that comes back as a web page is the host's answer for "no such file". It is never kept and never passed on as the file.
const isPage = (response) => /text\/html/i.test(response?.headers?.get("Content-Type") ?? "");
const gone = () => new Response("", { status: 404, statusText: "Not Found" });

// Work on the saved store waits here until the page has stopped asking for things, so that opening the store never holds up something a person is waiting to see.
let waiting = [];
let clock = 0;
let turn = null; // { done, finish } for the work now waiting

function whenQuiet(job) {
  if (job) waiting.push(job);
  if (!waiting.length) return Promise.resolve();
  if (!turn) {
    let finish;
    turn = { done: new Promise((resolve) => { finish = resolve; }), finish };
  }
  clearTimeout(clock);
  clock = setTimeout(saveNow, QUIET_MS);
  return turn.done;
}

async function saveNow() {
  if (!turn) return;
  clearTimeout(clock);
  const jobs = waiting;
  const { finish } = turn;
  waiting = [];
  turn = null;
  for (const work of jobs) await work().catch(() => {});
  finish();
}

// A built file never changes, so once this worker has saved one there is no need to write it again.
const saved = new Set();

async function save(name, request, response, max) {
  if (!response || response.status !== 200 || (name !== PAGES && isPage(response))) return;
  const address = String(request.url ?? request);
  const built = name === FILES && isBuiltFile(new URL(address, self.location.href));
  if (built && saved.has(address)) return;
  const cache = await caches.open(name);
  await cache.put(request, response);
  if (built) saved.add(address);
  await trim(cache, max);
}

// Takes a copy of a good answer now, before the page reads it, and writes it down once things are quiet.
function keepLater(event, network, name, key, max) {
  event.waitUntil(network.then((response) => {
    if (response.status !== 200) return null;
    const copy = response.clone();
    return whenQuiet(() => save(name, key, copy, max));
  }).catch(() => {}));
}

// The network's answer if it comes in time, otherwise nothing (too slow, or failed).
async function answerWithin(network, ms) {
  let timer;
  const late = new Promise((resolve) => { timer = setTimeout(resolve, ms, null); });
  try { return await Promise.race([network, late]); } catch { return null; } finally { clearTimeout(timer); }
}

// The saved copy a page request can fall back on: the page itself if it was saved, otherwise (for any app address) the saved home page, which starts the app.
async function savedPage(request, url) {
  const own = await caches.match(request, { ignoreSearch: true, ignoreVary: true });
  if (own) return own;
  if (!url.pathname.startsWith("/p/") && !/\.[a-z0-9]+$/i.test(url.pathname)) return (await caches.match("/", { ignoreVary: true })) ?? null;
  return null;
}

// Network first, but never at the cost of a blank screen: with a saved copy to fall back on, a connection that is slow (or has stalled without failing, which on a
// phone is more common than being plainly offline) hands over the saved copy after NAV_WAIT_MS, and a server error does so at once. The network request carries on in
// the background and refreshes the saved copy for next time.
async function page(request, url, event) {
  const network = fetch(request);
  keepLater(event, network, PAGES, url.pathname === "/index.html" ? "/" : request, 60);
  const first = await answerWithin(network, NAV_WAIT_MS);
  if (first && first.status < 500) return first;
  const copy = await savedPage(request, url);
  if (copy) return copy;
  try { return await network; } catch { return new Response(OFFLINE_PAGE, { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } }); }
}

// Files and figures: the same rule. The saved copy is read only when the network has not given the thing asked for.
async function file(request, name, max, wait, event) {
  const network = fetch(request).then((response) => (isPage(response) ? gone() : response));
  keepLater(event, network, name, request, max);
  const first = await answerWithin(network, wait);
  // "opaque" is a picture or font from another site, which cannot be looked into but is a good answer
  if (first && (first.status === 200 || first.type === "opaque")) return first;
  const cache = await caches.open(name);
  return (await cache.match(request, { ignoreVary: true })) ?? network;
}
