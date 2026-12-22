import { test, expect } from "@playwright/test";

// The "who gave to which party" picture: a kind of donor and a party can each be opened to see who is behind it.
const gift = (id, party_name, donor_name, donor_status, value) => ({ id, party_name, donor_name, donor_status, value, donation_type: "Cash", accepted_date: "2026-09-01", received_date: "2026-09-01", ec_ref: `C${id}`, company_registration_number: null });
const rows = [gift(1, "Labour Party", "Ann Example", "Individual", 60000), gift(2, "Labour Party", "Workers Union", "Trade Union", 40000), gift(3, "Conservative and Unionist Party", "Widgets Ltd", "Company", 50000)];

test.use({ serviceWorkers: "block" });
test.beforeEach(async ({ page }) => {
  await page.route("**/127.0.0.1:54321/**", (r) => r.fulfill({ status: 200, contentType: "application/json", body: r.request().url().includes("/party_donations") ? JSON.stringify(rows) : "[]" }));
});

for (const size of [{ width: 1280, height: 900 }, { width: 390, height: 700 }]) {
  test(`a kind of donor and a party can each be opened and closed, ${size.width} wide`, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto("/partyFinances");
    for (const [list, name, inside] of [["Kind of donor", /Individual people/, "Ann Example"], ["Party", /Conservative/, "Widgets Ltd"]]) {
      const label = page.getByRole("list", { name: list, exact: true }).getByRole("button", { name });
      await label.click();
      const box = page.getByRole("dialog");
      await expect(box).toContainText(inside);
      await page.keyboard.press("Escape");
      await expect(box).toHaveCount(0);
      await expect(label).toBeFocused();
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  });
}
