// Finds text that is cut short on a page: a name or label ending in "…" (or sliced off with no mark at all) because its box was too narrow. Nothing a reader needs should ever be
// cut, so a long name such as "Defence and Home Affairs Division, Prime Minister's Office, Research and Security" must wrap. Checks every page at three widths (a desktop, a half-width
// window like a split screen, a phone) and prints each element still cut, with its text and size. Boxes that clamp a teaser paragraph to a few lines on purpose are counted, not reported.
// A row that truly needs one fixed line carries the class keep-line, and is skipped.
// Usage: node e2e/truncation.audit.mjs [baseUrl]   (ONLY=a,b limits the pages; PATHS=/mp/141 adds profile pages; WIDTHS=1280,940,390; WORKERS=4; BROWSER=webkit)
// Best run against a build made with the real data address (as in the phone data audit), so real names are on the page.
import { chromium, webkit } from "@playwright/test";
import { PAGE_NAMES } from "./pageList.mjs";

const base = process.argv[2] ?? "http://localhost:4178";
const ONLY = process.env.ONLY?.split(",");
const WIDTHS = (process.env.WIDTHS ?? "1280,940,390").split(",").map(Number);
const WORKERS = Number(process.env.WORKERS ?? 4);
const type = process.env.BROWSER === "webkit" ? webkit : chromium;
// PATHS=/mp/141,/lords/3680 adds pages that are not in the page list (a member's profile, a bill).
const PAGES = [...["home", "list", ...PAGE_NAMES].filter((p, i, a) => a.indexOf(p) === i && (!ONLY || ONLY.includes(p))), ...(process.env.PATHS?.split(",") ?? [])];

const browser = await type.launch();
const found = new Map();
let clamps = 0;
let next = 0;

async function worker() {
  while (next < PAGES.length) {
    const name = PAGES[next++];
    for (const width of WIDTHS) {
      const ctx = await browser.newContext({ viewport: { width, height: 900 }, ...(width < 500 ? { deviceScaleFactor: 2, isMobile: true, hasTouch: true } : {}) });
      const page = await ctx.newPage();
      try {
        await page.goto(`${base}${name.startsWith("/") ? name : `/${name === "home" ? "" : name}`}`, { waitUntil: "load", timeout: 45000 });
        await page.waitForTimeout(3500);
        // Scroll down so lazily drawn sections exist, then back up.
        await page.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 700) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } window.scrollTo(0, 0); await new Promise((r) => setTimeout(r, 400)); });
        const res = await page.evaluate(() => {
          const out = []; let clamped = 0;
          for (const el of document.querySelectorAll("main *, header *")) {
            if (el.closest(".keep-line, svg, [aria-hidden='true'], script, style, [data-allow-clip], .sr-only, .visually-hidden")) continue;
            const cs = getComputedStyle(el);
            if (cs.display === "none" || cs.visibility === "hidden") continue;
            const own = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join("").trim();
            if (!own) continue;
            const r = el.getBoundingClientRect();
            // A 1-pixel box is a screen-reader-only label, hidden on purpose; the party-name pair on a phone shows the short form, so the long one is hidden by design.
            if (r.width <= 2 || r.height <= 2) continue;
            if (el.classList.contains("mf-full") && getComputedStyle(el).display === "none") continue;
            const clampLines = cs.webkitLineClamp && cs.webkitLineClamp !== "none";
            if (clampLines) { if (el.scrollHeight > el.clientHeight + 2) clamped++; continue; }
            const hidesX = ["hidden", "clip"].includes(cs.overflowX);
            if (hidesX && el.scrollWidth > el.clientWidth + 1 && (cs.textOverflow === "ellipsis" || cs.whiteSpace === "nowrap")) out.push(`${own.slice(0, 70)} (${el.clientWidth}px box, ${el.scrollWidth}px text) <${el.tagName.toLowerCase()}${typeof el.className === "string" && el.className ? "." + el.className.trim().split(/\s+/)[0] : ""}>`);
          }
          return { out, clamped };
        });
        clamps += res.clamped;
        for (const o of res.out) { const key = `${name}: ${o}`; if (!found.has(key)) found.set(key, new Set()); found.get(key).add(width); }
      } catch (e) {
        found.set(`${name}: could not be checked at ${width}px (${e.message.split("\n")[0].slice(0, 80)})`, new Set([width]));
      }
      await ctx.close();
    }
  }
}

await Promise.all(Array.from({ length: WORKERS }, worker));
await browser.close();
console.log(`${PAGES.length} pages at ${WIDTHS.join(", ")}px. ${found.size} cut texts. (${clamps} paragraphs clamp to a few lines on purpose.)`);
for (const [k, w] of [...found].sort()) console.log(`${k}  [${[...w].join(",")}px]`);
process.exit(found.size ? 1 : 0);
