import { test, expect } from "@playwright/test";
import fs from "node:fs";
import { createRequire } from "node:module";
import { QUESTIONS } from "../src/data/partyMatchQuiz.js";

// Takes the whole quiz and checks the result card: the closest party, where you agree and differ, who else is on your side, its promises, and the links out.
const require = createRequire(import.meta.url);
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

test.beforeEach(async ({ page }) => { await page.route("**/127.0.0.1:54321/**", (route) => route.abort()); });

async function takeQuiz(page) {
  await page.goto("/partymatch");
  await page.getByRole("button", { name: "Start" }).click();
  await page.getByRole("button", { name: "Prefer not to say" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  // A mix of answers, so there is something to agree on and something to differ on with any party.
  const picks = ["Strongly Agree", "Agree", "Strongly Agree", "Disagree", "Agree"];
  for (let i = 0; i < QUESTIONS.length; i++) {
    await page.getByText(`Question ${i + 1} of`).waitFor();
    await page.getByRole("button", { name: picks[i % picks.length], exact: true }).click();
  }
  await page.getByText("Your closest match").waitFor();
}

const violations = (page) => page.evaluate(async () => {
  const res = await window.axe.run(".pm-result", { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] } });
  return res.violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`);
});

for (const [name, width, theme] of [["phone", 375, "light"], ["desktop", 1280, "dark"]]) {
  test(`the quiz result card works at ${name} width, ${theme}`, async ({ page }) => {
    test.setTimeout(90000);
    await page.setViewportSize({ width, height: 850 });
    if (theme === "dark") await page.addInitScript(() => localStorage.setItem("simple-politics-theme-choice", "dark"));
    await takeQuiz(page);
    const card = page.locator(".pm-result");
    await expect(card.getByRole("heading", { level: 2 })).toBeVisible();
    await expect(card.locator(".pm-leader")).toContainText(":");
    await expect(card.getByRole("heading", { name: "Where you agree" })).toBeVisible();
    await expect(card.getByRole("heading", { name: "Where you differ", exact: true })).toBeVisible();

    const row = card.locator(".pm-row-head").first();
    await row.click();
    await expect(row).toHaveAttribute("aria-expanded", "true");
    await expect(card.locator(".pm-more").first()).toContainText("What its manifesto says");

    await card.getByRole("button", { name: /^See what .* promised$/ }).click();
    await expect(card.locator(".pm-promise-body li").first()).toBeVisible();
    await page.waitForTimeout(1500);

    await page.evaluate(AXE);
    expect(await violations(page)).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);

    const other = card.locator(".pm-tally button").first();
    const party = await other.locator("b").innerText();
    await other.click();
    await expect(page.getByText(`Why ${party}?`)).toBeInViewport();

    await card.getByRole("link", { name: "How the parties got here" }).click();
    await expect(page).toHaveURL(/\/history\/parties$/);
    await expect(page.getByRole("button", { name: "Party History & Lineage" }).or(page.getByRole("tab", { name: "Party History & Lineage" }))).toBeVisible();
  });
}
