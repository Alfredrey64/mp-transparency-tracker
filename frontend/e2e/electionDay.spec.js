import { test, expect } from "@playwright/test";

// Next election day: the countdown, the key dates and a panel for each nation. Nothing here names a year, so it keeps passing as the page moves on to later elections.
test("shows the countdown and the dates to act by, and changes nation when asked", async ({ page }) => {
  await page.goto("/electionDay");
  await expect(page.locator(".ed-hero")).toContainText(/polling day/);
  await expect(page.locator(".ed-road li")).toHaveCount(4);
  const nations = page.locator(".ed-nation");
  const last = nations.last();
  const name = await last.locator("strong").innerText();
  await last.click();
  await expect(last).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("heading", { name: `How you vote in ${name}` })).toBeVisible();
});
