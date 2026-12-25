import { test, expect } from "@playwright/test";
import backbench from "../src/data/backbench.json" with { type: "json" };

const last = backbench.bills.previousTotal;

test("each box on the backbench tree opens the bills it counts, in plain words", async ({ page }) => {
  await page.goto("/backbench");
  const second = page.locator(".pmb-ends button", { hasText: "Stopped at second reading" });
  await second.click();
  const list = page.getByRole("region", { name: "The bills in this box" });
  await expect(list.getByRole("heading", { level: 3 })).toHaveText(`${last.second} bills stopped at second reading`);
  await expect(list.locator(".pmbl-card")).toHaveCount(Math.min(12, last.second));
  await expect(list.locator(".pmbl-plain").first()).toContainText(/^A bill to |This bill would/);
  await expect(list.getByRole("heading", { level: 3 })).toBeInViewport();

  const first = list.locator(".pmbl-card").first();
  await first.getByRole("button", { name: "Official title and full text" }).click();
  await expect(first.getByRole("link", { name: "Read it on Parliament’s website" })).toHaveAttribute("href", /bills\.parliament\.uk\/bills\/\d+/);

  // the counts across the top open lists too, and the kind chips narrow whichever is open
  await page.locator(".pmb-strip button").last().click();
  await expect(list.getByRole("heading", { level: 3 })).toContainText(`${last.law} bill`);
  await page.locator(".pmb-pick button", { hasText: "Ballot" }).click();
  await expect(list.getByRole("heading", { level: 3 })).toContainText(`${backbench.bills.previous.ballot.law} bill`);

  await list.getByRole("button", { name: "Close" }).click();
  await expect(list).toHaveCount(0);
});
