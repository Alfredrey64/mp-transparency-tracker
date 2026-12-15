import { test, expect } from "@playwright/test";

// How government funding works: the route picker, the NHS weights and the Barnett calculator. The data service is refused; everything here is in the page itself.
test.beforeEach(async ({ page }) => { await page.route("**/127.0.0.1:54321/**", (route) => route.abort()); });

for (const [label, size] of [["desktop", { width: 1280, height: 900 }], ["phone", { width: 375, height: 800 }]]) {
  test(`pick a route, read the NHS weights and try the Barnett formula (${label})`, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto("/fundingFlow");
    const routes = page.getByRole("group", { name: "Pick where the money is going" });
    await expect(routes.getByRole("button", { name: "The NHS in England" })).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".ffl-stage")).toHaveCount(4);
    await expect(page.locator(".ffl-pipe")).toContainText("integrated care board");
    await routes.getByRole("button", { name: "Schools in England" }).click();
    await expect(routes.getByRole("button", { name: "Schools in England" })).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".ffl-pipe")).toContainText("£50.9bn");
    await routes.getByRole("button", { name: "Pensions and benefits" }).click();
    await expect(page.locator(".ffl-stage")).toHaveCount(3);

    // The weights add up, and a part can be pressed to read about it.
    const need = page.getByRole("group", { name: /Inside the health-need part/ });
    await need.scrollIntoViewIfNeeded();
    const shares = (await need.locator("b").allTextContents()).map((t) => Number.parseFloat(t));
    expect(Math.round(shares.reduce((a, b) => a + b, 0) * 10) / 10).toBe(100);
    await need.getByRole("button", { name: /Maternity/ }).click();
    await expect(page.locator(".ffl-need-text")).toContainText("Maternity");

    // The calculator reproduces the Treasury's worked example: £100m at 100% comparability, with each nation's share and factors.
    const calc = page.locator(".ffl-bar");
    await calc.scrollIntoViewIfNeeded();
    await expect(calc).toContainText("+£9.52m");
    await expect(calc).toContainText("+£5.76m");
    await expect(calc).toContainText("+£4.03m");
    await calc.getByLabel(/changes spending/).fill("-50");
    await expect(calc).toContainText("-£4.76m");
    await calc.getByLabel(/How far that service/).selectOption({ label: "Not at all (0%): spending that benefits the whole UK" });
    await expect(calc).toContainText("£0.00m");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });
}
