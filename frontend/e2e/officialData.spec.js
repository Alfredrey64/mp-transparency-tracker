import { test, expect } from "@playwright/test";

// The pages that show official data saved with the site: treaties on The UK abroad, the special advisers report, and the Charity Commission entries on the think tanks page.
// They read saved files, so nothing outside is called.

test("treaties: the list filters to open treaties and a card opens to show what Parliament recorded", async ({ page }) => {
  await page.goto("/foreignPolicy");
  await expect(page.getByRole("heading", { name: "Treaties before Parliament" })).toBeVisible({ timeout: 20000 });
  await expect(page.locator(".tr-list .bbx-card").first()).toBeVisible({ timeout: 20000 });
  const all = await page.locator(".tr-list .bbx-card").count();
  expect(all).toBeGreaterThan(5);
  await page.getByRole("button", { name: "Cleared", exact: true }).click();
  const cleared = await page.locator(".tr-list .bbx-card").count();
  expect(cleared).toBeLessThanOrEqual(all);
  await page.getByRole("button", { name: "All", exact: true }).click();
  const first = page.locator(".tr-list .bbx-head").first();
  await first.click();
  await expect(first).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator(".tr-steps").first()).toContainText("Laid before");
});

test("special advisers: search by name and filter by band narrow the list", async ({ page }) => {
  await page.goto("/specialAdvisers");
  await expect(page.getByRole("heading", { name: "Special advisers", level: 1 })).toBeVisible({ timeout: 20000 });
  const rows = page.locator(".adv-row");
  await expect(rows.first()).toBeVisible();
  const firstName = (await rows.first().locator(".adv-name").innerText()).trim();
  await page.getByRole("searchbox", { name: "Search advisers by name" }).fill(firstName);
  await expect(rows.first().locator(".adv-name")).toHaveText(firstName);
  await page.getByRole("searchbox", { name: "Search advisers by name" }).fill("zzzz-nobody");
  await expect(page.locator(".ac-empty")).toBeVisible();
  await page.getByRole("searchbox", { name: "Search advisers by name" }).fill("");
  await page.getByRole("button", { name: "Band 4" }).click();
  const bands = await page.locator(".adv-band b").allInnerTexts();
  expect(bands.length).toBeGreaterThan(0);
  expect(new Set(bands)).toEqual(new Set(["4"]));
});

test("special advisers: no sideways scroll on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/specialAdvisers");
  await expect(page.locator(".adv-row").first()).toBeVisible({ timeout: 20000 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("think tanks: a charity's register entry links to the Commission's own page", async ({ page }) => {
  await page.goto("/thinkTanks");
  const link = page.locator('a[href^="https://register-of-charities.charitycommission.gov.uk/"]').first();
  await expect(link).toBeAttached({ timeout: 20000 });
  await expect(page.locator("main")).toContainText("The register does not say who gave the money");
});

test("shares and investments: search a company, open it to see who declares it, and filter by House", async ({ page }) => {
  await page.goto("/shareholdings");
  await expect(page.getByRole("heading", { name: "Shares and investments", level: 1 })).toBeVisible({ timeout: 20000 });
  const search = page.getByRole("searchbox", { name: "Search companies" });
  await expect(search).toBeVisible({ timeout: 20000 });
  const tally = page.locator(".hx-tally");
  await expect(tally).toContainText("companies");
  await search.fill("zzzz-no-such-company");
  await expect(page.locator(".ac-empty")).toBeVisible();
  await search.fill("");
  const first = page.locator(".hx-head").first();
  await first.click();
  await expect(first).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator(".hx-people").first().locator("li").first()).toBeVisible();
  await page.getByRole("combobox", { name: "House" }).selectOption("C");
  await expect(page.locator(".hx-row .hxb-stat-who", { hasText: "peer" })).toHaveCount(0);
  await page.getByRole("button", { name: "By person" }).click();
  await expect(page.getByRole("searchbox", { name: "Search by name" })).toBeVisible();
});

test("shares and investments: no sideways scroll on a phone, and the two Houses' rules are stated", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/shareholdings");
  await expect(page.locator(".hx-row").first()).toBeVisible({ timeout: 20000 });
  await page.locator(".hx-head").first().click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await expect(page.locator("main")).toContainText("more than 15%");
  await expect(page.locator("main")).toContainText("£100,000");
});

test("pay and insecure work: minimum wage rates, zero-hours figures and the chart, with no sideways scroll on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/payWork");
  await expect(page.getByRole("heading", { name: "Pay and insecure work", level: 1 })).toBeVisible({ timeout: 20000 });
  await expect(page.locator("main")).toContainText("The minimum wage");
  await expect(page.locator("main")).toContainText("£12.71");
  await expect(page.locator("main")).toContainText("Zero-hours contracts");
  await expect(page.locator("main")).toContainText("1.25 million");
  await expect(page.locator("main svg[role='img']").first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("pay and insecure work: the pay calculator follows the age group and the hours", async ({ page }) => {
  await page.goto("/payWork");
  const slip = page.locator(".pw-slip");
  await slip.scrollIntoViewIfNeeded();
  await expect(slip.locator(".pw-slip-out")).toContainText("£476.63");
  await slip.getByRole("button", { name: "18 to 20" }).click();
  await expect(slip.locator(".pw-slip-out")).toContainText("£406.88");
  await slip.locator("input[type=range]").fill("20");
  await expect(slip.locator(".pw-slip-out")).toContainText("£217.00");
  await expect(page.locator(".pw-board")).toContainText("1 worker in 28");
});

test("shares and investments: a company bar opens in place to show who declares it, and the pictures are drawn", async ({ page }) => {
  await page.goto("/shareholdings");
  await expect(page.locator(".hxs canvas")).toBeVisible({ timeout: 20000 });
  await expect(page.locator(".hxs-hole").first()).toContainText("MPs");
  await page.locator(".hxs-tabs").getByRole("button", { name: "By party" }).click();
  await expect(page.locator(".hxs")).toHaveAttribute("data-mode", "party");
  await expect(page.locator(".hxs-party").first()).toBeVisible();
  await expect(page.locator(".hxs-latest li")).toHaveCount(4);
  await expect(page.locator(".hxb-reason")).toHaveCount(2);
  await expect(page.locator(".hxb-industries button").first()).toBeAttached();
  await expect(page.locator(".hxb-top button").first()).toBeAttached();
  await expect(page.locator(".hxa-gates")).toBeAttached();
  await expect(page.locator(".hxa-spread li")).toHaveCount(6);
  const bar = page.locator(".hxa-race button").first();
  await bar.scrollIntoViewIfNeeded();
  await bar.click();
  await expect(page.locator(".hxa-race .hx-people li").first()).toBeVisible();
  await expect(bar).toHaveAttribute("aria-expanded", "true");
  await page.locator(".hx-row").first().scrollIntoViewIfNeeded();
  await expect(page.locator(".hx-row").first()).toBeVisible();
});

test("shares and investments: pressing an industry sorts the list to it", async ({ page }) => {
  await page.goto("/shareholdings");
  const tile = page.locator(".hxb-industries button", { hasText: "Alcohol" });
  await tile.scrollIntoViewIfNeeded();
  await tile.click();
  await expect(page.locator(".hx-chips button[aria-pressed=true]")).toContainText("Alcohol");
  await expect(page.locator(".hx-tally")).toContainText("in Alcohol");
  await expect(page.locator(".hx-row").first()).toBeVisible();
});

// A name in "Shares and investments" opens a floating box saying what it is; Escape closes it and puts the focus back on the name.
test("a holding on a peer's profile opens a box about the company", async ({ page }) => {
  const PEER = 2496;
  const row = { id: PEER, name: "Baroness Test", party: "Crossbench", party_colour: "999999", peerage_type: "Life peer", membership_start_date: "2004-01-01", thumbnail_url: null, government_role: null };
  await page.route("**/127.0.0.1:54321/**", (r) => r.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(r.request().url().includes("/peers") ? [row] : []) }));
  await page.goto(`/#/lords/${PEER}`);
  const name = page.getByRole("button", { name: "Unilever plc" }).first();
  await expect(name).toBeVisible({ timeout: 20000 });
  await name.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Unilever plc");
  await expect(dialog).toContainText("Its industry");
  await expect(dialog).toContainText("written with AI help");
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(name).toBeFocused();
});
