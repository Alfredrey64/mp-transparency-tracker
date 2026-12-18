import { test, expect } from "@playwright/test";

// The four figures at the top of "What changed this week" must follow the 7, 14 and 30 day buttons every time, including a window with none (the figure reads 0, not what the last window left behind)
// and a window with more declared interests than the list shows (the figure counts them all; the list shows the biggest 12). The rows are made up here and answered in place of the database.
const daysAgo = (n) => new Date(Date.now() - n * 86400000).toISOString().slice(0, 10);
const entry = (id, ago) => ({ id, politician_id: 1, donor_name: `Acme Holdings ${id} Ltd`, value_amount: 1000 + id, category: "Donations and other support", date_registered: daysAgo(ago), source_url: null });
// none in the last 7 days; 15 between 8 and 14 days ago; 3 more between 15 and 30 days ago
const ROWS = [...Array.from({ length: 15 }, (_, i) => entry(i + 1, 10)), ...Array.from({ length: 3 }, (_, i) => entry(100 + i, 25))];

test("the declared-interests figure follows the window, reads 0 when there are none, and counts every entry", async ({ page }) => {
  await page.route("**/127.0.0.1:54321/**", (route) => {
    const url = route.request().url();
    const body = url.includes("/financial_interests") ? ROWS : url.includes("/politicians") ? [{ id: 1, name: "Test Member", party: "Labour", party_colour: "d50000" }] : [];
    return route.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*", "content-range": "0-0/1" }, body: JSON.stringify(body) });
  });
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/thisWeek");
  const money = page.locator(".ct-tiles li").nth(2).locator(".ct-n");
  const total = page.locator(".ct-sentence b").first();
  const pick = (label) => page.locator(".tw-window button", { hasText: label }).click();
  await expect(page.locator(".ct-tiles")).toBeVisible({ timeout: 30000 });
  await expect(money).toHaveText("0", { timeout: 5000 });
  await pick("30 days"); await expect(money).toHaveText("18", { timeout: 5000 });
  await pick("14 days"); await expect(money).toHaveText("15", { timeout: 5000 });
  await pick("7 days"); await expect(money).toHaveText("0", { timeout: 5000 });
  // pressed quickly, one after another, the last choice is what stays
  await pick("30 days"); await pick("14 days"); await pick("7 days"); await pick("30 days");
  await expect(money).toHaveText("18", { timeout: 5000 });
  await pick("7 days");
  await expect(money).toHaveText("0", { timeout: 5000 });
  await expect(total).toHaveText("0");
  // the list says it shows the biggest, when the figure is more than the list
  await pick("14 days");
  await page.locator(".ct-tiles li").nth(2).locator("button").click();
  await expect(page.locator(".tw-note", { hasText: "12 biggest of the 15" })).toBeVisible();
});

test("the figures still end on their true values when the browser draws no animation frames", async ({ page }) => {
  await page.route("**/127.0.0.1:54321/**", (route) => {
    const url = route.request().url();
    const body = url.includes("/financial_interests") ? ROWS : url.includes("/politicians") ? [{ id: 1, name: "Test Member", party: "Labour", party_colour: "d50000" }] : [];
    return route.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*", "content-range": "0-0/1" }, body: JSON.stringify(body) });
  });
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/thisWeek");
  await expect(page.locator(".ct-tiles")).toBeVisible({ timeout: 30000 });
  await page.waitForTimeout(1800);
  // from here on no animation frame is ever drawn, as in a tab that is hidden or very busy
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  await page.locator(".tw-window button", { hasText: "30 days" }).click();
  await expect(page.locator(".ct-tiles li").nth(2).locator(".ct-n")).toHaveText("18", { timeout: 6000 });
  await expect(page.locator(".ct-sentence b").first()).toHaveText("18", { timeout: 6000 });
});
