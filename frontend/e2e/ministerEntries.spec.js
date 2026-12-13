import { test, expect } from "@playwright/test";
import fs from "node:fs";

// Every entry on the ministers' list can be pressed for a box saying what it is. The minister is taken from the saved list, so this keeps working when the list changes.
const data = JSON.parse(fs.readFileSync("src/data/ministersInterests.json", "utf8"));
const minister = data.ministers.find((m) => m.interests.unions?.some((l) => l === "Member, GMB"));
test.beforeEach(async ({ page }) => { await page.route("**/127.0.0.1:54321/**", (r) => r.abort()); });

for (const width of [1280, 390]) {
  test(`an entry opens a box about the organisation, at ${width}px`, async ({ page }) => {
    test.skip(!minister, "no minister lists the GMB at the moment");
    await page.setViewportSize({ width, height: 850 });
    await page.goto("/ministersInterests");
    await page.getByRole("button", { name: new RegExp(minister.name) }).first().click();
    const entry = page.getByRole("button", { name: "Member, GMB" }).first();
    await entry.click();
    const box = page.getByRole("dialog", { name: "Member, GMB" });
    await expect(box).toContainText("About GMB");
    await expect(box).toContainText("trade union");
    await expect(box).toContainText("not evidence of influence");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), "no sideways scroll").toBe(true);
    await page.keyboard.press("Escape");
    await expect(box).toHaveCount(0);
    await expect(entry).toBeFocused();
  });
}
