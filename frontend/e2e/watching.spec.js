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
