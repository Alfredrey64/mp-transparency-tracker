import { chromium } from "@playwright/test";
import { PAGE_NAMES } from "./pageList.mjs";
const base = "http://localhost:4179";
const b = await chromium.launch();
const pages = ["home", "list", ...PAGE_NAMES];
const rows = [];
const queue = [...pages];
async function w() {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  while (queue.length) {
    const pg = queue.shift(); const page = await ctx.newPage(); let n = 0, bytes = 0; const t = {};
    page.on("response", async (r) => { if (/supabase\.co\/rest/.test(r.url())) { n++; const h = await r.allHeaders().catch(() => ({})); bytes += Number(h["content-length"] || 0) || (await r.body().catch(() => Buffer.alloc(0))).length; const tb = r.url().match(/rest\/v1\/([a-z_]+)/)?.[1]; t[tb] = (t[tb] || 0) + 1; } });
    const t0 = Date.now();
    await page.goto(`${base}/${pg === "home" ? "" : pg}`, { waitUntil: "load" }).catch(() => {});
    await page.waitForTimeout(4000);
    rows.push({ pg, n, kb: Math.round(bytes / 1024), t: Object.entries(t).map(([k, v]) => k + "×" + v).join(" ") });
    await page.close();
  }
}
await Promise.all([w(), w(), w()]);
rows.sort((a, b) => b.kb - a.kb);
for (const r of rows.slice(0, 22)) console.log(String(r.kb).padStart(6), "kB", String(r.n).padStart(3), "req", r.pg, "|", r.t.slice(0, 90));
await b.close();
