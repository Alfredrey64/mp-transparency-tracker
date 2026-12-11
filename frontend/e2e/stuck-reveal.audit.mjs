// Finds pictures and lists that never appear: a block that is drawn invisible (opacity 0, or data-go="0") until it scrolls into view, and then, after the whole page has been scrolled
// through at a reader's pace, is still invisible. A list taller than the screen on a phone did exactly this (its "a quarter of it must show" test could never be met), leaving a blank gap.
// Usage: node e2e/stuck-reveal.audit.mjs [baseUrl]   (ONLY=a,b limits the pages; PATHS=/mp/141 adds pages; WIDTH=390; HEIGHT=640; WORKERS=4; BROWSER=webkit)
// Best run against a build made with the real data address, so the lists have their real length.
import { chromium, webkit } from "@playwright/test";
import { PAGE_NAMES } from "./pageList.mjs";

const base = process.argv[2] ?? "http://localhost:4179";
const ONLY = process.env.ONLY?.split(",");
const WIDTH = Number(process.env.WIDTH ?? 390);
// A small phone on purpose: a tall list is the first thing to fail where the screen is short.
const HEIGHT = Number(process.env.HEIGHT ?? 640);
const WORKERS = Number(process.env.WORKERS ?? 4);
const type = process.env.BROWSER === "webkit" ? webkit : chromium;
const PAGES = [...["home", "list", ...PAGE_NAMES].filter((p, i, a) => a.indexOf(p) === i && (!ONLY || ONLY.includes(p))), ...(process.env.PATHS?.split(",") ?? [])];

const browser = await type.launch();
const found = [];
let next = 0;

async function worker() {
  while (next < PAGES.length) {
    const name = PAGES[next++];
    const ctx = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    try {
      await page.goto(`${base}${name.startsWith("/") ? name : `/${name === "home" ? "" : name}`}`, { waitUntil: "load", timeout: 45000 });
      await page.waitForTimeout(2500);
      // Scroll the way a person reads: half a screen at a time, a short pause at each stop, down to the bottom (the page may grow as it goes, so look at its height each time).
      await page.evaluate(async () => {
        for (let y = 0; y < document.documentElement.scrollHeight + 800; y += 400) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 220)); }
        await new Promise((r) => setTimeout(r, 1200));
      });
      const res = await page.evaluate(() => {
        const out = [];
        const label = (el) => `${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""}${el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\s+/).slice(0, 2).join(".") : ""}`;
        for (const el of document.querySelectorAll("main *")) {
          if (el.closest("[aria-hidden='true'], [hidden], .sr-only, .visually-hidden, svg, details:not([open]) > :not(summary), .loading-block, [data-allow-hidden]")) continue;
          const r = el.getBoundingClientRect();
          if (r.height < 60 || r.width < 60) continue;
          const cs = getComputedStyle(el);
          if (cs.display === "none" || cs.visibility === "hidden") continue;
          let op = 1;
          let shut = false;
          for (let n = el; n && n !== document.body; n = n.parentElement) {
            const c = getComputedStyle(n);
            op *= Number(c.opacity);
            // A box that is shut on purpose: inert, or squeezed to nothing inside a clipping parent (a closed card's folded-away body).
            if (n.inert || (n !== el && n.getBoundingClientRect().height < 1 && c.overflow !== "visible")) shut = true;
          }
          if (shut) continue;
          const waiting = el.closest("[data-go='0']") === el || el.matches("[data-go='0']");
          if (op < 0.05 || waiting) out.push({ what: label(el), h: Math.round(r.height), op: +op.toFixed(2) });
        }
        return out.slice(0, 8);
      });
      // A second way of arriving: a straight jump to each picture (an "On this page" link, a link with a #, a page opened part-way down), with no gradual scroll first. A picture that is tall
      // while the page is still filling in can miss its moment to be seen when scrolled past in one leap.
      await page.goto(`${base}${name.startsWith("/") ? name : `/${name === "home" ? "" : name}`}`, { waitUntil: "load", timeout: 45000 });
      await page.waitForTimeout(2500);
      // Where to land: the top of each picture, and for a tall one also a point part-way down it (a link to something inside it).
      const tops = await page.evaluate(() => [...document.querySelectorAll("main [data-go]")].flatMap((e) => { const r = e.getBoundingClientRect(); const y = Math.round(r.top + scrollY); return r.height > innerHeight * 1.2 ? [y, y + Math.round(r.height * 0.4)] : [y]; }).filter((y, i, a) => a.indexOf(y) === i));
      for (const y of tops.slice(0, 40)) {
        await page.evaluate((t) => window.scrollTo(0, Math.max(0, t - 80)), y);
        await page.waitForTimeout(450);
        const stuck = await page.evaluate(() => [...document.querySelectorAll("main [data-go='0']")].filter((e) => { const r = e.getBoundingClientRect(); return Math.min(r.bottom, innerHeight) - Math.max(r.top, 0) >= Math.min(r.height, innerHeight) * 0.6 && r.height > 60; }).map((e) => `${e.tagName.toLowerCase()}${e.className && typeof e.className === "string" ? "." + e.className.trim().split(/\s+/).slice(0, 2).join(".") : ""}`));
        for (const w of stuck) res.push({ what: `${w} (still waiting after a direct jump to it)`, h: 0, op: 0 });
        if (stuck.length) break;
      }
      if (res.length) found.push({ name, res });
    } catch (e) { found.push({ name, res: [{ what: "could not check: " + String(e.message).split("\n")[0], h: 0, op: 0 }] }); }
    await ctx.close();
  }
}
await Promise.all(Array.from({ length: WORKERS }, worker));
await browser.close();
console.log(`${PAGES.length} pages at ${WIDTH}px: ${found.length} with something that never appeared`);
for (const f of found.sort((a, b) => a.name.localeCompare(b.name))) { console.log(`\n${f.name}`); for (const r of f.res) console.log(`  - ${r.what}  (${r.h}px tall, opacity ${r.op})`); }
process.exit(found.length ? 1 : 0);
