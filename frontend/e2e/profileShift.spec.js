import { test, expect } from "@playwright/test";

// A profile page must not jump as its parts arrive: the "what this means" box under the declared total keeps its room while the benchmarks file loads, and the Trips abroad card (a minister's)
// comes last but one so nothing important sits below it. The member is a real minister whose profile answers are made up here. The limit is well under the 0.1 "good" mark.
const me = { id: 420, parliament_member_id: 420, name: "Yvette Cooper", party: "Labour", party_colour: "d50000", constituency: "Testford", thumbnail_url: "/portraits/420.webp", membership_start_date: "2010-05-06" };

test("a minister's profile settles without jumping", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.route("**/127.0.0.1:54321/**", (route) => {
    const one = /pgrst\.object/.test(route.request().headers().accept ?? "");
    const body = route.request().url().includes("/politicians") ? (one ? me : [me]) : [];
    return route.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*", "content-range": "0-0/1" }, body: JSON.stringify(body) });
  });
  await page.addInitScript(() => {
    window.__shift = 0;
    new PerformanceObserver((list) => list.getEntries().forEach((e) => { if (!e.hadRecentInput) window.__shift += e.value; })).observe({ type: "layout-shift", buffered: true });
  });
  await page.goto("/mp/420");
  await expect(page.getByText("Trips abroad").first()).toBeVisible({ timeout: 30000 });
  await page.waitForTimeout(2500);
  const shift = await page.evaluate(() => window.__shift);
  expect(shift, `layout shift ${shift.toFixed(3)}`).toBeLessThan(0.03);
});
