// Domesday Live service worker: lets the site open and keep working without a connection, using what was loaded before.
//
//   Pages           network first; if offline, slow (4 s) or erroring, the copy saved last time (the app shell for the main address)
//   Built files     (/assets, /fonts) cache first. Their names change whenever their contents do, so a saved copy is never stale
//   Other files     (icons, manifest) saved copy at once, refreshed in the background
//   Figures         Supabase reads are network first, with a short wait; if the connection is slow or gone, the last copy is used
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

const OFFLINE_PAGE = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Offline | Domesday Live</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#EDE5D3;color:#1c1b22;font-family:system-ui,sans-serif;padding:24px;text-align:center}main{max-width:420px}h1{font-size:24px;margin:0 0 8px}p{line-height:1.55;margin:0 0 16px}a{color:#3730a3;font-weight:600}</style></head><body><main><h1>You are offline</h1><p>This page was not saved the last time you were connected. Pages you have already opened will still work, and everything loads again once you are back online.</p><p><a href="/">Try the home page</a></p></main></body></html>`;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(PAGES).then((cache) => cache.add("/")).catch(() => {})
      // The loading picture, so it can be drawn without a connection too.
      .then(() => caches.open(FILES)).then((cache) => cache.add("/chamber.svg")).catch(() => {})
      .then(() => self.skipWaiting()),
  );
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
  if (event.data?.type !== "cache-urls" || !Array.isArray(event.data.urls)) return;
  const wanted = event.data.urls.filter((u) => typeof u === "string" && isBuiltFile(new URL(u, self.location.href)));
  event.waitUntil(
    caches.open(FILES).then(async (cache) => {
      for (const url of wanted) {
        if (!(await cache.match(url, { ignoreVary: true }))) await cache.add(url).catch(() => {});
      }
      await trim(cache, MAX_FILES);
    }),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);

  if (url.origin === self.location.origin) {
    if (url.pathname.startsWith("/_vercel/")) return;
    // Live answers (the headlines): a saved copy here would show old news as if it were new. The host already keeps each answer for fifteen minutes.
    if (url.pathname.startsWith("/api/")) return;
    // Asked for fresh, on purpose (the check for a newer version): leave it to the network and keep no copy.
    if (request.cache === "no-store") return;
    if (request.mode === "navigate") return event.respondWith(page(request, url, event));
    if (isBuiltFile(url)) return event.respondWith(cacheFirst(request, FILES, MAX_FILES));
    return event.respondWith(staleWhileRevalidate(request, FILES, MAX_FILES));
  }
  if (url.hostname.endsWith(".supabase.co") && url.pathname.startsWith("/rest/v1/")) {
    return event.respondWith(networkFirst(request, DATA, MAX_DATA));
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

async function save(name, request, response, max) {
  if (!response || response.status !== 200 || (name !== PAGES && isPage(response))) return;
  const cache = await caches.open(name);
  await cache.put(request, response);
  await trim(cache, max);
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
  const network = fetch(request).then((response) => {
    if (response.ok) save(PAGES, url.pathname === "/index.html" ? "/" : request, response.clone(), 60);
    return response;
  });
  event.waitUntil(network.catch(() => {}));
  const saved = await savedPage(request, url);
  if (!saved) {
    try { return await network; } catch { return new Response(OFFLINE_PAGE, { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } }); }
  }
  const slow = new Promise((resolve) => setTimeout(() => resolve(saved), NAV_WAIT_MS));
  return Promise.race([network.then((response) => (response.status >= 500 ? saved : response), () => saved), slow]);
}

async function cacheFirst(request, name, max) {
  const hit = await caches.match(request, { ignoreVary: true });
  if (hit && !isPage(hit)) return hit;
  const response = await fetch(request);
  if (isPage(response)) return gone();
  save(name, request, response.clone(), max);
  return response;
}

async function staleWhileRevalidate(request, name, max) {
  const found = await caches.match(request, { ignoreVary: true });
  const hit = found && !isPage(found) ? found : null;
  const refresh = fetch(request).then((response) => {
    if (isPage(response)) return gone();
    save(name, request, response.clone(), max);
    return response;
  });
  if (hit) {
    refresh.catch(() => {});
    return hit;
  }
  return refresh;
}

async function networkFirst(request, name, max) {
  const cache = await caches.open(name);
  const saved = await cache.match(request, { ignoreVary: true });
  const network = fetch(request).then((response) => {
    if (response.status === 200) {
      cache.put(request, response.clone()).then(() => trim(cache, max));
    }
    return response;
  });
  if (!saved) return network;
  // With a saved copy to fall back on, do not keep the visitor waiting on a slow connection.
  const slow = new Promise((resolve) => setTimeout(() => resolve(saved), DATA_WAIT_MS));
  return Promise.race([network.catch(() => saved), slow]);
}
