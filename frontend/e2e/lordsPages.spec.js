import { test, expect } from "@playwright/test";

test("the peerages page colours one dot for each member and picks a group out", async ({ page }) => {
  await page.goto("/honours");
  const house = page.locator(".hn-house");
  const dots = house.locator("circle");
  await expect(dots.first()).toBeAttached();
  const total = Number(await house.locator(".hn-head b").textContent());
  expect(total).toBeGreaterThan(700);
  await expect(dots).toHaveCount(total);
  await house.getByRole("button", { name: "Women and men" }).click();
  await expect(house.locator(".hn-head")).toContainText("are women");
  await house.getByRole("button", { name: /^Women \d/ }).click();
  await expect(house.locator("circle[data-off]")).not.toHaveCount(0);
  await page.getByRole("button", { name: "As a bishop" }).click();
  await expect(page.locator(".hn-line li")).toHaveCount(2);
});

for (const width of [1280, 390]) {
  test(`the peers' votes page draws the chosen vote and lists the others, at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/lordsVotes");
    const spot = page.locator(".lv-spot");
    const dots = spot.locator(".lv-chamber circle");
    await expect(dots.first()).toBeAttached();
    const scores = await spot.locator(".lv-score b").allTextContents();
    await spot.getByRole("button", { name: "Heaviest defeat" }).click();
    await expect(spot.locator(".lv-verdict")).toContainText("The government lost by");
    await spot.getByRole("button", { name: "What was this vote about?" }).click();
    await expect(spot.locator(".lv-detail")).toBeVisible();
    expect(scores).toHaveLength(2);
    await page.getByRole("button", { name: /^Newest \d/ }).click();
    await expect(page.locator(".lv-list > li")).toHaveCount(5);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  });
}
