import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

// Runs public/sw.js against a small fake of the service worker environment, to check what it saves and what it serves.

const source = fs.readFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), "../../public/sw.js"), "utf8");
const ORIGIN = "https://site.test";

function fakeCaches(getFetch) {
  const stores = new Map();
  const cacheFor = (name) => {
    if (!stores.has(name)) stores.set(name, new Map());
    const store = stores.get(name);
    const keyOf = (r) => (typeof r === "string" ? new URL(r, ORIGIN).href : r.url);
    return {
      async match(r) { const hit = store.get(keyOf(r)); return hit ? new Response(hit.body, { status: hit.status }) : undefined; },
      async put(r, res) { store.set(keyOf(r), { body: await res.text(), status: res.status }); },
      async add(r) { const res = await getFetch()(keyOf(r)); await this.put(r, res); },
      async keys() { return [...store.keys()].map((url) => ({ url })); },
      async delete(r) { return store.delete(typeof r === "string" ? r : r.url); },
    };
  };
  return {
    stores,
    open: async (name) => cacheFor(name),
    async match(r) { for (const name of stores.keys()) { const hit = await cacheFor(name).match(r); if (hit) return hit; } return undefined; },
    keys: async () => [...stores.keys()],
    delete: async (n) => stores.delete(n),
  };
}

function boot(fetchImpl, { userAgent = "" } = {}) {
  const listeners = {};
  const caches = fakeCaches(() => fetchImpl);
  const self = {
    location: { href: `${ORIGIN}/sw.js`, origin: ORIGIN },
    navigator: { userAgent },
    addEventListener: (type, fn) => { listeners[type] = fn; },
    skipWaiting: vi.fn(),
    clients: { claim: vi.fn() },
  };
  const context = { self, caches, fetch: fetchImpl, Response, URL, Promise, setTimeout: (...a) => setTimeout(...a), clearTimeout: (...a) => clearTimeout(...a), Array, Map };
  vm.runInNewContext(source, context);
  const request = (url, { method = "GET", mode = "cors" } = {}) => ({ url: new URL(url, ORIGIN).href, method, mode });
  async function fire(req) {
    let answer;
    let pending = Promise.resolve();
    listeners.fetch({ request: req, respondWith: (p) => { answer = p; }, waitUntil: (p) => { pending = p; } });
    return { handled: answer !== undefined, response: answer ? await answer : undefined, settle: () => pending };
  }
  return { caches, listeners, request, fire };
}

const ok = (body = "ok") => () => Promise.resolve(new Response(body, { status: 200 }));
const down = () => Promise.reject(new TypeError("offline"));
// Copies are written once the page has been quiet for a second, so the tests run that time forward before expecting one.
const quiet = async () => {
  for (let i = 0; i < 20; i += 1) await Promise.resolve();
  await vi.advanceTimersByTimeAsync(1100);
};

beforeEach(() => vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] }));
afterEach(() => vi.useRealTimers());

describe("service worker", () => {
  it("serves the saved home page when a visit happens offline", async () => {
    let online = true;
    const sw = boot(() => (online ? ok("<html>shell</html>")() : down()));
    expect((await (await sw.fire(sw.request("/", { mode: "navigate" }))).response.text())).toBe("<html>shell</html>");
    await quiet();
    online = false;
    const offline = await sw.fire(sw.request("/", { mode: "navigate" }));
    expect(await offline.response.text()).toBe("<html>shell</html>");
  });

  it("opens the saved page instead of waiting on a connection that has stalled", async () => {
    let stalled = false;
    const sw = boot(() => (stalled ? new Promise(() => {}) : ok("<html>shell</html>")()));
    await sw.fire(sw.request("/", { mode: "navigate" }));
    await quiet();
    stalled = true;
    const pending = sw.fire(sw.request("/myArea", { mode: "navigate" }));
    await vi.advanceTimersByTimeAsync(4100);
    expect(await (await pending).response.text()).toBe("<html>shell</html>");
  });

  it("opens the saved page when the server answers with an error", async () => {
    let broken = false;
    const sw = boot(() => (broken ? Promise.resolve(new Response("bad gateway", { status: 502 })) : ok("<html>shell</html>")()));
    await sw.fire(sw.request("/", { mode: "navigate" }));
    await quiet();
    broken = true;
    const { response } = await sw.fire(sw.request("/", { mode: "navigate" }));
    expect(await response.text()).toBe("<html>shell</html>");
  });

  it("waits for the network when there is nothing saved to fall back on", async () => {
    const sw = boot(() => new Promise((resolve) => setTimeout(() => resolve(new Response("late", { status: 200 })), 6000)));
    const pending = sw.fire(sw.request("/", { mode: "navigate" }));
    await vi.advanceTimersByTimeAsync(6100);
    expect(await (await pending).response.text()).toBe("late");
  });

  it("shows a plain offline page for an address it never saved", async () => {
    const sw = boot(down);
    const { response } = await sw.fire(sw.request("/p/never-seen", { mode: "navigate" }));
    expect(response.status).toBe(503);
    expect(await response.text()).toContain("You are offline");
  });

  it("serves a saved built file when the network is gone", async () => {
    let online = true;
    const sw = boot(() => (online ? ok("body{}")() : down()));
    await sw.fire(sw.request("/assets/main-abc123.js"));
    await quiet();
    online = false;
    const again = await sw.fire(sw.request("/assets/main-abc123.js"));
    expect(await again.response.text()).toBe("body{}");
  });

  it("does not touch the saved store while a page is still asking for files (Safari holds every request while it opens it)", async () => {
    const sw = boot(ok("body{}"));
    const opened = vi.spyOn(sw.caches, "open");
    const searched = vi.spyOn(sw.caches, "match");
    const first = await sw.fire(sw.request("/assets/a.js"));
    expect(await first.response.text()).toBe("body{}");
    await vi.advanceTimersByTimeAsync(700);
    await sw.fire(sw.request("/assets/b.js"));
    await vi.advanceTimersByTimeAsync(700);
    expect(opened).not.toHaveBeenCalled();
    expect(searched).not.toHaveBeenCalled();
    await quiet();
    expect([...sw.caches.stores.get("sp-v2-files").keys()]).toEqual([`${ORIGIN}/assets/a.js`, `${ORIGIN}/assets/b.js`]);
  });

  it("leaves anything that is not a read alone", async () => {
    const sw = boot(ok());
    expect((await sw.fire(sw.request("/assets/x.js", { method: "POST" }))).handled).toBe(false);
    expect((await sw.fire(sw.request("/_vercel/insights/script.js"))).handled).toBe(false);
    expect((await sw.fire({ url: "https://api.postcodes.io/postcodes/SW1A", method: "GET", mode: "cors" })).handled).toBe(false);
  });

  it("falls back to the last figures when the data service cannot be reached", async () => {
    let online = true;
    const sw = boot(() => (online ? ok('[{"id":1}]')() : down()));
    const req = sw.request("https://abc.supabase.co/rest/v1/politicians?select=id");
    await sw.fire(req);
    await quiet();
    online = false;
    expect(await (await sw.fire(req)).response.text()).toBe('[{"id":1}]');
  });

  it("does not make a visitor wait on a slow data connection when it has a saved copy", async () => {
    let slow = false;
    const sw = boot(() => (slow ? new Promise(() => {}) : ok("saved")()));
    const req = sw.request("https://abc.supabase.co/rest/v1/bills?select=*");
    await sw.fire(req);
    await quiet();
    slow = true;
    const pending = sw.fire(req);
    await vi.advanceTimersByTimeAsync(5100);
    expect(await (await pending).response.text()).toBe("saved");
  });

  it("saves only the app's own built files when the page lists what it loaded", async () => {
    const fetchSpy = vi.fn(ok("file"));
    const sw = boot(fetchSpy);
    let done;
    sw.listeners.message({
      data: { type: "cache-urls", urls: [`${ORIGIN}/assets/a.js`, `${ORIGIN}/fonts/f.woff2`, "https://evil.test/assets/x.js", `${ORIGIN}/other.js`] },
      waitUntil: (p) => { done = p; },
    });
    await quiet();
    await done;
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });

  it("throws away saved copies from an older version when it starts", async () => {
    const sw = boot(ok());
    await sw.caches.open("old-version-files");
    let done;
    sw.listeners.activate({ waitUntil: (p) => { done = p; } });
    await done;
    expect(await sw.caches.keys()).not.toContain("old-version-files");
  });

  it("never keeps or passes on a web page given in place of a built file (the host's answer for a script that was replaced)", async () => {
    const html = () => Promise.resolve(new Response("<!doctype html>home", { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } }));
    const fetchSpy = vi.fn(html);
    const sw = boot(fetchSpy);
    const first = await sw.fire(sw.request("/assets/gone-1.js"));
    expect(first.response.status).toBe(404);
    await quiet();
    expect(sw.caches.stores.get("sp-v2-files")?.size ?? 0).toBe(0);
  });

  it("in Safari's engine, holds copies back while the page is in use and writes them when it is put away", async () => {
    const iphoneChrome = "Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/140.0 Mobile/15E148 Safari/604.1";
    const sw = boot(ok("code"), { userAgent: iphoneChrome });
    const asked = await sw.fire(sw.request("/assets/a.js"));
    await quiet();
    await vi.advanceTimersByTimeAsync(5000);
    expect(sw.caches.stores.get("sp-v2-files")?.size ?? 0).toBe(0);
    let done;
    sw.listeners.message({ data: { type: "save-now" }, waitUntil: (p) => { done = p; } });
    await done;
    await asked.settle();
    expect(sw.caches.stores.get("sp-v2-files").size).toBe(1);
  });

  it("in Chrome's engine, writes after a second of quiet", async () => {
    const desktopChrome = "Mozilla/5.0 (Macintosh) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36";
    const sw = boot(ok("code"), { userAgent: desktopChrome });
    const asked = await sw.fire(sw.request("/assets/a.js"));
    await quiet();
    await asked.settle();
    expect(sw.caches.stores.get("sp-v2-files").size).toBe(1);
  });
});
