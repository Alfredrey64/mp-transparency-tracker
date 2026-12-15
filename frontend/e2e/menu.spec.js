import { test, expect } from "@playwright/test";

// The phone menu stays where it is when a group is opened: it never scrolls by itself.
test.beforeEach(async ({ page }) => { await page.route("**/127.0.0.1:54321/**", (route) => route.abort()); });

test("on a phone, opening a group in the menu does not scroll the menu", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  const groups = page.locator(".drawer-group");
  const n = await groups.count();
  expect(n).toBe(5);
  for (const i of [n - 1, 3, 0]) {
    // The click is sent from inside the page, so the test itself never scrolls the menu to reach the button.
    const before = await page.evaluate(() => document.querySelector(".site-drawer").scrollTop);
    await groups.nth(i).locator("> button").evaluate((el) => el.click());
    await page.waitForTimeout(1000);
    expect(await page.evaluate(() => document.querySelector(".site-drawer").scrollTop), `group ${i}`).toBe(before);
  }
});

test("on a short laptop screen, each dropdown panel ends inside the window", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 640 });
  await page.goto("/");
  const heads = page.locator("header .site-bar button[aria-expanded]:visible").filter({ hasNot: page.locator(".site-burger") });
  const n = await heads.count();
  expect(n).toBeGreaterThanOrEqual(5);
  for (let i = 0; i < 5; i++) {
    await heads.nth(i).hover();
    await page.waitForSelector(".site-mega", { timeout: 4000 });
    await page.waitForTimeout(400);
    const bottom = await page.evaluate(() => Math.round(document.querySelector(".site-mega").getBoundingClientRect().bottom));
    expect(bottom, `panel ${i} bottom`).toBeLessThanOrEqual(640);
    await page.mouse.move(5, 300);
    await page.waitForTimeout(350);
  }
});

test("the English header never lets a menu run under the search box, at any width", async ({ page }) => {
  // 1261 is the narrowest width that keeps the full menus; a Windows or Linux scrollbar takes 15px of it, so the test measures with that much taken away.
  for (const width of [1261, 1280, 1320, 1341, 1360, 1381, 1401, 1421, 1440, 1920]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    await page.addStyleTag({ content: "html { overflow-y: scroll; } ::-webkit-scrollbar { width: 15px; }" });
    await expect(page.locator(".site-burger")).toBeHidden();
    const gap = await page.evaluate(() => {
      const items = [...document.querySelectorAll(".site-nav button, .site-nav a")].filter((e) => e.offsetParent);
      const last = items.at(-1).getBoundingClientRect().right;
      return Math.round(document.querySelector(".site-search-btn").getBoundingClientRect().left - last);
    });
    expect(gap, `${width}px: space between the last menu and search`).toBeGreaterThanOrEqual(8);
  }
});

test("below 1260px the menus fold into the menu button", async ({ page }) => {
  await page.setViewportSize({ width: 1250, height: 800 });
  await page.goto("/");
  await expect(page.locator(".site-burger")).toBeVisible();
  await expect(page.locator(".site-nav")).toBeHidden();
});

// The side menu and the top bar are one menu in two shapes: the same five headings, in the same order. The side menu also lists the pages behind each entry's tabs.
test("the side menu has the same headings as the top bar, and every page behind them", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const top = [];
  for (const head of await page.locator(".site-nav-btn").all()) {
    await head.click();
    if ((await head.getAttribute("aria-expanded")) !== "true") await head.click();
    top.push({ name: (await head.innerText()).trim(), pages: await page.locator(".site-mega a").evaluateAll((els) => els.map((a) => a.getAttribute("href"))) });
  }
  await page.setViewportSize({ width: 900, height: 900 });
  await page.getByRole("button", { name: "Open menu" }).click();
  const groups = await page.locator(".drawer-group").all();
  expect(groups.length).toBe(top.length);
  for (const [i, group] of groups.entries()) {
    await group.locator("> button").click();
    expect((await group.locator(".dg-text").evaluate((el) => el.firstChild.textContent)).trim()).toBe(top[i].name);
    const pages = await group.locator(".drawer-list a").evaluateAll((els) => els.map((a) => a.getAttribute("href")));
    for (const href of top[i].pages) expect(pages, `${top[i].name}: ${href}`).toContain(href);
    expect(pages.length).toBe(Number(await group.locator(".dg-count").innerText()));
  }
});

const openMenu = async (page, path = "/") => {
  await page.setViewportSize({ width: 390, height: 760 });
  await page.goto(path);
  await page.getByRole("button", { name: "Open menu" }).click();
  return page.getByRole("dialog", { name: "Site menu" });
};

test("a page behind a tab is two taps away, and is marked when you are on it", async ({ page }) => {
  const menu = await openMenu(page);
  await menu.getByRole("button", { name: /How it works/ }).click();
  await menu.getByRole("link", { name: "Monarchy", exact: true }).click();
  await expect(page).toHaveURL(/\/monarchy$/);
  await page.getByRole("button", { name: "Open menu" }).click();
  await expect(menu.getByRole("link", { name: "Monarchy", exact: true })).toHaveAttribute("aria-current", "page");
  await expect(menu.locator('[aria-current="page"]')).toHaveCount(1);
});

test("typing in the side menu narrows it; Escape empties the box, then closes the menu", async ({ page }) => {
  const menu = await openMenu(page);
  const box = menu.getByRole("searchbox", { name: "Find a page, MP or word" });
  await box.fill("king");
  await expect(menu.getByRole("link", { name: "Monarchy", exact: true })).toBeVisible();
  await expect(menu.locator(".drawer-group")).toHaveCount(1);
  await box.fill("privacy");
  await expect(menu.getByRole("link", { name: "Privacy", exact: true })).toBeVisible();
  await box.press("Escape");
  await expect(box).toHaveValue("");
  await expect(menu.locator(".drawer-group")).toHaveCount(5);
  await box.press("Escape");
  await expect(menu).toBeHidden();
});

test("Enter opens the page typed, and a name that is no page goes to the full search", async ({ page }) => {
  let menu = await openMenu(page);
  await menu.getByRole("searchbox").fill("monarchy");
  await menu.getByRole("searchbox").press("Enter");
  await expect(page).toHaveURL(/\/monarchy$/);
  await expect(menu).toBeHidden();
  await page.getByRole("button", { name: "Open menu" }).click();
  menu = page.getByRole("dialog", { name: "Site menu" });
  await menu.getByRole("searchbox").fill("zzzz");
  await expect(menu.getByText("No page has that name.")).toBeVisible();
  await menu.getByRole("button", { name: /Search MPs, bills and words/ }).click();
  const search = page.getByRole("dialog", { name: "Search the site" });
  await expect(search.getByRole("searchbox")).toHaveValue("zzzz");
  // The results are showing straight away, without another key being pressed.
  await expect(search.getByRole("region", { name: "Search results" })).toBeVisible();
});

test("on a desktop screen, a page with several tabs lists them as chips in its dropdown, as the phone menu does", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.getByRole("button", { name: "How it works", exact: true }).click();
  const panel = page.locator(".site-mega");
  const chips = panel.getByRole("list", { name: "Questions and jargon" });
  await expect(chips.getByRole("link")).toHaveText(["Ask a question", "Jargon buster"]);
  // Every chip sits inside the panel and on one line, so the panel stays tidy.
  const box = await panel.boundingBox();
  for (const chip of await chips.getByRole("link").all()) {
    const b = await chip.boundingBox();
    expect(b.x).toBeGreaterThanOrEqual(box.x);
    expect(b.x + b.width).toBeLessThanOrEqual(box.x + box.width);
    expect(b.height).toBeLessThan(40);
  }
  await chips.getByRole("link", { name: "Jargon buster" }).click();
  await expect(page).toHaveURL(/\/glossary$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(/jargon/i);
});
