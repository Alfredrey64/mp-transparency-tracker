import { test, expect } from "@playwright/test";

// A council on the map of mayors opens to show who runs it and its MPs, and closes again when the reader moves to another area.
test("a council under a mayor opens with its seats and MPs", async ({ page }) => {
  await page.goto("/mayors");
  await page.locator(".mym-list button", { hasText: "North East" }).click();
  const tag = page.locator(".mym-councils button", { hasText: "Gateshead" });
  await tag.click();
  await expect(tag).toHaveAttribute("aria-expanded", "true");
  const panel = page.getByRole("region", { name: "Gateshead council and MPs" });
  await expect(panel.getByText("Who runs it")).toBeVisible();
  await expect(panel.locator(".cpan-mps a").first()).toHaveAttribute("href", /#\/(mp|constituency)\//);
  await expect(panel.getByRole("link", { name: "Wards, councillors and past results" })).toHaveAttribute("href", "#/councils/E08000037");
  await page.locator(".mym-list button", { hasText: "London" }).click();
  await expect(panel).toHaveCount(0);
});

test("the council panel can be closed", async ({ page }) => {
  await page.goto("/mayors");
  await page.locator(".mym-list button", { hasText: "South Yorkshire" }).click();
  await page.locator(".mym-councils button", { hasText: "Sheffield" }).click();
  await page.getByRole("button", { name: "Close Sheffield" }).click();
  await expect(page.locator(".cpan")).toHaveCount(0);
});
