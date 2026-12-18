// Opens every page on big screens, where the whole page is scaled up to fill the screen (screenScale in src/lib/display.js), and fails if:
//   - the page was not scaled;
//   - anything is wider than the screen, sticks out of a box that hides it, or leaves the screen;
//   - a bar or meter has been squeezed to nothing;
//   - the page raises an error.
// Usage: node e2e/widescreen.audit.mjs [baseUrl]   (ONLY=a,b limits the pages; SIZES=2560x1300 sets the sizes; WORKERS=3; SHOTS=dir saves a picture of each)
// Needs a preview of the built site (and, for the mock figures, `node scripts/mock-data-service.mjs 54321`).
import { chromium, webkit } from "@playwright/test";
import { PAGE_NAMES, partOf } from "./pageList.mjs";
import { sayFailures } from "./sayFailures.mjs";
import { findClipped, findCollapsedBars } from "./clipCheck.js";

const base = process.argv[2] ?? "http://localhost:4178";
const ONLY = process.env.ONLY?.split(",");
const SIZES = (process.env.SIZES ?? "1920x960,2560x1300,3440x1300").split(",").map((s) => s.split("x").map(Number));
const WORKERS = Number(process.env.WORKERS ?? 3);
const PAGES = partOf(["home", ...PAGE_NAMES].filter((p, i, a) => a.indexOf(p) === i && (!ONLY || ONLY.includes(p))));
// the same sum as screenScale
const expected = (w, h) => { const s = Math.min(w / 1440, h / 700, 2.4); return s >= 1.03 ? Math.floor(s * 100) / 100 : 1; };

const browser = await (process.env.BROWSER === "webkit" ? webkit : chromium).launch();
const failures = [];
let next = 0;
let checked = 0;
async function worker() {
  const ctx = await browser.newContext({ viewport: { width: SIZES[0][0], height: SIZES[0][1] }, reducedMotion: "reduce" });
  while (next < PAGES.length) {
    const pg = PAGES[next++];
    const errors = [];
    for (const [width, height] of SIZES) {
      const where = `${pg} at ${width}x${height}`;
      // A new tab for each size. Moving one tab on while it is still fetching part of the page raises an error there that no reader would see.
      const page = await ctx.newPage();
      page.on("pageerror", (e) => errors.push(e.message.slice(0, 160)));
      try {
        await page.setViewportSize({ width, height });
        // A busy CI machine now and then leaves a page without its heading for 30 seconds (a different page each time); it is opened afresh once before that counts as a failure.
        for (let attempt = 0; ; attempt += 1) {
          try {
            await page.goto(`${base}/${pg === "home" ? "" : pg}`, { waitUntil: "load", timeout: 30000 });
            await page.waitForSelector("main h1", { timeout: 30000 });
            break;
          } catch (e) { if (attempt >= 1) throw e; }
        }
        await page.waitForTimeout(1500);
        await page.evaluate(async () => { const h = document.documentElement.scrollHeight; for (let y = 0; y < Math.min(h, 24000); y += innerHeight) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 90)); } window.scrollTo(0, 0); });
        const zoom = await page.evaluate(() => Number(document.documentElement.style.zoom || 1));
        if (pg !== "teacher" && Math.abs(zoom - expected(width, height)) > 0.001) failures.push(`${where}: scaled by ${zoom}, expected ${expected(width, height)}`);
        const sideways = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        if (sideways > 1) failures.push(`${where}: ${sideways}px wider than the screen`);
        for (const c of (await page.evaluate(findClipped)).slice(0, 5)) failures.push(`${where}: ${c.kind} by ${c.by}: ${c.el} "${c.text}" (${c.over}px)`);
        for (const b of await page.evaluate(findCollapsedBars)) failures.push(`${where}: ${b}`);
        if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${pg}-${width}.png` });
        checked += 1;
      } catch (e) { failures.push(`${where}: ${e.message.split("\n")[0]}`); }
      await page.close();
    }
    for (const e of [...new Set(errors)].slice(0, 3)) failures.push(`${pg}: page error: ${e}`);
  }
  await ctx.close();
}
await Promise.all(Array.from({ length: WORKERS }, worker));
await browser.close();
sayFailures(failures);
console.log(`${checked} pages checked on big screens, ${failures.length} problem(s)`);
process.exit(failures.length ? 1 : 0);
