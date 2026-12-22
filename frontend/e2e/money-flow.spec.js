import { test, expect } from "@playwright/test";

// The "where it comes from, where it goes" picture: pressing a label opens a plain-English account of that tax or that spending, and closing it puts you back.
test.beforeEach(async ({ page }) => {
  await page.route("**/127.0.0.1:54321/**", (r) => r.fulfill({ status: 200, contentType: "application/json", body: "[]" }));
});

for (const size of [{ width: 1280, height: 900 }, { width: 390, height: 700 }]) {
  test(`a tax and a kind of spending can each be opened and closed, ${size.width} wide`, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto("/taxRates/where");
    for (const [list, name, inside] of [["Money in", /VAT/, "How it is collected"], ["Money out", /Welfare/, "What it is"]]) {
      const label = page.getByRole("list", { name: list }).getByRole("button", { name });
      await label.click();
      const box = page.getByRole("dialog");
      await expect(box).toBeVisible();
      await expect(box).toContainText(inside);
      await expect(box.getByRole("link").first()).toHaveAttribute("href", /./);
      await page.keyboard.press("Escape");
      await expect(box).toHaveCount(0);
      await expect(label).toBeFocused();
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  });
}
