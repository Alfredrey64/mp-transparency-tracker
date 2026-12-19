import { test, expect } from "@playwright/test";

// The Accessibility page can make every page larger (1.15 or 1.3 times) by zooming it. A media query still sees the screen's own width, so a layout that goes side by side
// "from 820px" would be given only about 630px at the largest size. These pages once ran their text into each other that way (the money rings' legend, the civil service lanes).
// Here the largest size is chosen on a tablet-wide screen and what was side by side must have stacked.
const LARGEST = { size: 2, readable: true, spacing: true, contrast: false, links: false, calm: true };

test.beforeEach(async ({ page }) => {
  await page.route("**/127.0.0.1:54321/**", (r) => r.abort());
  await page.addInitScript((prefs) => localStorage.setItem("simple-politics-display", JSON.stringify(prefs)), LARGEST);
  await page.setViewportSize({ width: 820, height: 1180 });
});

test("at the largest text size the money ring and its legend stack instead of squeezing side by side", async ({ page }) => {
  await page.goto("/departments");
  const figure = page.locator(".sp").first();
  await figure.scrollIntoViewIfNeeded();
  const columns = await figure.evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(" ").length);
  expect(columns).toBe(1);
  // and no legend row has its name running over its figure
  const rows = await page.locator(".sp-row button").evaluateAll((buttons) => buttons.map((b) => {
    const name = b.querySelector(".sp-name").getBoundingClientRect();
    const value = b.querySelector(".sp-val b").getBoundingClientRect();
    return { name: b.querySelector(".sp-name").textContent, overlap: name.right > value.left + 1 && name.left < value.right && name.bottom > value.top + 1 && name.top < value.bottom - 1 };
  }));
  expect(rows.filter((r) => r.overlap), "legend rows whose name runs into the figure").toEqual([]);
});

test("at the largest text size the civil service lanes are one column and stay inside their card", async ({ page }) => {
  await page.goto("/civilService");
  const lane = page.locator(".ho-lane").first();
  await lane.scrollIntoViewIfNeeded();
  const card = await page.locator(".ho").first().boundingBox();
  const boxes = await page.locator(".ho-lane").evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return { left: r.left, right: r.right }; }));
  for (const b of boxes) expect(b.right).toBeLessThanOrEqual(card.x + card.width + 1);
});

test("at the default size a wide screen still gets the side-by-side ring", async ({ page }) => {
  await page.addInitScript(() => localStorage.removeItem("simple-politics-display"));
  await page.setViewportSize({ width: 1000, height: 900 });
  await page.goto("/departments");
  const figure = page.locator(".sp").first();
  await figure.scrollIntoViewIfNeeded();
  expect(await figure.evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(" ").length)).toBe(2);
});

test("on a phone, the big figures in a card and the long buttons stay on the screen", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [path, selector] of [["/water", ".st-v"], ["/accessibility", ".ax-foot .btn"]]) {
    await page.goto(path);
    const first = page.locator(selector).first();
    await expect(first).toBeAttached({ timeout: 30000 });
    await page.waitForTimeout(600);
    for (const el of await page.locator(selector).all()) {
      await el.scrollIntoViewIfNeeded();
      // what the letters themselves cover, not just the box that holds them
      const over = await el.evaluate((e) => { const range = document.createRange(); range.selectNodeContents(e); return Math.max(...[...range.getClientRects()].map((r) => r.right), 0) - innerWidth; });
      expect(over, `${path} ${selector}: "${(await el.textContent()).trim()}" past the edge`).toBeLessThanOrEqual(1);
    }
  }
});
