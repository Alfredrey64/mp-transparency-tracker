import { test, expect } from "@playwright/test";

// A profile with a long register: the list is folded so what follows is not a long scroll away. On a wide screen it ends level with the "Funding by Sector" card beside it;
// on a phone it shows the latest five. Nothing is lost: opening it shows every entry. The member and their entries are made up and answered here.
const MP = { id: 999001, parliament_member_id: 999001, name: "Test Member", party: "Labour", party_colour: "d50000", constituency: "Testford", membership_start_date: "2015-05-07", thumbnail_url: null };
const ENTRIES = Array.from({ length: 30 }, (_, i) => ({ id: i + 1, politician_id: MP.id, category: "Donations and other support (including loans) for activities as an MP", summary: `Unite the Union, entry ${i + 1}`, donor_name: "Unite the Union", value_amount: 1000 + i, date_registered: `2026-0${9 - Math.floor(i / 4)}-10`, source_url: `https://example.org/${i + 1}`, detail: null }));

async function open(page) {
  await page.route("**/127.0.0.1:54321/**", (route) => {
    const request = route.request();
    const url = request.url();
    const one = /pgrst\.object/.test(request.headers().accept ?? "");
    const body = url.includes("/politicians") ? (one ? MP : [MP]) : url.includes("/financial_interests") ? ENTRIES : [];
    return route.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*", "content-range": "0-0/1" }, body: JSON.stringify(body) });
  });
  await page.goto(`/mp/${MP.id}`);
  const button = page.getByRole("button", { name: "Show all 30 entries" });
  await expect(button).toBeVisible({ timeout: 25000 });
  return button;
}
const reachable = (page) => page.locator(".fold-list").first().evaluate((list) => [...list.children].filter((c) => !c.inert).length);

test("on a wide screen the list ends level with the Funding by Sector card, and opens in full", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const button = await open(page);
  const card = page.locator(".pg-cell", { hasText: "Funding by Sector" }).locator(".pg-slot");
  await expect(card).toBeVisible();
  await expect.poll(async () => { const b = await button.boundingBox(); const c = await card.boundingBox(); return Math.abs(b.y + b.height - (c.y + c.height)); }, { timeout: 10000 }).toBeLessThanOrEqual(2);
  expect(await reachable(page)).toBeLessThan(30);
  await button.click();
  expect(await reachable(page)).toBe(30);
  await page.getByRole("button", { name: "Show fewer" }).click();
  await expect(button).toBeVisible();
});

test("on a phone the list shows the latest five until it is opened", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const button = await open(page);
  await expect.poll(() => reachable(page)).toBe(5);
  await button.click();
  expect(await reachable(page)).toBe(30);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), "no sideways scroll").toBe(true);
});
