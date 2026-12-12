// Opens every page, every tab and every MP's own page with real data, and reads what a visitor would see, looking for the marks of a fault that no layout check
// notices: "undefined", "NaN" or a date that did not parse, raw codes such as "&amp;", "1 votes", a doubled word, a picture that did not load, an error in the
// console, and a link to a page of this site that does not exist (which would quietly land on the home page). It also writes out every outside link it saw.
//
// Usage: node e2e/page-text.audit.mjs [baseUrl]      (ONLY=page,page limits it; MPS=0 skips MP pages; LINKS=file writes the outside links there)
// The build it is pointed at needs the real data settings. MP page numbers are read with VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY when they are set.
import { chromium } from "@playwright/test";
import fs from "node:fs";
import { PAGE_NAMES } from "./pageList.mjs";
import { TABS } from "./pageTabs.mjs";

const base = process.argv[2] ?? "http://localhost:4178";
const ONLY = process.env.ONLY?.split(",");
const WORKERS = Number(process.env.WORKERS ?? 4);

async function mpPages() {
  const url = process.env.VITE_SUPABASE_URL, key = process.env.VITE_SUPABASE_ANON_KEY;
  if (process.env.MPS === "0" || !url || !key) return [];
  const res = await fetch(`${url}/rest/v1/politicians?select=id&order=id`, { headers: { apikey: key, Authorization: `Bearer ${key}` } });
  if (!res.ok) throw new Error(`Could not read the MP numbers: ${res.status}`);
  return (await res.json()).map((r) => `mp/${r.id}`);
}

const PAGES = ["home", "list", "partymatch", ...PAGE_NAMES, ...TABS, ...(ONLY ? ONLY.filter((p) => p.startsWith("mp/")) : await mpPages())].filter((p, i, a) => a.indexOf(p) === i && (!ONLY || ONLY.includes(p)));
const KNOWN_VIEWS = new Set(["", "mp", "seatmap", "mpProfile", "tax", "budget", "upcoming", "list", "partymatch", "home", ...PAGE_NAMES]);

// Each rule is a fault that should never be on a finished page.
const RULES = [
  ["a value that is missing", /\bundefined\b|\[object Object\]|\bNaN\b|\bInfinity\b|£\s?null\b|\bnull\b(?=\s*(MPs|votes|%|\)|$))/],
  ["a date that did not parse", /Invalid Date|\b1 (January|Jan) 1970\b|\b01\/01\/1970\b/],
  ["a raw code", /&(amp|nbsp|quot|apos|lt|gt|pound|rsquo|lsquo|ndash|mdash|#\d+|#x[0-9a-f]+);|â€|Ã[©¨¢£]|Â£|\\u[0-9a-f]{4}|\$\{|<\/?(br|p|em|strong|span|div)\b[^>]*>/i],
  ["a wrong plural", /(?<![\d,.£–-])\b1 (MPs|peers|votes|bills|donations|gifts|visits|companies|members|entries|jobs|seats|councils|meetings|questions|years|months|weeks|days|hours|items|interests|roles|datasets|petitions|answers|contracts|people|times|others|payments|shares|sources|results|pages|laws|reports|posts)\b/],
  ["a doubled word", /\b(the|a|an|of|to|in|on|and|is|are|for|with|by|at|from) \1\b/i],
  ["broken punctuation", / ,(?=\s)|,,|\(\s*\)|(?<!\.)\.\.(?![./])| \.(?=\s|$)|: :|; ;/],
  ["a wrong a or an", /\ba (Independent|MP\b|SNP|NHS\b|MSP|hour\b|honest)|\ban (Labour|Conservative|Liberal|Green|peer\b|bill\b|vote\b)/],
  ["placeholder text", /\b(TODO|TBC|TBD|FIXME|lorem ipsum|coming soon)\b/i],
];

const browser = await chromium.launch();
const results = [];
const outside = new Map();
let unopened = 0;
const queue = [...PAGES];
async function worker() {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 850 }, reducedMotion: "reduce", serviceWorkers: "block" });
  while (queue.length) {
    const view = queue.shift();
    const page = await ctx.newPage();
    const found = [];
    page.on("pageerror", (e) => { if (!/^ResizeObserver loop/.test(e.message)) found.push(`error: ${e.message.slice(0, 140)}`); });
    page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|_vercel/.test(m.text())) found.push(`console: ${m.text().slice(0, 140)}`); });
    page.on("response", (r) => { if (r.status() >= 400 && !/_vercel\//.test(r.url())) found.push(`${r.status()} from ${r.url().replace(/^https?:\/\//, "").slice(0, 100)}`); });
    try {
      await page.goto(`${base}/${view === "home" ? "" : view}`, { waitUntil: "load", timeout: 30000 });
      await page.locator("h1").first().waitFor({ timeout: 15000 });
      await page.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {});
      await page.evaluate(() => window.dispatchEvent(new Event("ons-show-all-cards")));
      await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 25)); } });
      await page.waitForTimeout(700);
      const seen = await page.evaluate(() => {
        const main = document.querySelector("main") ?? document.body;
        return {
          text: `${document.title}\n${main.innerText}`,
          labels: [...main.querySelectorAll("[aria-label], [alt], [title]")].map((e) => [e.getAttribute("aria-label"), e.getAttribute("alt"), e.getAttribute("title")].filter(Boolean).join(" ")).join("\n"),
          pictures: [...main.querySelectorAll("img")].filter((i) => i.complete && !i.naturalWidth && i.getBoundingClientRect().width > 0).map((i) => i.getAttribute("src")),
          empty: [...main.querySelectorAll("h1, h2, h3, h4, button, a[href]")].filter((e) => e.getClientRects().length && !e.textContent.trim() && !e.getAttribute("aria-label") && !e.getAttribute("aria-labelledby") && !e.getAttribute("title") && !e.querySelector("img[alt]:not([alt='']), [aria-label], svg title")).map((e) => e.outerHTML.slice(0, 90)),
          links: [...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")),
        };
      });
      for (const [what, rule] of RULES) {
        for (const [where, text] of [["", seen.text], [" (in a label)", seen.labels]]) {
          const m = rule.exec(text);
          if (m) found.push(`${what}${where}: …${text.slice(Math.max(0, m.index - 45), m.index + m[0].length + 45).replace(/\s+/g, " ")}…`);
        }
      }
      for (const p of seen.pictures.slice(0, 3)) found.push(`picture did not load: ${p}`);
      for (const e of seen.empty.slice(0, 3)) found.push(`heading, button or link with no words: ${e}`);
      for (const href of seen.links) {
        if (/^https?:\/\//.test(href)) { if (!outside.has(href)) outside.set(href, view); continue; }
        if (/^(mailto|tel|webcal|blob|data):/.test(href)) continue;
        const path = href.replace(/^#?\/?/, "").split(/[?#]/)[0];
        const first = path.split("/")[0];
        if (href === "#" || href === "") found.push("a link that goes nowhere");
        else if ((href.startsWith("#/") || href.startsWith("/")) && !KNOWN_VIEWS.has(first) && !/\.\w{2,5}$/.test(path)) found.push(`link to a page that does not exist: ${href}`);
      }
    } catch (e) { unopened += 1; found.push(`could not open: ${String(e.message).split("\n")[0]}`); }
    if (found.length) results.push([view, [...new Set(found)].slice(0, 8)]);
    await page.close();
  }
  await ctx.close();
}
await Promise.all(Array.from({ length: WORKERS }, worker));
await browser.close();
if (unopened === PAGES.length) {
  console.error(`Nothing was tested: no page could be opened at ${base}.`);
  process.exit(1);
}
if (process.env.LINKS) fs.writeFileSync(process.env.LINKS, [...outside].map(([url, view]) => `${url}\t${view}`).sort().join("\n") + "\n");
console.log(`Checked ${PAGES.length} pages. ${results.length} with something to look at. ${outside.size} outside links seen.`);
for (const [view, list] of results.sort(([a], [b]) => a.localeCompare(b))) { console.log(`\n${view}`); for (const l of list) console.log(`  - ${l}`); }
