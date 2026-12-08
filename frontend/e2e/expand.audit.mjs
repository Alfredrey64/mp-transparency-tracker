// Opens and closes every box that can be opened (anything with aria-expanded, and every <details>) and watches the page height on each frame. A box that
// glides changes the height a little at a time; one that cuts changes it all in one frame. Prints the boxes that cut.
// Usage: node e2e/expand.audit.mjs [baseUrl]   (ONLY=a,b limits the pages; PHONE=1 emulates a phone; PER=8 boxes per page; WORKERS=3; BROWSER=webkit)
// Needs `npx vite preview --port 4178 --strictPort` and `node scripts/mock-data-service.mjs 54321`.
import { chromium, webkit, devices } from "@playwright/test";
import { PAGE_NAMES } from "./pageList.mjs";

const base = process.argv[2] ?? "http://localhost:4178";
const only = process.env.ONLY?.split(",");
const pages = ["", ...PAGE_NAMES.filter((n) => n !== "budget" && n !== "tax")].filter((n) => !only || only.includes(n || "home"));
const per = Number(process.env.PER ?? 8);
const browser = await (process.env.BROWSER === "webkit" ? webkit : chromium).launch();
const options = process.env.PHONE ? devices["iPhone 13"] : { viewport: { width: 1280, height: 800 } };
const ctx = await browser.newContext({ ...options, serviceWorkers: "block" });
const found = [];
let tried = 0;

const SELECT = 'main button[aria-expanded], main [role="button"][aria-expanded], main details > summary';

async function ready(page, name) {
  await page.goto(`${base}/${name}`, { waitUntil: "load" });
  await page.waitForFunction(() => document.querySelector("main h1, main h2"), null, { timeout: 10000 }).catch(() => {});
  // Wait for the page to stop growing, so late content is not mistaken for the box.
  await page.evaluate(async () => {
    let last = 0, same = 0;
    for (let i = 0; i < 40 && same < 3; i++) {
      await new Promise((r) => setTimeout(r, 150));
      const h = document.documentElement.scrollHeight;
      same = h === last ? same + 1 : 0;
      last = h;
    }
  });
}

// Press, then sample the height every frame for 0.6 s.
const press = (handle) => handle.evaluate(async (el) => {
  const heights = [document.documentElement.scrollHeight];
  el.click();
  const start = performance.now();
  while (performance.now() - start < 600) {
    await new Promise((r) => requestAnimationFrame(r));
    heights.push(document.documentElement.scrollHeight);
  }
  const steps = heights.slice(1).map((h, i) => Math.abs(h - heights[i]));
  return { total: Math.abs(heights.at(-1) - heights[0]), biggest: Math.max(0, ...steps) };
});

async function worker() {
  const page = await ctx.newPage();
  while (pages.length) {
    const name = pages.shift();
    try {
      await ready(page, name);
      const n = await page.locator(SELECT).count();
      const seen = new Map();
      for (let i = 0, done = 0; i < n && done < per; i++) {
        const el = page.locator(SELECT).nth(i);
        if (!(await el.isVisible().catch(() => false))) continue;
        const info = await el.evaluate((e) => ({
          kind: (e.closest("details") ?? e).className?.toString().split(" ")[0] || e.parentElement.className?.toString().split(" ")[0] || e.tagName,
          label: (e.innerText || e.getAttribute("aria-label") || "").replace(/\s+/g, " ").slice(0, 50),
        })).catch(() => null);
        // Two of each kind of box is enough to judge it.
        if (!info || (seen.get(info.kind) ?? 0) >= 2) continue;
        seen.set(info.kind, (seen.get(info.kind) ?? 0) + 1);
        done++;
        const url = page.url();
        await el.scrollIntoViewIfNeeded({ timeout: 2000 }).catch(() => {});
        await page.waitForTimeout(250);
        const handle = await el.elementHandle();
        for (const way of ["open", "close"]) {
          const r = await press(handle).catch(() => null);
          if (!r || page.url() !== url) break;
          tried++;
          if (r.total >= 60 && r.biggest >= Math.max(60, r.total * 0.75)) found.push(`${name || "home"}: ${way} "${info.label}" [${info.kind}] moved ${r.biggest}px of ${r.total}px in one frame`);
          await page.waitForTimeout(300);
        }
        await page.keyboard.press("Escape").catch(() => {});
        if (page.url() !== url) await ready(page, name);
      }
    } catch (e) {
      found.push(`${name || "home"}: could not test (${e.message.split("\n")[0].slice(0, 90)})`);
    }
  }
  await page.close();
}

await Promise.all(Array.from({ length: Number(process.env.WORKERS ?? 3) }, worker));
console.log(`${tried} openings and closings tried, ${found.length} cut:`);
console.log(found.sort().join("\n"));
await browser.close();
