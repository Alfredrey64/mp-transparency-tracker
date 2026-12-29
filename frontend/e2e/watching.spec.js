import { test, expect } from "@playwright/test";

// "Watching Parliament, decoded": the picture and the words under it follow the moment that was chosen, and nothing moves on by itself unless asked to.
test.beforeEach(async ({ page }) => {
  await page.route("**/127.0.0.1:54321/**", (r) => r.fulfill({ status: 200, contentType: "application/json", body: "[]" }));
});

test("choosing a moment shows it acted out, with its explanation", async ({ page }) => {
  await page.goto("/watching");
  const screen = page.locator(".wp-screen");
  await expect(screen).toHaveAttribute("data-moment", "room");
  await page.getByRole("button", { name: "“Order! Order!”" }).click();
  await expect(screen).toHaveAttribute("data-moment", "order");
  await screen.scrollIntoViewIfNeeded();
  await expect(page.locator(".wp-bubble")).toHaveText("Order! Order!");
  await expect(page.locator(".wp-caption[data-on] .wp-means").first()).toContainText("calling for quiet");
  await expect(page.locator(".wp-caption:visible")).toHaveCount(1);
});

test("Next and Back walk through the day, and playing moves on until paused", async ({ page }) => {
  await page.clock.install();
  await page.goto("/watching");
  const screen = page.locator(".wp-screen");
  const bar = page.locator(".wp-bar");
  await screen.scrollIntoViewIfNeeded();
  await bar.getByRole("button", { name: "Next" }).click();
  await expect(screen).toHaveAttribute("data-moment", "prayers");
  await bar.getByRole("button", { name: "Back" }).click();
  await expect(screen).toHaveAttribute("data-moment", "room");
  await page.clock.fastForward(60000);
  await expect(screen).toHaveAttribute("data-moment", "room");
  await bar.getByRole("button", { name: "Play the day" }).click();
  await page.clock.fastForward(15000);
  await expect(screen).toHaveAttribute("data-moment", "prayers");
  await bar.getByRole("button", { name: "Pause" }).click();
  await page.clock.fastForward(60000);
  await expect(screen).toHaveAttribute("data-moment", "prayers");
});

test("with calmer motion each moment is shown already finished", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/watching");
  await page.getByRole("button", { name: "The result is read out" }).click();
  await expect(page.locator(".wp-bubble")).toHaveText("So the ayes have it!");
  await expect(page.locator(".wp-score")).toBeVisible();
});

test("real examples swap in a real moment at every stage, with what was going on and a link to it", async ({ page }) => {
  await page.goto("/watching");
  await page.getByRole("button", { name: "“Order! Order!”" }).click();
  await page.getByRole("button", { name: "Real, recent examples" }).click();
  await expect(page.locator(".wp-caption[data-on] .wp-record li").first()).toBeVisible();
  await expect(page.getByRole("link", { name: "Read it in Hansard" })).toHaveAttribute("href", /^https:\/\/hansard\.parliament\.uk\//);
  await expect(page.locator(".wp-bubble")).toContainText("it is not going to be me");
  await page.getByRole("button", { name: "Prayers" }).click();
  await expect(page.locator(".wp-cite")).toContainText("The House met at half-past Nine");
  await page.getByRole("button", { name: "The usual words" }).click();
  await expect(page.locator(".wp-caption[data-on] .wp-means").first()).toContainText("procession");
});

test("on a phone nothing spills sideways, and a moment chosen below the picture brings it back into view", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await page.goto("/watching");
  await page.getByRole("button", { name: "“Do now adjourn”" }).click();
  await expect(page.locator(".wp-screen")).toBeInViewport();
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(over).toBeLessThanOrEqual(0);
});

// "On now in the Commons": Parliament's own screen, live when it sits and the last sitting day when it does not.
const screen = (id, published, lines, extra = {}) => ({ id, published, time: published.slice(11, 16), quiet: !lines.length, lines, member: null, division: false, bell: false, notes: [], ...extra });

test.describe("the live panel", () => {
  test.use({ serviceWorkers: "block" });

  test("shows what is on the screens while the house sits", async ({ page }) => {
    const today = new Date().toLocaleDateString("en-CA", { timeZone: "Europe/London" });
    await page.route("**/api/commons-now", (r) => r.fulfill({ json: { commons: screen(1, `${today}T12:35:00`, ["STATEMENT", "RAIL FARES"], { member: { id: 1, name: "Alex Example" } }), lords: null, replay: null } }));
    await page.goto("/watching");
    const panel = page.locator(".onnow");
    await expect(panel).toContainText("Sitting now");
    await expect(panel.locator(".onnow-screen")).toContainText("Alex Example");
    await expect(panel.getByRole("heading", { name: "A ministerial statement" })).toBeVisible();
    await expect(panel.getByRole("link", { name: /Watch it live/ })).toHaveAttribute("href", "https://parliamentlive.tv/Commons");
  });

  test("steps through the last sitting day when it is not sitting, and says it is from then", async ({ page }) => {
    const past = [screen(2, "2026-12-17T10:38:00", ["BUSINESS QUESTION"]), screen(3, "2026-12-17T16:07:00", ["ADJOURNMENT"])];
    await page.route("**/api/commons-now", (r) => r.fulfill({ json: { commons: screen(4, "2026-12-17T17:17:00", []), lords: null, replay: { day: "2026-12-17", screens: past } } }));
    await page.goto("/watching");
    const panel = page.locator(".onnow");
    await expect(panel.locator(".onnow-screen")).toContainText("The House is not sitting");
    await expect(panel.locator(".onnow-past li")).toHaveCount(2);
    await panel.getByRole("button", { name: /^10:38/ }).click();
    await expect(panel).toContainText("From an earlier day");
    await expect(panel.locator(".onnow-screen")).toContainText("BUSINESS QUESTION");
  });

  test("says so, and points to Parliament TV, when the screens cannot be read", async ({ page }) => {
    await page.route("**/api/commons-now", (r) => r.fulfill({ status: 502, json: { error: "x" } }));
    await page.goto("/watching");
    await expect(page.locator(".onnow")).toContainText("The screens can’t be read just now");
    await expect(page.locator(".onnow").getByRole("link", { name: /Parliament TV/ })).toBeVisible();
  });
});
