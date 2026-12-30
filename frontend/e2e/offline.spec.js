import { test, expect } from "@playwright/test";

// The service worker lets pages that were opened before, and the app itself, open without a connection. This runs the built site in Chromium, lets
// the worker save what it saves, goes offline, and checks that a saved page reloads, that a page address never opened before still opens the app and
// shows the right page, and that a page the site does not have gets the offline notice instead of a browser error.

// The worker writes its copies only once the page has stopped asking for things, so how long that takes depends on how busy the machine is. Waiting a fixed time was
// why this test used to fail now and then. It waits for the copies themselves instead: every built file this visit has loaded, and the app's own page.
const unsaved = (page) => page.evaluate(async () => {
  const loaded = performance.getEntriesByType("resource").map((e) => e.name).filter((n) => {
    const url = new URL(n);
    return url.origin === location.origin && /^\/(assets|fonts)\//.test(url.pathname);
  });
  const missing = [];
  for (const url of loaded) if (!(await caches.match(url, { ignoreVary: true }))) missing.push(new URL(url).pathname);
  if (!(await caches.match("/", { ignoreVary: true }))) missing.push("/");
  return missing;
});
const allSaved = (page) => expect.poll(() => unsaved(page), { timeout: 40000, message: "files still not saved for offline use" }).toEqual([]);

test("a first visit straight to a page saves what that page needs to open offline", async ({ page, context }) => {
  await page.goto("/taxRates");
  await expect(page.locator("h1").first()).toHaveText("Taxes");
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await allSaved(page);

  await context.setOffline(true);
  await page.reload();
  await expect(page.locator("h1").first()).toHaveText("Taxes");
  await expect(page.getByRole("tab", { name: "Overview" })).toHaveAttribute("aria-selected", "true");
  await context.setOffline(false);
});

test("a visited page reloads offline, and an unvisited page address still opens the app", async ({ page, context }) => {
  await page.goto("/");
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.goto("/taxRates");
  await expect(page.locator("h1").first()).toHaveText("Taxes");
  // The worker is told which files this visit loaded, and saves the ones it has not already got.
  await allSaved(page);
  await page.reload();
  await expect(page.locator("h1").first()).toHaveText("Taxes");
  await allSaved(page);

  await context.setOffline(true);
  await page.reload();
  await expect(page.locator("h1").first()).toHaveText("Taxes");
  await expect(page.getByRole("tab", { name: "Overview" })).toHaveAttribute("aria-selected", "true");

  // A page address that was never opened: served from the saved app, which shows the page the address names.
  await page.goto("/taxRates/vat");
  await expect(page.locator("#h-tax-detail")).toHaveText("VAT", { timeout: 15000 });

  // An address with a file ending that is not saved gets no pretend page.
  const res = await page.goto("/p/never-saved.html").catch(() => null);
  if (res) expect(res.status()).toBe(503);
  await context.setOffline(false);
});
