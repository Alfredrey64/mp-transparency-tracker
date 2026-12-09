import { test, expect } from "@playwright/test";
import { LOADERS } from "../src/pageLoaders.js";
import { findClipped, findCollapsedBars } from "./clipCheck.js";

// Every page the site can show, plus the home page and the two that are not lazy-loaded.
const PAGES = ["home", "list", "partymatch", ...Object.keys(LOADERS)].filter((p, i, all) => all.indexOf(p) === i);
// Pages that live inside another page's tabs.
const TABS = ["generalElection/history/1997", "generalElection/history/2024", "generalElection/governments/blair", "generalElection/governments/thatcher", "generalElection/devolved/scotland/2021", "generalElection/devolved/ni/2022", "generalElection/explained", "taxRates/overview", "taxRates/where", "inequality/income", "inequality/wealth", "inequality/poverty", "inequality/place", "inequality/abroad", "inequality/groups", "inequality/debate", "inequality/about", "brexit/economy", "brexit/trade", "brexit/society", "brexit/politics", "brexit/arguments", "defence/spending", "defence/people", "defence/arguments", "education/gaps", "education/send", "education/university", "education/arguments", "ageing/pension", "ageing/cost", "ageing/people", "ageing/arguments", "nhs/waiting","nhs/gp", "nhs/emergency", "nhs/money", "nhs/arguments", "energy/emissions", "energy/power", "energy/bills", "energy/arguments", "trust/trust", "trust/voting", "trust/money", "trust/arguments", "care/adult", "care/workers", "care/childcare", "care/arguments", "transport/roads", "transport/rail", "transport/buses", "transport/place", "transport/arguments", "union/money", "union/economy", "union/place", "union/powers", "union/arguments", "brexit/about", "taxRates/vat", "taxRates/alcohol", "taxRates/stamp-duty", "taxRates/income-tax", "taxRates/government/thatcher", "taxRates/about", "taxRates/pay", "taxRates/budget", "taxRates/chancellor/nigel-lawson", "taxRates/scottish-income-tax", "taxRates/fuel", "taxRates/compare/incomeTax.basic/growth", "taxRates/compare/vat.standard/inflation"];
const WIDTHS = [320, 375];

for (const width of WIDTHS) {
  test.describe(`phone, ${width}px wide`, () => {
    test.use({ viewport: { width, height: 740 }, hasTouch: true, isMobile: true });

    for (const view of [...PAGES, ...TABS]) {
      test(`${view} fits the screen`, async ({ page }) => {
        const errors = [];
        // Safari reports "ResizeObserver loop completed with undelivered notifications" when a chart resizes itself as it draws; it is a notice, not a fault, and nothing on the page reacts to it.
        page.on("pageerror", (e) => { if (!/^ResizeObserver loop/.test(e.message)) errors.push(e.message); });
        // Data requests are refused so the test never depends on the live database.
        await page.route("**/127.0.0.1:54321/**", (route) => route.abort());

        await page.goto(view === "home" ? "/" : `/${view}`);
        await expect(page.locator("main h1, h1").first()).toBeVisible({ timeout: 15000 });
        // Let late-sizing content (charts, images, lazy sections) settle before measuring.
        await page.waitForTimeout(600);
        await page.evaluate(() => window.dispatchEvent(new Event("ons-show-all-cards")));

        const m = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          clientWidth: document.documentElement.clientWidth,
          scrollY: window.scrollY,
          h1s: document.querySelectorAll("h1").length,
        }));

        expect(m.scrollWidth, "page scrolls sideways").toBeLessThanOrEqual(m.clientWidth);
        // Nothing may be cut off inside a card or pushed past the edge of the screen (the page-level check above cannot see a box that simply hides what spills out of it).
        // Draw everything that appears on scrolling first. A visually hidden label parked far off to the side (over 5000px) is not on screen.
        await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); } window.scrollTo(0, 0); });
        // Rows that slide in as they scroll into view (a 0.55s slide from 18px to the right, staggered) are still moving a moment later on a slow machine: wait for them.
        await page.waitForTimeout(900);
        const clipped = (await page.evaluate(findClipped)).filter((c) => c.over < 5000).map((c) => `${c.kind} by ${c.by}: ${c.el} "${c.text}" (${c.over}px)`);
        expect(clipped, "content cut off or off screen").toEqual([]);
        expect(await page.evaluate(findCollapsedBars), "a bar squeezed to nothing").toEqual([]);
        expect(m.scrollY, "page should open at the top").toBe(0);
        expect(m.h1s, "each page has one main heading").toBe(1);
        expect(errors, "no uncaught errors").toEqual([]);
      });
    }
  });
}
