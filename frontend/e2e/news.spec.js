import { test, expect } from "@playwright/test";

// "In the news": headlines grouped by story from the site's own live service, the proposals drawn from records, and a plain way on when the service is not answering.
const now = Date.now();
const item = (source, title, mins) => ({ source, title, at: now - mins * 60000, link: `https://example.org/${source}/${mins}` });
const NEWS = {
  at: now,
  answered: ["bbc", "sky", "guardian", "mirror"],
  stories: [
    { at: now - 60000, outlets: 3, items: [item("bbc", "Rail fares to be capped", 1), item("sky", "Cap on rail fares announced", 5), item("mirror", "Train fare cap for millions", 9)] },
    { at: now - 120000, outlets: 1, items: [item("guardian", "Hospital waiting times figures published", 2)] },
  ],
  government: [{ title: "A new thing is announced", link: "https://www.gov.uk/government/news/x", at: now - 3600000, by: "HM Treasury", about: "The government has set out a new thing." }],
};
const bills = [{ bill_id: 1, short_title: "Senate of the Nations and Regions Bill", current_stage: "2nd reading", current_house: "Commons", long_title: "A Bill to establish a Senate of the Nations and Regions.", sponsoring_department: "Cabinet Office", last_updated: "2027-03-01", is_act: false, is_defeated: false, source_url: "https://bills.parliament.uk/bills/1" }];

test.use({ serviceWorkers: "block" });
test.beforeEach(async ({ page }) => {
  await page.route("**/127.0.0.1:54321/**", (r) => r.fulfill({ status: 200, contentType: "application/json", body: r.request().url().includes("/bills") ? JSON.stringify(bills) : "[]" }));
});

test("headlines come grouped by story, say who is running them and can be narrowed by subject", async ({ page }) => {
  await page.route("**/api/news", (r) => r.fulfill({ json: NEWS }));
  await page.goto("/news");
  await expect(page.locator(".nw-story")).toHaveCount(1);
  await expect(page.locator(".nw-story .nw-cover b")).toHaveText("3 of 4 outlets");
  await expect(page.locator(".nw-story li")).toHaveCount(2);
  // Every outlet that is named has its logo, and each one really loads.
  await expect(page.locator(".nw-story .nw-mark")).not.toHaveCount(0);
  await page.locator(".nw-rail").scrollIntoViewIfNeeded();
  await expect.poll(() => page.locator("img.nw-mark").evaluateAll((all) => all.filter((i) => i.complete && !i.naturalWidth).length)).toBe(0);
  const link = page.getByRole("link", { name: "Rail fares to be capped" });
  await expect(link).toHaveAttribute("href", "https://example.org/bbc/1");
  await expect(link).toHaveAttribute("rel", "noopener noreferrer");
  await page.getByRole("button", { name: /Health and care/ }).click();
  await expect(page.locator(".nw-story")).toHaveCount(0);
  await expect(page.locator("ul.nw-list > li")).toHaveCount(1);
});

test("an MP named in a headline has their picture beside it, and a logo narrows the list to that outlet", async ({ page }) => {
  await page.route("**/127.0.0.1:54321/**", (r) => r.fulfill({ status: 200, contentType: "application/json", body: r.request().url().includes("/politicians") ? JSON.stringify([{ id: 1, name: "Alex Example", party_colour: "#000000", thumbnail_url: null, cabinet_role: "Chancellor of the Exchequer" }]) : "[]" }));
  await page.route("**/api/news", (r) => r.fulfill({ json: { ...NEWS, stories: [...NEWS.stories, { at: now - 180000, outlets: 1, items: [item("sky", "Chancellor sets out plans for bus fares", 3)] }] } }));
  await page.goto("/news");
  await expect(page.locator("ul.nw-list > li", { hasText: "bus fares" }).locator(".nw-people")).toContainText("Alex Example");
  await expect(page.locator("ul.nw-list > li", { hasText: "waiting times" }).locator(".nw-people")).toHaveCount(0);
  await page.locator(".nw-outlets").getByRole("button", { name: /Guardian/ }).click();
  await expect(page.locator("ul.nw-list > li")).toHaveCount(1);
  await expect(page.locator(".gk")).toContainText("Scott Trust");
  // an outlet with nothing new can still be picked and got to know
  await expect(page.locator(".nw-outlets button")).toHaveCount(36);
  await page.locator(".nw-outlets").getByRole("button", { name: /^GB News, nothing/ }).click();
  await expect(page.locator(".gk")).toContainText("On the record");
  await expect(page.getByText("Nothing from GB News in the last two days")).toBeVisible();
});

test("sets one story’s headlines side by side and marks the words chosen for effect", async ({ page }) => {
  const story = { at: now - 60000, outlets: 3, items: [item("bbc", "US strikes on Cuba questioned", 1), item("guardian", "US strikes on Cuba questioned by MPs", 5), item("mirror", "Fury as US bombing of Cuba questioned", 9)] };
  await page.route("**/api/news", (r) => r.fulfill({ json: { ...NEWS, stories: [story, ...NEWS.stories.slice(1)] } }));
  await page.goto("/news");
  await page.getByRole("button", { name: /Same story, compared/ }).click();
  await expect(page).toHaveURL(/\/news\/compare$/);
  // only a story that more than one outlet is carrying, in noticeably different words, is listed
  await expect(page.locator(".sbs-pick button")).toHaveCount(1);
  await expect(page.locator(".sbs-camps > li")).toHaveCount(3);
  await expect(page.locator(".sbs-only > span").filter({ hasText: "fury" })).toHaveCount(1);
  await expect(page.locator(".sbs-swaps q")).toHaveText(["strikes", "bombing"]);
  await expect(page.locator(".sbs-camps mark[data-kind='loaded']")).toHaveText("Fury");
  await expect(page.locator(".sbs-camps mark[data-kind='swap']").filter({ hasText: "bombing" })).toHaveCount(1);
  await expect(page.getByRole("link", { name: /Fury as US bombing/ })).toHaveAttribute("href", "https://example.org/mirror/9");
});

test("shows only the chosen story’s words after pressing from one story to another", async ({ page }) => {
  const story = (at, a, b, n) => ({ at, outlets: 2, items: [item("bbc", a, n), item("mirror", b, n + 1)] });
  const stories = [
    story(now - 1000, "US strikes on Cuba questioned", "US bombing of Cuba questioned", 1),
    story(now - 2000, "Minister criticises water companies over sewage spills", "Minister slams water companies over sewage spills", 3),
  ];
  await page.route("**/api/news", (r) => r.fulfill({ json: { ...NEWS, stories } }));
  await page.goto("/news/compare");
  for (const [name, words] of [[/Cuba/, ["strikes", "bombing"]], [/sewage/, ["criticises", "slams"]], [/Cuba/, ["strikes", "bombing"]], [/sewage/, ["criticises", "slams"]]]) {
    await page.locator(".sbs-pick button", { hasText: name }).click();
    await expect(page.locator(".sbs-swaps")).toHaveCount(1);
    await expect(page.locator(".sbs-swaps q")).toHaveText(words);
    await expect(page.locator(".sbs-camps")).toHaveCount(1);
  }
});

test("says so when no story shows a difference in wording", async ({ page }) => {
  await page.route("**/api/news", (r) => r.fulfill({ json: NEWS }));
  await page.goto("/news/compare");
  await expect(page.getByRole("heading", { name: "No story shows a clear difference in wording just now" })).toBeVisible();
});

test("keeps the last headlines it read when the service stops answering", async ({ page }) => {
  let down = false;
  await page.route("**/api/news", (r) => (down ? r.fulfill({ status: 502, json: { error: "x" } }) : r.fulfill({ json: NEWS })));
  await page.goto("/news");
  await expect(page.locator(".nw-story")).toHaveCount(1);
  down = true;
  await page.reload();
  await expect(page.getByText("The live read failed just now")).toBeVisible();
  await expect(page.locator(".nw-story")).toHaveCount(1);
});

test("the proposals view draws the Senate and moves a stage on from the bill records", async ({ page }) => {
  await page.route("**/api/news", (r) => r.fulfill({ json: NEWS }));
  await page.goto("/news");
  await page.getByRole("button", { name: /What’s being proposed/ }).click();
  await expect(page).toHaveURL(/\/news\/proposals$/);
  const senate = page.locator(".nw-senate");
  await expect(senate.locator("[aria-current='step']")).toHaveText("Bill in Parliament");
  await expect(senate.getByRole("link", { name: "Senate of the Nations and Regions Bill: 2nd reading, Commons" })).toBeVisible();
  await expect(page.locator(".nw-plan")).toHaveCount(9);
  // a bill and an announcement each open the same kind of plain-English pop-up
  await page.locator(".nw-billcards").getByRole("button", { name: "Senate of the Nations and Regions Bill" }).click();
  const box = page.getByRole("dialog");
  await expect(box.getByRole("heading", { name: "What the bill proposes" })).toBeVisible();
  await expect(box.getByRole("link", { name: /Read the bill on Parliament/ })).toHaveAttribute("href", "https://bills.parliament.uk/bills/1");
  await box.getByRole("button", { name: "Close" }).click();
  await expect(box).toHaveCount(0);
  await page.getByRole("button", { name: "A new thing is announced" }).click();
  await expect(box).toContainText("The government has set out a new thing.");
  await expect(box).toContainText("Looks after the public money");
  await expect(box.getByRole("link", { name: /on GOV\.UK/ })).toHaveAttribute("href", "https://www.gov.uk/government/news/x");
  await box.getByRole("button", { name: "Close" }).click();
  await senate.getByRole("button", { name: "The Senate proposed" }).click();
  await expect(senate).toContainText("Size not yet set");
  await senate.getByRole("button", { name: "The Lords today" }).click();
  await expect(senate).toContainText("About 800");
});

test("shows who owns the outlets, traces an owner's titles and opens a title's box", async ({ page }) => {
  await page.route("**/api/news", (r) => r.fulfill({ json: NEWS }));
  await page.goto("/news/owners");
  await expect(page.locator(".ow-col[data-side='outlet'] li")).toHaveCount(13);
  // the picture says it is only part of the story
  await expect(page.locator(".ow-badge")).toHaveText("An example, not the whole picture");
  // one wall of faces at a time, two rows of it until the rest are asked for
  const faces = page.locator(".ow-people li");
  await expect(faces).toHaveCount(12);
  await page.getByRole("button", { name: /^Show all \d+$/ }).click();
  await expect.poll(() => faces.count()).toBeGreaterThan(12);
  await page.locator(".ow-tabs").getByRole("button", { name: /^The owners/ }).click();
  await expect(faces.filter({ hasText: "Reach plc" })).toHaveCount(1);
  // one kind of outlet at a time, with the chosen one's chain of owner, title and editor drawn
  await expect(page.locator(".od-menu button")).toHaveCount(4);
  await expect(page.locator(".ow-outlet")).toHaveCount(5);
  await page.locator(".od-menu").getByRole("button", { name: /Newspapers/ }).click();
  await expect(page.locator(".ow-outlet")).toHaveCount(21);
  const spot = page.locator(".od-spot");
  await page.locator(".ow-outlet").filter({ hasText: "The Sun" }).click();
  await expect(spot).toContainText("News Corp");
  await expect(spot).toContainText("Victoria Newton");
  await spot.getByRole("button", { name: "Get to know The Sun" }).click();
  await expect(page.getByRole("dialog").getByRole("heading", { name: "Get to know The Sun" })).toBeVisible();
  await page.getByRole("dialog").getByRole("button", { name: "Close" }).click();
  const reach = page.getByRole("button", { name: /^Reach plc:/ });
  await reach.hover();
  await expect(page.locator(".ow-col[data-side='outlet'] li[data-lit]")).toHaveCount(4);
  await reach.click();
  const box = page.getByRole("dialog");
  await expect(box.getByRole("heading", { name: "Reach plc" })).toBeVisible();
  await expect(box).toContainText("Piers North");
  await box.getByRole("button", { name: /Daily Mirror/ }).click();
  await expect(box.getByRole("heading", { name: "Get to know Daily Mirror" })).toBeVisible();
  await box.getByRole("button", { name: "More about Reach plc" }).click();
  await expect(box.getByRole("heading", { name: "Reach plc" })).toBeVisible();
  await box.getByRole("button", { name: "Close" }).click();
  await expect(box).toHaveCount(0);
});

test("opens the career of anyone named, from the list of people and from inside a box", async ({ page }) => {
  await page.goto("/news/owners");
  await page.locator(".ow-people").getByRole("button", { name: /^Victoria Newton/ }).click();
  const box = page.getByRole("dialog");
  await expect(box.getByRole("heading", { name: "Victoria Newton" })).toBeVisible();
  await expect(box).toContainText("Born in Liverpool");
  await box.getByRole("button", { name: "The Sun" }).click();
  await expect(box.getByRole("heading", { name: "Get to know The Sun" })).toBeVisible();
  const person = box.getByRole("button", { name: /Victoria Newton/ });
  await expect(person).toHaveAttribute("aria-expanded", "false");
  await person.click();
  await expect(person).toHaveAttribute("aria-expanded", "true");
  await expect(box).toContainText("Born in Liverpool");
  await box.getByRole("button", { name: "More about News Corp" }).click();
  await expect(box.getByRole("region", { name: "How it got here" })).toContainText("1969");
});

test("says so, and points to the outlets, when the headlines cannot be loaded", async ({ page }) => {
  await page.route("**/api/news", (r) => r.fulfill({ status: 502, json: { error: "x" } }));
  await page.goto("/news");
  await expect(page.getByRole("heading", { name: "The headlines can’t be loaded just now" })).toBeVisible();
  await expect(page.locator(".nw-empty li")).toHaveCount(36);
  await page.goto("/news/proposals");
  await expect(page.locator(".nw-plan")).toHaveCount(9);
});

test("fits a phone without sideways scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.route("**/api/news", (r) => r.fulfill({ json: NEWS }));
  for (const path of ["/news", "/news/compare", "/news/proposals", "/news/owners"]) {
    await page.goto(path);
    await expect(page.locator(".nw-wait")).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), path).toBeLessThanOrEqual(0);
  }
});
