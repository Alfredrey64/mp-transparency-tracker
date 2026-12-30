// Every page at phone, tablet and computer sizes, before and after its boxes are opened. Reports: a page that can be dragged sideways, things that stick out past the
// screen, words cut off by the box around them, words printed over other words, pictures that did not load, and script errors.
// Usage: node e2e/screens.audit.mjs [baseUrl]   (ONLY=a,b limits the pages; SIZES=iphone,ipad limits the sizes; WORKERS=3; PART=1/3; OPEN=0 skips opening; PRESS=0 skips tabs and pop-ups)
// Needs a preview of the built site, e.g. `npx vite preview --port 4178 --strictPort`.
import { webkit } from "@playwright/test";
import { PAGE_NAMES, partOf } from "./pageList.mjs";

const base = process.argv[2] ?? "http://localhost:4178";
const touch = { isMobile: true, hasTouch: true, deviceScaleFactor: 2 };
const SIZES = {
  "iphone-se": { viewport: { width: 375, height: 667 }, ...touch },
  iphone: { viewport: { width: 393, height: 852 }, ...touch },
  "iphone-side": { viewport: { width: 852, height: 393 }, ...touch },
  ipad: { viewport: { width: 820, height: 1180 }, ...touch },
  "ipad-side": { viewport: { width: 1180, height: 820 }, ...touch },
  laptop: { viewport: { width: 1300, height: 800 } },
  desktop: { viewport: { width: 1920, height: 1080 } },
};
const only = process.env.ONLY?.split(",");
const sizes = Object.keys(SIZES).filter((s) => !process.env.SIZES || process.env.SIZES.split(",").includes(s));
const pages = partOf(["", ...PAGE_NAMES.filter((n) => n !== "budget" && n !== "tax")].filter((n) => !only || only.includes(n || "home")));
const found = new Map(); // problem -> the sizes it was seen at
const add = (problem, size) => found.set(problem, (found.get(problem) ?? new Set()).add(size));

// Runs in the page. Returns short descriptions of what looks wrong on screen now.
function look() {
  const out = [];
  const W = document.documentElement.clientWidth;
  if (document.documentElement.scrollWidth > W + 1) out.push(`page scrolls sideways by ${document.documentElement.scrollWidth - W}px`);
  const name = (e) => {
    const c = typeof e.className === "string" ? e.className : e.className?.baseVal;
    return `${e.tagName.toLowerCase()}${c ? "." + c.trim().split(/\s+/)[0] : ""}`;
  };
  const words = (e) => (e.textContent || "").replace(/\s+/g, " ").trim().slice(0, 40);
  const shown = (e) => {
    // what is inside a closed box is laid out but not painted
    if (e.closest("details:not([open]) > :not(summary)")) return false;
    for (let n = e; n && n !== document.body; n = n.parentElement) {
      const s = getComputedStyle(n);
      if (s.visibility === "hidden" || s.display === "none" || Number(s.opacity) < 0.15) return false;
    }
    return true;
  };
  // with a pop-up box open, it is the box that is looked at: the page behind it is meant to be covered
  const main = document.querySelector("dialog[open], [role='dialog']") ?? document.querySelector("main") ?? document.body;
  const texts = [];
  const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const el = node.parentElement;
    if (!node.textContent.trim() || !el || el.closest(".sr-only, [hidden], svg, option, marquee, [aria-hidden='true']") || !shown(el)) continue;
    const range = document.createRange();
    range.selectNodeContents(node);
    // a line hidden by the box around it (a name cut to two lines, or a row scrolled out of a list) is still laid out, and would look as if it lay over whatever comes next
    let clip = null;
    for (let n = el; n && n !== main; n = n.parentElement) if (/hidden|clip|auto|scroll/.test(getComputedStyle(n).overflowY)) { clip = n.getBoundingClientRect(); break; }
    for (const r of range.getClientRects()) {
      if (r.width < 2 || r.height < 2 || (clip && r.top + r.height / 2 > clip.bottom)) continue;
      texts.push({ el, r });
    }
  }
  for (const { el, r } of texts) {
    let box = null, scrolls = false;
    for (let n = el; n && n !== main; n = n.parentElement) {
      const s = getComputedStyle(n);
      if (/auto|scroll/.test(s.overflowX) && n.scrollWidth > n.clientWidth + 1) { scrolls = true; break; }
      if (!box && /hidden|clip/.test(s.overflowX + s.overflowY)) box = { n, s };
    }
    if (scrolls) continue;
    if (box) {
      const b = box.n.getBoundingClientRect();
      const ellipsis = getComputedStyle(el).textOverflow === "ellipsis" || box.s.textOverflow === "ellipsis" || box.s.webkitLineClamp !== "none";
      if (!ellipsis && b.width > 2 && b.height > 2 && (r.right > b.right + 3 || r.left < b.left - 3) && r.left < b.right && r.right > b.left) out.push(`words cut off at the side: ${name(el)} "${words(el)}" in ${name(box.n)}`);
    } else if (r.right > W + 2 || r.left < -2) {
      if (r.left < W && r.right > 0) out.push(`words past the edge of the screen: ${name(el)} "${words(el)}"`);
    }
  }
  // a panel pinned over the page as it scrolls covers words on purpose
  const pinned = (e) => { for (let n = e; n && n !== main; n = n.parentElement) if (/sticky|fixed/.test(getComputedStyle(n).position)) return true; return false; };
  // words printed over other words: two separate pieces of text sharing a good part of the smaller one's area
  const sorted = [...texts].sort((a, b) => a.r.top - b.r.top);
  for (let i = 0; i < sorted.length; i++) {
    const a = sorted[i];
    for (let j = i + 1; j < sorted.length && sorted[j].r.top < a.r.bottom - 2; j++) {
      const b = sorted[j];
      if (a.el === b.el || a.el.contains(b.el) || b.el.contains(a.el) || pinned(a.el) !== pinned(b.el)) continue;
      // lines inside the same tilted box (a rubber stamp) have slanted outlines that only look as if they cross
      if (a.el.parentElement === b.el.parentElement && getComputedStyle(a.el.parentElement).transform !== "none") continue;
      const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
      const h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
      if (w <= 2 || h <= 2 || (w * h) / Math.min(a.r.width * a.r.height, b.r.width * b.r.height) < 0.3) continue;
      // one of them may be covered on purpose (a sticky bar, an open box over the page): only count it if both can be seen at their own middle
      const seenAt = (t) => { const x = t.r.left + t.r.width / 2, y = t.r.top + t.r.height / 2; if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) return true; const hit = document.elementFromPoint(x, y); return hit && (t.el.contains(hit) || hit.contains(t.el)); };
      if (seenAt(a) && seenAt(b)) out.push(`words over words: "${words(a.el)}" and "${words(b.el)}" (${name(a.el)} / ${name(b.el)})`);
    }
  }
  for (const img of main.querySelectorAll("img")) if (img.complete && !img.naturalWidth && img.getAttribute("src") && shown(img)) out.push(`picture did not load: ${img.getAttribute("src").slice(0, 90)}`);
  return [...new Set(out)].slice(0, 8);
}

async function settle(page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight && y < 30000; y += innerHeight * 0.8) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); }
    scrollTo(0, 0);
    let last = 0, same = 0;
    for (let i = 0; i < 25 && same < 3; i++) { await new Promise((r) => setTimeout(r, 150)); const h = document.documentElement.scrollHeight; same = h === last ? same + 1 : 0; last = h; }
  });
}

// Opens one of each kind of box on the page: every <details>, and buttons that say they are closed.
async function openAll(page) {
  return page.evaluate(async () => {
    let n = 0;
    document.querySelectorAll("main details:not([open])").forEach((d, i) => { if (i < 12) { d.open = true; n++; } });
    const seen = new Map();
    for (const b of document.querySelectorAll('main [aria-expanded="false"]:not([aria-haspopup])')) {
      const kind = (typeof b.className === "string" ? b.className.split(" ")[0] : "") || b.parentElement?.className?.toString().split(" ")[0] || b.tagName;
      if ((seen.get(kind) ?? 0) >= 2 || n >= 20 || !b.getClientRects().length || b.closest("dialog, [role='dialog']")) continue;
      seen.set(kind, (seen.get(kind) ?? 0) + 1);
      b.click();
      n++;
      await new Promise((r) => setTimeout(r, 120));
      if (document.querySelector("dialog[open], [role='dialog']")) break;
    }
    await new Promise((r) => setTimeout(r, 900));
    return n;
  });
}

// Presses the other choice in each set of tabs or toggles, and opens one of each kind of pop-up box, looking again after each.
async function pressAll(page, report) {
  const marks = await page.evaluate(() => {
    const kind = (e) => `${e.parentElement?.className?.toString().split(" ")[0]}>${e.className?.toString().split(" ")[0]}`;
    const toggles = new Map(), boxes = new Map();
    let n = 0;
    for (const e of document.querySelectorAll('main [aria-pressed="false"], main [role="tab"][aria-selected="false"]')) {
      if (!e.getClientRects().length || toggles.has(kind(e)) || toggles.size >= 8) continue;
      e.dataset.audit = `t${n++}`;
      toggles.set(kind(e), e.dataset.audit);
    }
    for (const e of document.querySelectorAll('main [aria-haspopup="dialog"]')) {
      if (!e.getClientRects().length || boxes.has(kind(e)) || boxes.size >= 4) continue;
      e.dataset.audit = `b${n++}`;
      boxes.set(kind(e), e.dataset.audit);
    }
    return [...toggles.values(), ...boxes.values()];
  });
  for (const mark of marks) {
    const at = page.url();
    const label = await page.evaluate(async (m) => {
      const e = document.querySelector(`[data-audit="${m}"]`);
      if (!e) return null;
      const words = (e.innerText || e.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim().slice(0, 30);
      e.dispatchEvent(new MouseEvent("click", { bubbles: true })); // parts of a drawing have no click() of their own
      await new Promise((r) => setTimeout(r, 700));
      return words;
    }, mark);
    if (label === null) continue;
    if (page.url().split("#")[0] !== at.split("#")[0] && mark.startsWith("b")) break;
    for (const p of await page.evaluate(look)) report(`after "${label}": ${p}`);
    if (mark.startsWith("b")) {
      await page.keyboard.press("Escape");
      await page.waitForTimeout(400);
    }
  }
  return marks.length;
}

const browser = await webkit.launch();
let looked = 0;
for (const size of sizes) {
  const context = await browser.newContext({ ...SIZES[size], serviceWorkers: "block", reducedMotion: "reduce" });
  const queue = [...pages];
  const worker = async () => {
    const page = await context.newPage();
    let current = "";
    page.on("pageerror", (e) => add(`${current}: script error: ${e.message.slice(0, 120)}`, size));
    while (queue.length) {
      const name = queue.shift();
      current = name || "home";
      try {
        await page.goto(`${base}/${name}`, { waitUntil: "load", timeout: 30000 });
        await page.waitForFunction(() => document.querySelector("main h1, main h2"), null, { timeout: 10000 }).catch(() => {});
        await settle(page);
        looked++;
        for (const p of await page.evaluate(look)) add(`${current}: ${p}`, size);
        if (process.env.OPEN !== "0" && (await openAll(page)) > 0) for (const p of await page.evaluate(look)) add(`${current}: after opening: ${p}`, size);
        if (process.env.PRESS !== "0") await pressAll(page, (p) => add(`${current}: ${p}`, size));
      } catch (e) {
        add(`${current}: could not test (${e.message.split("\n")[0].slice(0, 90)})`, size);
      }
    }
    await page.close();
  };
  await Promise.all(Array.from({ length: Number(process.env.WORKERS ?? 2) }, worker));
  await context.close();
  console.log(`done ${size} (${looked} pages looked at so far, ${found.size} problems)`);
}
await browser.close();
console.log(`\n${looked} page views, ${found.size} problems:`);
console.log([...found].map(([p, s]) => `${p}  [${[...s].join(", ")}]`).sort().join("\n"));
