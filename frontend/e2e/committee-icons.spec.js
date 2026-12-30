import { test, expect } from "@playwright/test";

// Every committee picture has to sit in the middle of its coloured square: a picture drawn low or to one side on the 24 by 24 grid shows up as a crooked square.
test("committee pictures sit in the middle of their squares", async ({ page }) => {
  await page.goto("/committees");
  await page.locator(".cm-ico svg").first().waitFor({ state: "attached", timeout: 20000 });
  const off = await page.evaluate(() => [...document.querySelectorAll(".cm-ico svg")].map((svg) => {
    const box = svg.querySelector("path").getBBox();
    return [svg.dataset.drawing, Math.abs(box.x + box.width / 2 - 12), Math.abs(box.y + box.height / 2 - 12)];
  }).filter(([, x, y]) => x > 0.5 || y > 0.5));
  expect(off).toEqual([]);
});
