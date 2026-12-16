import { test, expect } from "@playwright/test";

// How government funding works: the page changes with the service chosen at the top. The data service is refused; everything here is in the page itself.
test.beforeEach(async ({ page }) => { await page.route("**/127.0.0.1:54321/**", (route) => route.abort()); });

for (const [label, size] of [["desktop", { width: 1280, height: 900 }], ["phone", { width: 375, height: 800 }]]) {
  test(`each service has its own route and pictures (${label})`, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto("/fundingFlow");
    const tiles = page.getByRole("group", { name: "Pick where the money is going" });
    await expect(tiles.getByRole("button")).toHaveCount(12);
    await expect(tiles.getByRole("button", { name: /The NHS in England/ })).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".ffl-pipe")).toContainText("integrated care board");
    await expect(page.getByRole("heading", { name: "The NHS pound, tier by tier" })).toBeVisible();
    await expect(page.locator(".ffd-cascade .ffd-node").first()).toBeVisible();

    // The NHS weights add up, and a part can be pressed to read about it.
    const need = page.getByRole("group", { name: /Inside the health-need part/ });
    await need.scrollIntoViewIfNeeded();
    const shares = (await need.locator("b").allTextContents()).map((t) => Number.parseFloat(t));
    expect(Math.round(shares.reduce((a, b) => a + b, 0) * 10) / 10).toBe(100);
    await need.getByRole("button", { name: /Maternity/ }).click();
    await expect(page.locator(".ffl-need-text")).toContainText("Maternity");

    const pick = async (name, chapter, text) => {
      await tiles.scrollIntoViewIfNeeded();
      await tiles.getByRole("button", { name }).click();
      await expect(tiles.getByRole("button", { name })).toHaveAttribute("aria-pressed", "true");
      await expect(page.getByRole("heading", { name: chapter })).toBeVisible();
      if (text) await expect(page.locator(".ffl-pipe")).toContainText(text);
    };
    await pick(/Schools in England/, "From a national formula to a school's budget", "£50.9bn");
    await expect(page.locator(".ffc-stack")).toHaveCount(3);
    // One school: 210 pupils, a lump sum, and the free school meal factors, all at the formula's own rates.
    await expect(page.locator(".ffd-school-total")).toContainText("£1,103,580");
    await pick(/Police/, "Where this year's extra money comes from", "£432m");
    await page.locator(".ffc-limit input").fill("250");
    await expect(page.locator(".ffc-limit-sum")).toContainText("6.0%");
    await pick(/Roads and transport/, "Five years of road money", "£27bn");
    await pick(/Defence/, "A budget on the rise", "£68.3bn");
    await pick(/Pensions and benefits/, "Money that follows the people who qualify", "£333bn");
    await expect(page.locator(".ffc-rate").first()).toContainText("£241.30");

    // Council tax: the most a bill can rise without a referendum is 3% plus 2%.
    await pick(/Councils in England/, "What a council can ask residents for", "£180.8bn");
    await page.locator(".ffc-limit input").fill("2000");
    await expect(page.locator(".ffc-limit-sum")).toContainText("£100.00");

    // The Barnett calculator reproduces the Treasury's worked example.
    await pick(/The devolved nations/, "The Barnett formula");
    const calc = page.locator(".ffl-bar");
    await expect(calc).toContainText("+£9.52m");
    await expect(calc).toContainText("+£5.76m");
    await expect(calc).toContainText("+£4.03m");
    await calc.getByLabel(/changes spending/).fill("-50");
    await expect(calc).toContainText("-£4.76m");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });
}

test("every service has a 'who decides, and with what money' tour, and pressing a body shows how it decides", async ({ page }) => {
  await page.goto("/fundingFlow");
  const tiles = page.getByRole("group", { name: "Pick where the money is going" });
  const tour = page.locator("figure.ffd-lad");
  await expect(page.getByRole("heading", { name: "Who decides, and with what money" })).toBeVisible();
  await expect(tour.locator(".ffd-lad-list li")).toHaveCount(4);
  await tour.getByRole("button", { name: /Integrated care partnership/ }).click();
  await expect(tour.locator('.ffd-lad-panel[data-on="1"]')).toContainText("long-term strategy");
  await tour.getByRole("button", { name: /Integrated care board/ }).click();
  await expect(tour.locator('.ffd-lad-panel[data-on="1"]')).toContainText("equal members of the board");
  for (const [name, count] of [["Schools", 3], ["Councils", 3], ["Police", 3], ["Roads", 3], ["Defence", 3], ["The devolved", 2], ["Pensions", 4], ["Courts", 4], ["Housing", 4], ["Universities", 5], ["Overseas", 4]]) {
    await tiles.getByRole("button", { name: new RegExp(`^${name}`) }).click();
    await expect(tour.locator(".ffd-lad-list li")).toHaveCount(count);
  }
});

test("the NHS steps each carry a real-life example in a grey box, and every number sits in its circle", async ({ page }) => {
  await page.goto("/fundingFlow");
  await expect(page.locator(".st-step-ex").first()).toContainText("1,000,000 patients");
  expect(await page.locator(".st-step-ex").count()).toBeGreaterThanOrEqual(8);
  await expect(page.locator(".ffd-lad-row .ffd-lad-ic").first()).toBeVisible();
});

test("the council income cards and the road aims each carry an example in a grey box", async ({ page }) => {
  await page.goto("/fundingFlow");
  const tiles = page.getByRole("group", { name: "Pick where the money is going" });
  for (const [name, count, text] of [["Councils", 3, "£2,000 bill"], ["Roads", 4, "housing estate"]]) {
    await tiles.getByRole("button", { name: new RegExp(`^${name}`) }).click();
    const cards = page.locator(".st-cards:has(.st-step-ex)").first();
    await expect(cards.locator("li > .st-step-ex")).toHaveCount(count);
    await expect(cards).toContainText(text);
  }
});

test("the four newer services each show their picture, their route and their own chapter, and the calculators work", async ({ page }) => {
  await page.goto("/fundingFlow");
  const tiles = page.getByRole("group", { name: "Pick where the money is going" });
  await tiles.getByRole("button", { name: /^Courts and prisons/ }).click();
  await expect(page.locator(".ffl-promise")).toContainText("Ministry of Justice");
  await expect(page.getByText("The justice pound, tier by tier")).toBeVisible();
  await tiles.getByRole("button", { name: /^Housing/ }).click();
  const rent = page.getByLabel("A social rent (£ a week)");
  await rent.fill("100");
  await page.getByLabel("Inflation (CPI) for the year, in per cent").fill("3");
  await expect(page.getByText("lets a rent of £100.00 rise by at most 4.0%")).toBeVisible();
  await tiles.getByRole("button", { name: /^Universities/ }).click();
  await page.getByLabel("What you earn in a year (£)").fill("40000");
  await expect(page.getByText("is £955 a year")).toBeVisible();
  await page.getByRole("button", { name: "Plan 5" }).click();
  await expect(page.getByText("is £1,350 a year")).toBeVisible();
  await tiles.getByRole("button", { name: /^Overseas aid/ }).click();
  await expect(page.getByText("The aid pound, tier by tier")).toBeVisible();
});

test("the last chapter shows where the government's money comes from, worked out from the latest official figures", async ({ page }) => {
  await page.goto("/fundingFlow");
  const chapter = page.locator(".st-facts", { hasText: "Collected" });
  await expect(chapter).toContainText("Spent", { timeout: 20000 });
  await expect(chapter).toContainText(/£[\d,]+bn/);
  await expect(page.getByText("Income tax", { exact: true }).last()).toBeVisible();
});

test("a postcode shows the council, NHS board and police force that handle the money there", async ({ page }) => {
  await page.route("https://api.postcodes.io/postcodes/**", (route) => route.fulfill({ json: { status: 200, result: { country: "England", admin_district: "Westminster", admin_county: null, icb: "NHS North West London Integrated Care Board", pfa: "Metropolitan Police", region: "London", codes: { admin_district: "E09000033" } } } }));
  await page.goto("/fundingFlow");
  const box = page.getByLabel("Your postcode");
  await box.scrollIntoViewIfNeeded();
  await box.fill("SW1A 1AA");
  await page.getByRole("button", { name: "Show who handles the money" }).click();
  const cards = page.locator(".ffd-area-cards");
  await expect(cards).toContainText("Westminster");
  await expect(cards).toContainText("NHS North West London Integrated Care Board");
  await expect(cards).toContainText("Metropolitan Police");
  await expect(cards).toContainText("Band D council tax");
});

test("each step of a 'who decides' tour has a Next button that moves to the following body, and the last one goes back to the start", async ({ page }) => {
  await page.goto("/fundingFlow");
  const on = page.locator('.ffd-lad-panel[data-on="1"]');
  await expect(on.locator("h3")).toContainText("NHS England");
  await on.getByRole("button", { name: /^Next:/ }).click();
  await expect(page.locator('.ffd-lad-panel[data-on="1"] h3')).toContainText("Integrated care board");
  for (let i = 0; i < 2; i++) await page.locator('.ffd-lad-panel[data-on="1"]').getByRole("button", { name: /^(Next|Back to the start):/ }).click();
  await page.locator('.ffd-lad-panel[data-on="1"]').getByRole("button", { name: /^(Next|Back to the start):/ }).click();
  await expect(page.locator('.ffd-lad-panel[data-on="1"] h3')).toContainText("NHS England");
});

test("the postcode chapter says so plainly when the postcode is unknown or the service is down", async ({ page }) => {
  await page.goto("/fundingFlow");
  const box = page.getByLabel("Your postcode");
  await box.scrollIntoViewIfNeeded();
  await page.route("https://api.postcodes.io/postcodes/**", (route) => route.fulfill({ status: 404, json: { status: 404, error: "Postcode not found" } }));
  await box.fill("ZZ99 9ZZ");
  await page.getByRole("button", { name: "Show who handles the money" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "could not find that postcode" })).toBeVisible();
  await page.unroute("https://api.postcodes.io/postcodes/**");
  await page.route("https://api.postcodes.io/postcodes/**", (route) => route.abort());
  await page.getByRole("button", { name: "Show who handles the money" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "could not be reached" })).toBeVisible();
});
