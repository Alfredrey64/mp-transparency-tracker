import { test, expect } from "@playwright/test";

// In the "who decides, and with what money" tour on each funding service, every row's words must sit inside its box and be centred in it. Rows used to be capped at a height that was too short for
// the longer texts, so the last line hung over the bottom edge and the text sat off-centre. This steps through every body of every service on a wide screen and measures each row.
test("tour rows hold their text, centred, for every service and step", async ({ page }) => {
  test.setTimeout(180000);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.route("**/127.0.0.1:54321/**", (r) => r.abort());
  await page.goto("/fundingFlow");
  await page.waitForFunction(() => !document.querySelector('img[src*="chamber.svg"], .dl-boot-hero, .ld-spin'), null, { timeout: 15000 }).catch(() => {});
  const tiles = page.locator('[aria-label="Pick where the money is going"] button');
  await tiles.first().waitFor({ state: "attached" });
  const problems = [];
  const n = await tiles.count();
  for (let i = 0; i < n; i++) {
    await tiles.nth(i).click({ force: true });
    await page.addStyleTag({ content: "*{animation:none!important;transition:none!important;opacity:1!important}" });
    await page.waitForTimeout(250);
    const name = (await tiles.nth(i).textContent()).trim().slice(0, 18);
    const steps = page.locator(".ffd-lad-list button");
    const sn = await steps.count();
    for (let s = 0; s < sn; s++) {
      await steps.nth(s).click({ force: true });
      await page.waitForTimeout(150);
      const bad = await page.evaluate(() => {
        const out = [];
        for (const row of document.querySelectorAll(".ffd-lad-panel[data-on='1'] .ffd-lad-row")) {
          const r = row.getBoundingClientRect();
          const dd = row.querySelector("dd").getBoundingClientRect();
          const dt = row.querySelector("dt").getBoundingClientRect();
          if (dd.bottom > r.bottom + 1 || dd.top < r.top - 1) out.push(`${row.className} text outside its box`);
          const off = Math.max(Math.abs((dd.top + dd.bottom) / 2 - (r.top + r.bottom) / 2), Math.abs((dt.top + dt.bottom) / 2 - (r.top + r.bottom) / 2));
          if (off > 3) out.push(`${row.className} off-centre by ${Math.round(off)}px`);
        }
        return out;
      });
      for (const b of bad) problems.push(`${name} step ${s + 1}: ${b}`);
    }
  }
  expect(problems).toEqual([]);
});
