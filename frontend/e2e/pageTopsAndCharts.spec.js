import { test, expect } from "@playwright/test";

// The tops of the paid lobbyists and ministers' meetings pages, the departments pie and its "growing and squeezed" chart, and the peerages page in the House of Lords menu group.

test("the lobbyists page opens with a sentence carrying its numbers, not a row of boxes", async ({ page }) => {
  await page.goto("/lobbyingRegister");
  await expect(page.getByRole("heading", { name: "The register of consultant lobbyists" })).toBeVisible();
  await expect(page.getByRole("region", { name: "At a glance" })).toHaveCount(0);
  const lead = page.getByRole("region", { name: "The register in brief" });
  await expect(lead).toContainText("Since 2014");
  await expect(lead).toContainText("are on it today");
  await expect(page.locator(".lrc-grid > .lrc")).toHaveCount(5);
});

test("the ministers' meetings page leads with one figure and its facts", async ({ page }) => {
  await page.goto("/ministerialMeetings");
  const glance = page.getByRole("region", { name: "At a glance" });
  await expect(glance).toContainText("declared meetings");
  await expect(glance).toContainText("ministers");
  await expect(glance).toContainText("departments");
  await expect(page.getByRole("region", { name: "How to read this page" })).toContainText("Check the dates");
  // Forty at a time, so the page stays quick however many there are.
  await expect(page.locator(".mm-item")).toHaveCount(40);
  await page.getByRole("button", { name: /^Show 40 more/ }).click();
  await expect(page.locator(".mm-item")).toHaveCount(80);
});

test("the ministers' meetings page also shows the trips abroad and what they cost, and they can be searched and put in order of cost", async ({ page }) => {
  await page.goto("/ministerialMeetings");
  await page.getByRole("button", { name: "Trips abroad" }).click();
  const glance = page.getByRole("region", { name: "At a glance" });
  await expect(glance).toContainText("spent on ministers' trips abroad", { timeout: 20000 });
  await expect(glance).toContainText("on RAF and chartered flights");
  await expect(page.getByText("ministers' trips abroad: where they went")).toBeVisible();
  await expect(page.locator(".mm-item").first()).toBeVisible();
  const cost = async (n) => Number((await page.locator(".mm-item").nth(n).locator("h3 + span").innerText()).replace(/[£,]/g, ""));
  await page.getByRole("button", { name: "Most expensive first" }).click();
  expect(await cost(0)).toBeGreaterThanOrEqual(await cost(1));
  expect(await cost(1)).toBeGreaterThanOrEqual(await cost(2));
  await page.getByLabel("Search trips").fill("Washington");
  await expect(page.getByText(/^Showing \d+ of \d+ trips, costing/)).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await page.getByRole("button", { name: /^RAF or chartered flight/ }).click();
  await expect(page.getByText(/^Showing \d+ of \d+ trips, costing/)).toBeVisible();
  await page.getByRole("button", { name: "Meetings", exact: true }).click();
  await expect(page.getByRole("region", { name: "At a glance" })).toContainText("declared meetings");
});

test("the departments page has a pie whose slices open, and a chart of who is growing and who is squeezed", async ({ page }) => {
  await page.goto("/departments");
  const pie = page.locator(".sp");
  await expect(pie.getByText("Share of planned departmental spending in 2028-29")).toBeVisible();
  const health = pie.getByRole("button", { name: /^Health/ });
  await expect(health).toHaveAttribute("aria-expanded", "false");
  await health.click();
  await expect(health).toHaveAttribute("aria-expanded", "true");
  await expect(pie.getByText(/2025-26, .* in 2028-29: up/)).toBeVisible();
  const chart = page.locator(".cb");
  await expect(chart.getByRole("heading", { name: "Growing" })).toBeVisible();
  await expect(chart.getByRole("heading", { name: "Squeezed" })).toBeVisible();
  await expect(chart.locator("li")).toHaveCount(6);
});

test("the peerages page sits in the House of Lords group", async ({ page }) => {
  await page.goto("/honours");
  await expect(page.getByRole("heading", { name: /Peerages and honours/ }).first()).toBeVisible();
  await page.goto("/lords");
  await expect(page.getByRole("link", { name: "Peerages" }).first()).toBeVisible();
});

test("a page whose figures never arrive says so after a while and offers to try again", async ({ page }) => {
  await page.clock.install();
  await page.route("**/127.0.0.1:54321/**", () => new Promise(() => {})); // the data service never answers
  await page.goto("/donors");
  await expect(page.locator(".loading-page")).toBeVisible();
  await expect(page.locator(".loading-slow[data-on]")).toHaveCount(0);
  await page.clock.fastForward(9500);
  await expect(page.locator(".loading-slow[data-on]")).toContainText("taking longer than usual");
  await page.clock.fastForward(11000);
  await expect(page.getByRole("button", { name: "Try again" })).toBeVisible();
});
