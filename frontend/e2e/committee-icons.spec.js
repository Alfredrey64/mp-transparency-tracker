import { test, expect } from "@playwright/test";

// The database is stood in for by a few committees whose names between them draw a spread of the pictures.
const NAMES = ["Treasury Committee", "Defence Committee", "Health and Social Care Committee", "Education Committee", "Transport Committee", "Justice Committee", "Petitions Committee", "Science, Innovation and Technology Committee", "Environment, Food and Rural Affairs Committee", "Business and Trade Committee", "Backbench Business Committee"];
const ROWS = NAMES.map((name, i) => ({ id: i + 1, name, category: "Select", house: "Commons", purpose: "Checks the work of government.", members: [] }));

// Every committee picture has to sit in the middle of its coloured square: a picture drawn low or to one side on the 24 by 24 grid shows up as a crooked square.
test("committee pictures sit in the middle of their squares", async ({ page }) => {
  await page.route("**/127.0.0.1:54321/**", (route) => route.fulfill({ json: route.request().url().includes("/committees") ? ROWS : [], headers: { "access-control-allow-origin": "*" } }));
  await page.goto("/committees");
  await expect(page.locator(".cm-ico svg")).toHaveCount(NAMES.length, { timeout: 20000 });
  const off = await page.evaluate(() => [...document.querySelectorAll(".cm-ico svg")].map((svg) => {
    const box = svg.querySelector("path").getBBox();
    return [svg.dataset.drawing, Math.abs(box.x + box.width / 2 - 12), Math.abs(box.y + box.height / 2 - 12)];
  }).filter(([, x, y]) => x > 0.5 || y > 0.5));
  expect(off).toEqual([]);
});
