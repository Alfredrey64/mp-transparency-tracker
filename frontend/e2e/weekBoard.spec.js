import { test, expect } from "@playwright/test";

// The front page's "this week" board: a few votes, bills and declarations, one plain line each.
const WEEK = {
  from: "2026-12-14", to: "2026-12-16",
  divisions: [
    { id: 901, date: "2026-12-16", title: "Opposition day: Rail fares", aye: 100, no: 300 },
    { id: 902, date: "2026-12-15", title: "Water Bill: Third Reading", aye: 320, no: 80 },
  ],
};
const TABLES = {
  bills: [{ bill_id: 1, short_title: "Sporting Test Act", long_title: "A test.", current_stage: "Royal Assent", current_house: "Unassigned", is_act: true, is_defeated: false, last_updated: "2026-12-15T10:00:00" }],
  financial_interests: [{ id: 5, politician_id: 7, donor_name: "Example Ltd", value_amount: 12000, category: "Gifts", date_registered: new Date(Date.now() - 3 * 86400e3).toISOString().slice(0, 10), source_url: null }],
  politicians: [{ id: 7, name: "Alex Example", party_colour: "0087DC", thumbnail_url: null }],
};
const data = (page) => page.route("**/127.0.0.1:54321/**", (route) => {
  const table = new URL(route.request().url()).pathname.split("/").pop();
  return route.fulfill({ json: TABLES[table] ?? [], headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*" } });
});

test("shows the week's votes, bills and money, and a vote opens its box", async ({ page }) => {
  await data(page);
  await page.route("**/api/week", (r) => r.fulfill({ json: WEEK }));
  await page.goto("/");
  const board = page.locator(".wb-section");
  await expect(board.getByRole("heading", { level: 2 })).toHaveText(/voting week|This week in Parliament/);
  const votes = board.getByRole("region", { name: "How MPs voted" });
  await expect(votes.getByRole("button")).toHaveCount(2);
  await expect(votes.getByText("Rejected")).toBeVisible();
  await expect(board.getByRole("region", { name: "Laws on the move" })).toContainText("Sporting Test Act");
  await expect(board.getByRole("region", { name: "Money declared" })).toContainText("£12,000");
  await votes.getByRole("button").first().click();
  await expect(page.getByRole("dialog")).toContainText("MPs voted for this");
});

test("says so when the votes cannot be read, and keeps the rest", async ({ page }) => {
  await data(page);
  await page.route("**/api/week", (r) => r.fulfill({ status: 502, json: { error: "x" } }));
  await page.goto("/");
  await expect(page.getByRole("region", { name: "How MPs voted" })).toContainText("This could not be read just now.");
  await expect(page.getByRole("region", { name: "Money declared" })).toContainText("£12,000");
});
