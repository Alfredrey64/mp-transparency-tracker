import { describe, expect, it, vi } from "vitest";
import { installChunkReload, isStaleFileError, isNewVersion, clearSavedFiles, reloadForUpdate } from "./chunkReload";

const tick = () => new Promise((r) => setTimeout(r, 0));
const settle = async () => { for (let i = 0; i < 6; i++) await tick(); };

const OLD = "/assets/index-old.js";
const served = (src) => async () => ({ ok: true, text: async () => `<script type="module" crossorigin src="${src}"></script>` });
const page = (fetch) => ({ document: { querySelector: () => ({ getAttribute: () => OLD }) }, fetch, location: { reload: vi.fn() } });

// `published` is what the server is serving: a newer file name means there has been a publish since the page was opened.
function setup({ stored = null, published = "/assets/index-new.js" } = {}) {
  const listeners = {};
  const win = { ...page(served(published)), addEventListener: (n, f) => { listeners[n] = f; }, removeEventListener: vi.fn() };
  const data = new Map(stored ? [["sp-reloaded-for-update", stored]] : []);
  const storage = { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v), removeItem: (k) => data.delete(k) };
  const stop = installChunkReload(win, storage);
  return { win, listeners, reject: (reason) => listeners.unhandledrejection({ reason }), fire: () => listeners["vite:preloadError"]({}), stop };
}

describe("a file that fails in the background", () => {
  it("reloads once when a newer version has been published", async () => {
    const { win, fire, stop } = setup();
    fire();
    fire();
    await settle();
    expect(win.location.reload).toHaveBeenCalledTimes(1);
    stop();
  });

  it("leaves the page alone when the site has not changed: a dropped connection is not a reason to reload", async () => {
    const { win, fire, reject, stop } = setup({ published: OLD });
    fire();
    reject(new TypeError("Importing a module script failed."));
    await settle();
    expect(win.location.reload).not.toHaveBeenCalled();
    stop();
  });

  it("never reloads once the reader has started going somewhere else, which also drops files on their way", async () => {
    const { win, listeners, fire, stop } = setup();
    listeners.beforeunload();
    fire();
    await settle();
    expect(win.location.reload).not.toHaveBeenCalled();
    expect(reloadForUpdate(win, { getItem: () => null, setItem: () => {} })).toBe(false);
    listeners.pageshow();
    fire();
    await settle();
    expect(win.location.reload).toHaveBeenCalledTimes(1);
    stop();
  });

  it("does not reload if storage already says it just did", async () => {
    const { win, fire, stop } = setup({ stored: "1" });
    fire();
    await settle();
    expect(win.location.reload).not.toHaveBeenCalled();
    stop();
  });

  it("ignores rejections that are nothing to do with files", async () => {
    const { win, reject, stop } = setup();
    reject(new Error("something else"));
    await settle();
    expect(win.location.reload).not.toHaveBeenCalled();
    reject(new TypeError("'text/html' is not a valid JavaScript MIME type."));
    await settle();
    expect(win.location.reload).toHaveBeenCalledTimes(1);
    stop();
  });
});

describe("isNewVersion", () => {
  it("is only true when the server's page names a different first script", async () => {
    await expect(isNewVersion(page(served("/assets/index-new.js")))).resolves.toBe(true);
    await expect(isNewVersion(page(served(OLD)))).resolves.toBe(false);
  });
  it("says no when it cannot tell", async () => {
    await expect(isNewVersion(page(async () => { throw new TypeError("offline"); }))).resolves.toBe(false);
    await expect(isNewVersion(page(async () => ({ ok: false })))).resolves.toBe(false);
    await expect(isNewVersion(page(async () => ({ ok: true, text: async () => "<html>a holding page</html>" })))).resolves.toBe(false);
    await expect(isNewVersion({})).resolves.toBe(false);
  });
});

describe("isStaleFileError", () => {
  it("recognises how each browser words a script that has been replaced", () => {
    for (const m of [
      "Failed to fetch dynamically imported module: https://x.test/assets/a-1.js",
      "'text/html' is not a valid JavaScript MIME type.",
      "error loading dynamically imported module",
      "Importing a module script failed.",
      "Unable to preload CSS for /assets/a.css",
    ]) expect(isStaleFileError(new TypeError(m))).toBe(true);
  });
  it("leaves real bugs alone", () => {
    expect(isStaleFileError(new TypeError("Cannot read properties of undefined (reading 'map')"))).toBe(false);
    expect(isStaleFileError(null)).toBe(false);
  });
});

describe("clearSavedFiles and reloadForUpdate", () => {
  it("forgets the service worker and every saved copy before reloading", async () => {
    const unregister = vi.fn();
    const del = vi.fn();
    const win = {
      navigator: { serviceWorker: { getRegistrations: async () => [{ unregister }] } },
      caches: { keys: async () => ["a", "b"], delete: del },
      location: { reload: vi.fn() },
    };
    const data = new Map();
    const storage = { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) };
    expect(reloadForUpdate(win, storage)).toBe(true);
    await tick(); await tick(); await tick();
    expect(unregister).toHaveBeenCalled();
    expect(del).toHaveBeenCalledTimes(2);
    expect(win.location.reload).toHaveBeenCalledTimes(1);
    expect(reloadForUpdate(win, storage)).toBe(false);
  });
  it("copes with a browser that has neither", async () => {
    await expect(clearSavedFiles({})).resolves.toBeUndefined();
  });
});

describe("with no connection", () => {
  const storage = () => { const data = new Map(); return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) }; };
  const saved = (extra) => {
    const unregister = vi.fn();
    const del = vi.fn();
    return { unregister, del, win: { navigator: { serviceWorker: { getRegistrations: async () => [{ unregister }] } }, caches: { keys: async () => ["a"], delete: del }, location: { reload: vi.fn() }, ...extra } };
  };

  it("keeps the saved copies and does not reload when the browser says it is offline", async () => {
    const { win, unregister, del } = saved();
    win.navigator.onLine = false;
    expect(reloadForUpdate(win, storage())).toBe(false);
    await clearSavedFiles(win);
    expect(win.location.reload).not.toHaveBeenCalled();
    expect(unregister).not.toHaveBeenCalled();
    expect(del).not.toHaveBeenCalled();
  });

  it("keeps the saved copies when the site cannot be reached, even if the browser thinks it is online", async () => {
    const { win, unregister, del } = saved({ fetch: async () => { throw new TypeError("Failed to fetch"); } });
    await clearSavedFiles(win);
    expect(unregister).not.toHaveBeenCalled();
    expect(del).not.toHaveBeenCalled();
  });

  it("clears them when the site answers", async () => {
    const { win, del } = saved({ fetch: async () => ({ ok: true }) });
    await clearSavedFiles(win);
    expect(del).toHaveBeenCalled();
  });
});
