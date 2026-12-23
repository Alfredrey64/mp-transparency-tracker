import { describe, it, expect } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { buildSeoPages, readSidebarPages, pageList, routeEntries, footerEntries, clip, ogFileName, ogImageUrl, SITE } from "./build-seo-pages.mjs";
import { prerender, render } from "./prerender.mjs";
import { SECTIONS } from "../src/data/sidebarSections";
import { ANSWERS } from "../src/data/answers";

const here = path.dirname(new URL(import.meta.url).pathname);
const source = fs.readFileSync(path.join(here, "../src/data/sidebarSections.js"), "utf8");

describe("search and link-preview pages", () => {
  it("find every page in the sidebar", () => {
    const keys = new Set(readSidebarPages(source).map((p) => p.key));
    for (const item of SECTIONS.flatMap((s) => s.items)) expect(keys.has(item.key), item.key).toBe(true);
  });
  it("write a page for every section and answer, and a sitemap that lists them", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "seo-"));
    const urls = buildSeoPages(dir, source);
    expect(urls.length).toBe(routeEntries(source).length);
    expect(urls.length).toBeGreaterThan(pageList(source).length + ANSWERS.length);
    for (const a of ANSWERS) expect(fs.existsSync(path.join(dir, "p", "answers", `${a.id}.html`)), a.id).toBe(true);
    const page = fs.readFileSync(path.join(dir, "p", "howtovote.html"), "utf8");
    expect(page).toContain("<title>How to vote | Domesday Live</title>");
    expect(page).toContain(`${SITE}/howtovote`);
    expect(page).toContain('data-go="/howtovote"');
    expect(page).toContain('og:image');
    const sitemap = fs.readFileSync(path.join(dir, "sitemap.xml"), "utf8");
    expect(sitemap).toContain(`${SITE}/answers/why-housing-expensive`);
    expect(sitemap).toContain(`${SITE}/taxRates/vat`);
    expect(sitemap).not.toContain("/p/");
    expect(sitemap).toContain(`<loc>${SITE}/</loc>`);
    expect(fs.readFileSync(path.join(dir, "p", "go.js"), "utf8")).toContain("location.replace");
  });
  it("keep a question's text safe inside the page", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "seo-"));
    buildSeoPages(dir, source);
    const html = fs.readFileSync(path.join(dir, "p", "answers", "what-is-gdp.html"), "utf8");
    expect(html).not.toMatch(/<script>(?!\s*<\/script>)/);
    expect(html).toContain("What is GDP?");
  });
  it("clips text at the end of a sentence or a word", () => {
    expect(clip("Short.")).toBe("Short.");
    const long = `${"A sentence that goes on. ".repeat(12)}Tail`;
    expect(clip(long, 100).endsWith(".")).toBe(true);
    expect(clip("word ".repeat(80), 50).endsWith("\u2026")).toBe(true);
  });
});

describe("prerendered pages", () => {
  const template = '<!doctype html><html><head><title>Domesday Live</title><meta name="description" content="old" /><link rel="canonical" href="https://x/" /><meta property="og:title" content="old" /><meta property="og:description" content="old" /><meta property="og:url" content="https://x/" /><meta name="twitter:title" content="old" /><meta name="twitter:description" content="old" /></head><body><div id="root"></div></body></html>';
  it("give a page its own title, tags and opening text", () => {
    const html = render(template, { path: "/taxRates/vat", title: "VAT | Domesday Live", description: "About \"VAT\" & more", heading: "VAT", bodyHtml: "<ul><li>x</li></ul>" });
    expect(html).toContain("<title>VAT | Domesday Live</title>");
    expect(html).toContain('content="About &quot;VAT&quot; &amp; more"');
    expect(html).toContain(`href="${SITE}/taxRates/vat"`);
    expect(html).toContain('<div id="root"><div class="pre" data-path="/taxRates/vat"><div class="pre-top"><p class="k">Domesday Live</p><h1>VAT</h1>');
    expect(html).toContain('<script src="/pre.js"></script>');
    expect(html.match(/<h1>/g)).toHaveLength(1);
    expect(html).not.toContain("content=\"old\"");
  });
  it("give each footer page its own title and description in its built copy, and keep them out of the sitemap", () => {
    const dist = fs.mkdtempSync(path.join(os.tmpdir(), "dist-"));
    fs.writeFileSync(path.join(dist, "index.html"), template);
    prerender(dist, source);
    for (const e of footerEntries()) {
      const html = fs.readFileSync(path.join(dist, e.path.slice(1), "index.html"), "utf8");
      expect(html).toContain(`<title>${e.title.replace(/&/g, "&amp;")}</title>`);
      expect(html).not.toContain("A simple breakdown of UK politics. See who your MP is");
      expect(e.description.length).toBeGreaterThan(50);
      expect(e.description.length).toBeLessThanOrEqual(175);
    }
    expect(routeEntries(source).map((e) => e.path)).not.toContain("/privacy");
  });
  it("write a copy of the built page for every address", () => {
    const dist = fs.mkdtempSync(path.join(os.tmpdir(), "dist-"));
    fs.writeFileSync(path.join(dist, "index.html"), template);
    const n = prerender(dist, source);
    expect(n).toBe(routeEntries(source).length + footerEntries().length);
    expect(fs.readFileSync(path.join(dist, "taxRates", "vat", "index.html"), "utf8")).toContain("<h1>VAT: how the rate has changed</h1>");
    expect(fs.readFileSync(path.join(dist, "answers", "what-is-gdp", "index.html"), "utf8")).toContain("What is GDP?");
    expect(fs.readFileSync(path.join(dist, "index.html"), "utf8")).toContain("A simple breakdown of UK politics");
  });
});

describe("each page's own link-preview image", () => {
  const entry = { path: "/taxRates/vat", heading: "VAT", description: "How VAT works" };
  it("is named from the page's address and the words printed on it, so changed words get a new name", () => {
    const name = ogFileName(entry);
    expect(name).toMatch(/^taxRates-vat-[0-9a-f]{8}\.jpg$/);
    expect(ogFileName({ ...entry })).toBe(name);
    expect(ogFileName({ ...entry, heading: "Value added tax" })).not.toBe(name);
    expect(ogFileName({ ...entry, description: "Something else" })).not.toBe(name);
  });
  it("goes into a page's share tags when it has been drawn, and the site's image is kept when it has not", () => {
    const template = '<!doctype html><html><head><title>x</title><meta name="description" content="old" /><link rel="canonical" href="https://x/" /><meta property="og:title" content="old" /><meta property="og:description" content="old" /><meta property="og:url" content="https://x/" /><meta property="og:image" content="https://domesdaylive.co.uk/og-image.png?v=16" /><meta name="twitter:title" content="old" /><meta name="twitter:description" content="old" /><meta name="twitter:image" content="https://domesdaylive.co.uk/og-image.png?v=16" /></head><body><div id="root"></div></body></html>';
    const withImage = render(template, { ...entry, title: "VAT", image: `${SITE}/og/${ogFileName(entry)}` });
    expect(withImage).toContain(`<meta property="og:image" content="${SITE}/og/${ogFileName(entry)}" />`);
    expect(withImage).toContain(`<meta name="twitter:image" content="${SITE}/og/${ogFileName(entry)}" />`);
    const without = render(template, { ...entry, title: "VAT" });
    expect(without).toContain("og-image.png?v=16");
  });
  it("is looked for in public/og, and never for the home page", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "og-"));
    expect(ogImageUrl(entry, dir)).toBeNull();
    fs.mkdirSync(path.join(dir, "og"));
    fs.writeFileSync(path.join(dir, "og", ogFileName(entry)), "x");
    expect(ogImageUrl(entry, dir)).toBe(`${SITE}/og/${ogFileName(entry)}`);
    expect(ogImageUrl({ path: "/", heading: "h", description: "d" }, dir)).toBeNull();
  });
  it("has been drawn for every page, so a new page or new wording needs `node scripts/build-page-og.mjs` before it is committed", () => {
    const missing = routeEntries(source).filter((e) => e.path !== "/" && !fs.existsSync(path.join(here, "../public/og", ogFileName(e)))).map((e) => e.path);
    expect(missing).toEqual([]);
  });
  it("leaves no image behind for a page that no longer exists", () => {
    const wantedNames = new Set(routeEntries(source).filter((e) => e.path !== "/").map(ogFileName));
    const stale = fs.readdirSync(path.join(here, "../public/og")).filter((f) => f.endsWith(".jpg") && !wantedNames.has(f));
    expect(stale).toEqual([]);
  });
});
