import { test, expect } from "@playwright/test";
import { HUBS } from "../src/data/sidebarSections.js";

// Details that make the site look finished rather than merely working, each of which was once wrong and is now held in place: the page heading sits flush under the
// strip of tabs, pages that sit side by side in a menu group are the same width, the legal and Settings pages are centred.
test.beforeEach(async ({ page }) => { await page.route("**/127.0.0.1:54321/**", (route) => route.abort()); });

const hubPages = HUBS.flatMap((h) => h.pages.map(([key]) => key));

for (const width of [1440, 390]) {
  test(`the heading band sits flush under the tabs or the header on every grouped page, at ${width}px`, async ({ page }) => {
    test.setTimeout(300000);
    await page.setViewportSize({ width, height: 900 });
    const off = [];
    for (const key of hubPages) {
      await page.goto(`/${key}`);
      if (!(await page.waitForSelector(".page-hero", { timeout: 20000 }).then(() => true).catch(() => false))) { off.push(`${key}: no heading band`); continue; }
      const d = await page.evaluate(() => {
        const hero = document.querySelector(".page-hero").getBoundingClientRect().top;
        const above = (document.querySelector(".hubtabs") ?? document.querySelector(".site-header")).getBoundingClientRect().bottom;
        return Math.round(hero - above);
      });
      if (d !== 0) off.push(`${key}: ${d}px`);
    }
    expect(off).toEqual([]);
  });
}

test("pages in the same menu group are the same width, so moving between its tabs does not make the page jump", async ({ page }) => {
  test.setTimeout(300000);
  await page.setViewportSize({ width: 1920, height: 1000 });
  const widths = async (key) => {
    await page.goto(`/${key}`);
    await page.waitForSelector(".page-hero", { timeout: 20000 }).catch(() => {});
    return page.evaluate(() => { const g = document.querySelector("section[aria-label=\"What you're looking at\"]"); return g ? Math.round(g.getBoundingClientRect().width) : null; });
  };
  const uneven = [];
  for (const hub of HUBS) {
    if (hub.key === "partyhub") continue; // the quiz is a deliberately narrow single column beside the wide parties table
    const seen = new Map();
    for (const [key] of hub.pages) seen.set(key, await widths(key));
    const values = [...seen.values()].filter((v) => v !== null);
    if (values.length > 1 && Math.max(...values) - Math.min(...values) > 2) uneven.push(`${hub.key}: ${[...seen].map(([k, w]) => `${k} ${w}`).join(", ")}`);
  }
  expect(uneven).toEqual([]);
});

for (const path of ["/terms", "/privacy", "/settings"]) {
  test(`${path} is centred on a wide screen, not pushed to the left`, async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1000 });
    await page.goto(path);
    const target = page.locator("main h2, main section, main > div > div:nth-of-type(2)").locator("visible=true").first();
    // The page may still be swapping a placeholder for its content, so the measure is retried until it settles.
    await expect.poll(async () => {
      const box = await target.boundingBox({ timeout: 1000 }).catch(() => null);
      return box ? Math.abs(box.x - (1920 - (box.x + box.width))) : 9999;
    }, { message: `${path} is centred`, timeout: 8000 }).toBeLessThanOrEqual(24);
  });
}

test("a group with only two pages shows one 'next' link, not the same page as both previous and next", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/myBallot");
  await page.waitForSelector(".sn, .pf");
  const links = await page.locator(".sn-pn a").evaluateAll((els) => els.map((e) => e.getAttribute("href")));
  expect(new Set(links).size).toBe(links.length);
});

for (const width of [1440, 390]) {
  test(`the two diagrams on the dark money page keep their words inside their boxes, at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/darkMoney");
    await page.waitForSelector(".dk .dk-flow");
    // every label on the money diagram, in both views, fits the box that holds it
    for (const view of ["How it works", "The DUP case, 2016"]) {
      await page.locator(".dk .dg-tabs").getByRole("button", { name: view }).click();
      const spilt = await page.locator(".dk .dk-flow").evaluate((flow) => [...flow.querySelectorAll(".dk-head, .dk-givers li, .dk-box p, .dk-sheet-head, .dk-entry, .dk-under")]
        .filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent.slice(0, 40)));
      expect(spilt, view).toEqual([]);
    }
    // Each step on the thresholds picture has room for its title and its line.
    const over = await page.locator("svg:not(.st-trail-tall) foreignObject").evaluateAll((els) => els.filter((f) => f.getBoundingClientRect().height && f.firstElementChild && f.firstElementChild.getBoundingClientRect().height > f.getBoundingClientRect().height + 1).map((f) => f.textContent.slice(0, 30)));
    expect(over).toEqual([]);
  });
}

for (const width of [1440, 390]) {
  test(`the think tank diagram's 'Independent expert' label fits inside its bar, at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/thinkTanks");
    await page.waitForSelector(".st-chapter figure svg", { state: "attached" });
    const room = await page.locator("svg:visible text").filter({ hasText: /^“Independent” expert$/ }).evaluate((t) => {
      const words = t.getBBox();
      const [bar, accent] = [...t.parentElement.querySelectorAll(":scope > rect")].slice(-2).map((r) => r.getBBox());
      return { left: words.x - (accent.x + accent.width), right: bar.x + bar.width - (words.x + words.width) };
    });
    expect(room.left, "space between the red mark and the label").toBeGreaterThanOrEqual(6);
    expect(room.right, "space after the label").toBeGreaterThanOrEqual(6);
  });
}

for (const width of [1440, 390]) {
  test(`opening a game from far down the Activities list brings its top into view, and going back does too, at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/teacher/activities");
    const cards = page.locator(".act-card");
    await expect(cards).toHaveCount(19);
    const last = cards.nth(12);
    await last.scrollIntoViewIfNeeded();
    expect(await page.evaluate(() => scrollY)).toBeGreaterThan(900);
    await last.click();
    const heading = page.locator(".act h2");
    await expect(heading).toBeFocused();
    // The page now glides there rather than jumping, so wait for it to arrive: the heading ends up on screen, below the top edge and above 260 px.
    await expect.poll(() => heading.evaluate((h) => { const t = Math.round(h.getBoundingClientRect().top); return t > 0 && t < 260; })).toBe(true);
    await page.locator(".act-back").click();
    await expect.poll(() => page.locator(".act h2").evaluate((h) => { const t = Math.round(h.getBoundingClientRect().top); return t > 0 && t < 260; })).toBe(true);
  });
}

// Every word drawn inside a box on the What's hidden pictures stays inside that box, on a wide screen and on a phone.
for (const width of [1440, 390]) {
  test(`words in the What's hidden pictures stay inside their boxes, at ${width}px`, async ({ page }) => {
    test.setTimeout(120000);
    await page.setViewportSize({ width, height: 900 });
    const spill = [];
    for (const key of ["darkMoney", "revolvingDoor", "lobbyingRegister", "thinkTanks"]) {
      await page.goto(`/${key}`);
      await page.waitForSelector(".st-chapter figure svg", { state: "attached" });
      const found = await page.evaluate(() => [...document.querySelectorAll("figure svg")].filter((s) => s.getBoundingClientRect().width > 0).flatMap((s) => [...s.querySelectorAll("g")].flatMap((g) => {
        const rect = [...g.children].find((c) => c.tagName === "rect" && c.getAttribute("width"));
        if (!rect) return [];
        const x = Number(rect.getAttribute("x") ?? 0), w = Number(rect.getAttribute("width"));
        return [...g.children].filter((c) => c.tagName === "text").flatMap((t) => {
          const b = t.getBBox();
          return b.x < x + 2 || b.x + b.width > x + w - 2 ? [`${t.textContent.slice(0, 30)} (${Math.round(b.width)} in ${w})`] : [];
        });
      })));
      for (const f of found) spill.push(`${key}: ${f}`);
    }
    expect(spill).toEqual([]);
  });
}

// The pages written as data (components/explainers) all draw, carry a list of sources with links, and fit a phone as well as a wide screen.
import { EXPLAINER_KEYS } from "../src/data/explainerKeys.js";
for (const width of [1440, 390]) {
  test(`every explainer page draws with a heading, sources and no sideways scroll, at ${width}px`, async ({ page }) => {
    test.setTimeout(240000);
    await page.setViewportSize({ width, height: 900 });
    const bad = [];
    for (const key of EXPLAINER_KEYS) {
      await page.goto(`/${key}`);
      await page.waitForSelector(".st-chapter", { timeout: 10000 }).catch(() => bad.push(`${key}: did not draw`));
      const r = await page.evaluate(() => ({
        h1: document.querySelector("h1")?.textContent?.length ?? 0,
        links: document.querySelectorAll(".st-sources a[href^='https://']").length,
        side: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      }));
      if (!r.h1) bad.push(`${key}: no heading`);
      if (r.links < 1) bad.push(`${key}: no source links`);
      if (r.side > 0) bad.push(`${key}: ${r.side}px sideways`);
    }
    expect(bad).toEqual([]);
  });
}
