// Opens every page on an iPhone-sized screen (mobile WebKit, real touch) with the LIVE data service switched on, and checks what the offline phone test cannot:
// the phone-layout test refuses every data request, so pages that fill from the database only ever show their empty state there. Here the lists, cards and
// charts are drawn with real rows, and the same checks run on them:
//   - the page does not scroll sideways;
//   - nothing is cut off inside a box or pushed past the screen edge (the same finder the phone-layout test uses);
//   - no error is thrown, no request to the data service fails;
//   - a bar or fill that should show a share is not squeezed to nothing inside a track (the Councils-page fault);
//   - a card that says it is loading is not still loading after the page has settled.
// Build the site with the real data settings first (set -a; . frontend/.env; set +a; npx vite build --outDir <dir>), serve it, then:
//   node e2e/phone-data.audit.mjs [width] [baseUrl]        (ONLY=page,page limits it; TABS=1 also opens the tab pages)
import { webkit, devices } from "@playwright/test";
import { PAGE_NAMES } from "./pageList.mjs";
import { TABS } from "./pageTabs.mjs";
import { findClipped, findCollapsedBars } from "./clipCheck.js";

const width = Number(process.argv[2] ?? 375);
const base = process.argv[3] ?? "http://localhost:4179";
const ONLY = process.env.ONLY?.split(",");
const PAGES = ["home", "list", "partymatch", ...PAGE_NAMES, ...(process.env.TABS ? TABS : [])].filter((p, i, a) => a.indexOf(p) === i && (!ONLY || ONLY.includes(p)));
const phone = { ...Object.fromEntries(Object.entries(devices["iPhone 13"]).filter(([k]) => k !== "defaultBrowserType")), viewport: { width, height: 740 }, reducedMotion: "reduce" };

// Runs in the page. The touch-screen rule in index.css makes every button position: relative so its invisible tap area works. A button that a CLASS places with
// position: absolute (or fixed or sticky) would be moved out of place by it, on a real phone only, so it is reported here. (The rule is now zero-specificity, so this should stay empty.)
function misplacedButtons() {
  const placers = [];
  const walk = (rules) => { for (const r of rules) {
    if (r.media && !matchMedia(r.media.mediaText).matches) continue;
    // Safari treats a style rule as holding rules (CSS nesting), so look at the rule itself before looking inside it.
    if (r.selectorText && /^(absolute|fixed|sticky)$/.test(r.style?.position)) placers.push({ sel: r.selectorText, pos: r.style.position });
    if (r.cssRules) walk(r.cssRules);
  } };
  for (const sheet of document.styleSheets) { try { walk(sheet.cssRules); } catch { /* a sheet from another site */ } }
  const out = [];
  for (const b of document.querySelectorAll("button")) {
    const cs = getComputedStyle(b);
    if (cs.position !== "relative") continue;
    const hit = placers.find((p) => { try { return b.matches(p.sel); } catch { return false; } });
    if (hit) out.push(`${b.tagName.toLowerCase()}.${String(b.className).split(" ")[0]} should be ${hit.pos} (${hit.sel.slice(0, 50)}) but is relative`);
  }
  return [...new Set(out)].slice(0, 4);
}

const browser = await webkit.launch();
let problems = 0;
let unopened = 0;
const queue = [...PAGES];
async function worker() {
  const ctx = await browser.newContext(phone);
  while (queue.length) {
    const pg = queue.shift();
    const page = await ctx.newPage();
    const errors = [];
    const failed = [];
    page.on("pageerror", (e) => { if (!/^ResizeObserver loop/.test(e.message)) errors.push(e.message.slice(0, 160)); });
    page.on("response", (r) => { if (/supabase\.co/.test(r.url()) && r.status() >= 400) failed.push(`${r.status()} ${r.url().replace(/^https:\/\/[^/]+/, "").slice(0, 90)}`); });
    const found = [];
    try {
      await page.goto(`${base}/${pg === "home" ? "" : pg}`, { waitUntil: "load", timeout: 30000 });
      await page.locator("main h1, h1").first().waitFor({ timeout: 15000 });
      await page.waitForTimeout(2500);
      await page.evaluate(() => window.dispatchEvent(new Event("ons-show-all-cards")));
      await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 50)); } window.scrollTo(0, 0); });
      await page.waitForTimeout(1200);
      const m = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
      if (m.sw > m.cw) found.push(`page scrolls sideways (${m.sw} > ${m.cw})`);
      for (const c of (await page.evaluate(findClipped)).filter((c) => c.over < 5000)) found.push(`${c.kind} by ${c.by}: ${c.el} "${c.text}" (${c.over}px)`);
      found.push(...(await page.evaluate(findCollapsedBars)));
      found.push(...(await page.evaluate(misplacedButtons)));
      const stuck = await page.evaluate(() => [...document.querySelectorAll("main *")].filter((e) => e.children.length === 0 && /^(Loading|Loading…|Loading\.\.\.)$/.test((e.textContent || "").trim())).length);
      if (stuck) found.push(`${stuck} "Loading" label(s) still showing`);
    } catch (e) { unopened += 1; found.push(`could not open: ${String(e.message).split("\n")[0]}`); }
    for (const e of errors) found.push(`error: ${e}`);
    for (const f of failed.slice(0, 3)) found.push(`data request failed: ${f}`);
    if (found.length) { problems += 1; console.log(`\n${pg}\n  - ${[...new Set(found)].slice(0, 8).join("\n  - ")}`); }
    await page.close();
  }
  await ctx.close();
}
await Promise.all([worker(), worker(), worker(), worker()]);
await browser.close();
if (unopened === PAGES.length) {
  console.error(`Nothing was tested: no page could be opened at ${base}. WebKit on a Mac cannot reach a preview that only listens on IPv6, so serve it with \`npx vite preview --host 127.0.0.1\` and pass http://127.0.0.1:<port>.`);
  process.exit(1);
}
console.log(`\n${PAGES.length} pages checked at ${width}px with live data, ${problems} with something to look at`);
