// Watches every number on every page while it is moving, and fails if any is cut off on any frame. numbers-fit.audit.mjs looks once things have settled; a figure that is counting
// up is a different width on each frame, and can be sliced for a moment, or left sliced, by a box that fits only the value it ends on.
// On each frame where a piece of text with a digit in it changes, it checks that:
//   - the text stays inside every box around it that hides what overflows;
//   - a counting figure stays inside the box it is drawn in (CountUp.jsx marks it data-counting).
// Usage: node e2e/numbers-motion.audit.mjs [baseUrl]   (ONLY=a,b limits the pages; WIDTHS=390,1280 sets the widths; WORKERS=2; PART=1/3; BROWSER=webkit)
// Needs a preview of the built site (and, for the mock figures, `node scripts/mock-data-service.mjs 54321`).
import { chromium, webkit } from "@playwright/test";
import { PAGE_NAMES, partOf } from "./pageList.mjs";
import { sayFailures } from "./sayFailures.mjs";

const base = process.argv[2] ?? "http://localhost:4178";
const ONLY = process.env.ONLY?.split(",");
const WIDTHS = (process.env.WIDTHS ?? "390,1280,2100").split(",").map(Number);
const WORKERS = Number(process.env.WORKERS ?? 2);
const PAGES = partOf(["home", ...PAGE_NAMES].filter((p, i, a) => a.indexOf(p) === i && (!ONLY || ONLY.includes(p))));

// Runs in the page from the first moment.
function watch() {
  window.__cut = new Map();
  window.__seen = 0;
  const waiting = new Set();
  const name = (e) => `${e.tagName.toLowerCase()}${typeof e.className === "string" && e.className.trim() ? "." + e.className.trim().split(/\s+/)[0] : ""}`;
  const report = (el, why, text) => window.__cut.set(`${why} | ${name(el)} in ${el.parentElement ? name(el.parentElement) : ""}`, text.trim().slice(0, 30));
  const check = (el) => {
    // The lobbying page's ticker is a strip of firm names that drifts past for ever, fading out at both ends: a name part-way off the edge is how it is meant to look.
    if (!el.isConnected || el.closest("svg, script, style, .sr-only, [hidden], .lr-ticker")) return;
    const cs = getComputedStyle(el);
    if (cs.visibility === "hidden" || cs.display === "none") return;
    const range = document.createRange();
    range.selectNodeContents(el);
    const r = range.getBoundingClientRect();
    if (r.width < 2 || r.height < 2 || r.bottom < 0 || r.top > innerHeight) return;
    window.__seen += 1;
    const text = el.textContent;
    const own = el.closest("[data-counting]");
    if (own) { const b = own.getBoundingClientRect(); if (r.left < b.left - 1 || r.right > b.right + 1) report(own, "counting figure wider than the box it is drawn in", text); }
    for (let a = el; a && a !== document.body; a = a.parentElement) {
      const s = getComputedStyle(a);
      if (s.opacity === "0") return; // not on show yet
      if (s.overflowX === "visible" && s.overflowY === "visible") continue;
      if (s.webkitLineClamp !== "none" && s.webkitLineClamp) return; // a long passage folded to a few lines on purpose, with a button that opens it
      if (/auto|scroll/.test(s.overflowX) && a.scrollWidth > a.clientWidth) return; // a strip the reader scrolls
      const b = a.getBoundingClientRect();
      if (b.width < 3 || b.height < 3) return; // folded away
      const size = parseFloat(cs.fontSize);
      if (s.overflowX !== "visible" && (r.left < b.left - 1 || r.right > b.right + 1)) { report(a, "cut at the side", text); return; }
      if (s.overflowY !== "visible" && !/auto|scroll/.test(s.overflowY) && (r.top < b.top - size * 0.2 || r.bottom > b.bottom + size * 0.2) && r.top < b.bottom && r.bottom > b.top) { report(a, "cut at the top or bottom", text); return; }
    }
  };
  const flush = () => { const now = [...waiting]; waiting.clear(); now.forEach(check); };
  const note = (node) => {
    const el = node.nodeType === 3 ? node.parentElement : node;
    if (!el || el.nodeType !== 1 || !/\d/.test(el.textContent)) return;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let t = walker.nextNode(); t; t = walker.nextNode()) if (/\d/.test(t.textContent) && t.parentElement) { if (!waiting.size) requestAnimationFrame(flush); waiting.add(t.parentElement); }
  };
  const start = () => new MutationObserver((list) => { for (const m of list) { if (m.type === "characterData") note(m.target); else m.addedNodes.forEach(note); } }).observe(document.documentElement, { subtree: true, childList: true, characterData: true });
  if (document.documentElement) start(); else addEventListener("DOMContentLoaded", start);
}

const browser = await (process.env.BROWSER === "webkit" ? webkit : chromium).launch();
const failures = [];
// Pages that hold a second view behind a button are watched a second time with that button pressed.
const SUBVIEWS = { ministerialMeetings: ["Trips abroad"], fundingFlow: ["Schools in England", "Councils in England", "Police", "Roads and transport", "Defence", "The devolved nations", "Pensions and benefits"] };
const TASKS = PAGES.flatMap((pg) => [{ pg, click: null }, ...(SUBVIEWS[pg] ?? []).map((click) => ({ pg, click }))]);
let next = 0;
let checked = 0;
let readings = 0;
async function worker() {
  const ctx = await browser.newContext({ viewport: { width: WIDTHS[0], height: 900 } });
  await ctx.addInitScript(watch);
  while (next < TASKS.length) {
    const { pg: name, click } = TASKS[next++];
    const pg = click ? `${name} [${click}]` : name;
    const page = await ctx.newPage();
    for (const width of WIDTHS) {
      try {
        await page.setViewportSize({ width, height: width < 700 ? 800 : 1000 });
        // A busy CI machine now and then leaves a page without its heading for 30 seconds (a different page each time); it is opened afresh once before that counts as a failure.
        for (let attempt = 0; ; attempt += 1) {
          try {
            await page.goto(`${base}/${name === "home" ? "" : name}`, { waitUntil: "load", timeout: 30000 });
            await page.waitForSelector("main h1", { timeout: 30000 });
            break;
          } catch (e) { if (attempt >= 1) throw e; }
        }
        await page.waitForTimeout(600);
        if (click) await page.getByRole("button", { name: new RegExp(`^${click}`) }).click();
        // Down the page slowly enough for each count to run while it is on screen.
        await page.evaluate(async () => { for (let y = 0; y < Math.min(document.documentElement.scrollHeight, 16000); y += innerHeight * 0.8) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 450)); } });
        await page.waitForTimeout(900);
        const { cut, seen } = await page.evaluate(() => ({ cut: [...window.__cut], seen: window.__seen }));
        for (const [where, text] of cut.slice(0, 6)) failures.push(`${pg} at ${width}: ${where} "${text}"`);
        readings += seen;
        checked += 1;
      } catch (e) { failures.push(`${pg} at ${width}: ${e.message.split("\n")[0]}`); }
    }
    await page.close();
  }
  await ctx.close();
}
await Promise.all(Array.from({ length: WORKERS }, worker));
await browser.close();
sayFailures(failures);
console.log(`${checked} page views watched, ${readings} readings of numbers, ${failures.length} problem(s)`);
process.exit(failures.length ? 1 : 0);
