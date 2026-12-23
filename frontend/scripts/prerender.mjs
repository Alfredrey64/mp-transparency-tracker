// Gives every page its own HTML after the build.
//
// The site is a single-page app: every address is answered with the same index.html and the browser works out the page from the path. That means a
// search engine or a link preview sees the same title and an empty page for all of them, and a visitor sees nothing until the scripts have run. This
// takes the built dist/index.html and writes a copy for each page (dist/taxRates/vat/index.html and so on) with the page's own title, description and
// share tags, and a plain heading and introduction already in the page. The app replaces that text when it starts, so nothing else changes, but the
// first thing a visitor sees now arrives with the HTML instead of after the scripts. Every MP has a copy too (mp-pages.mjs). Addresses with no copy of their own (a seat,
// say) are answered with the home page's HTML by the rewrite in vercel.json; /pre.js hides its opening text when the address is not the home page.
//
//   node scripts/prerender.mjs [distDir]

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { loadEnv } from "vite";
import { routeEntries, footerEntries, ogImageUrl, SITE } from "./build-seo-pages.mjs";
import { fetchMps, mpEntries, mpLinks, sitemapWith } from "./mp-pages.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, "..");
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Drawn to look like the top of a page in the app, which replaces it: the white header strip, then the dark banner (the whole screen on the home page). The words are
// held back for a moment, so on a quick connection the visitor sees one steady frame fade into the page, never a plain page of text swapping for a dark one. On a slow
// connection, or with scripts off, the words arrive on their own.
const CSS = `
.pre{color:var(--c-ink);font-family:'Public Sans',system-ui,sans-serif}
.pre::before{content:"";display:block;height:61px;background:var(--c-paper-card,#fff)}
.pre-top{box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:385px;padding:28px 20px;text-align:center;color:#fff;background:#171f36}
.pre[data-path="/"] .pre-top{justify-content:flex-start;padding-top:90px;min-height:calc(100vh - 61px);background:#0b1b33}
.pre-top>*,.pre-top~*{animation:pre-in .5s ease 1.6s both}
/* the home page and MP pages are laid out differently once the app draws, so their plain text waits longer before showing: on all but a very slow connection the app is first */
.pre[data-path="/"] .pre-top>*,.pre[data-path="/"] .pre-top~*,.pre[data-path^="/mp/"] .pre-top>*,.pre[data-path^="/mp/"] .pre-top~*{animation-delay:4s}
.pre .k{font-size:13px;font-weight:700;color:#b9c6e2;margin:0}
.pre h1{font-family:'Newsreader',Georgia,serif;font-size:clamp(28px,4.4vw,48px);line-height:1.15;margin:14px 0 0;max-width:900px}
.pre-top p+h1+p{font-size:17px;line-height:1.6;color:#d5deef;max-width:780px;margin:14px 0 0}
.pre-top~*{box-sizing:border-box;max-width:820px;margin:18px auto 0;padding:0 20px}
.pre h2{font-size:18px}
.pre ul{padding-left:40px;color:var(--c-ink-soft);line-height:1.6}
.pre a{color:var(--c-ink);font-weight:700}
.pre summary{cursor:pointer;font-weight:700;padding:10px 0}
@media (min-width:881px){.pre::before{height:69px}.pre-top{min-height:393px}.pre[data-path="/"] .pre-top{min-height:calc(100vh - 69px)}}
/* an MP page's dark band is the height of the profile header that replaces it (the same figures as .mp-wait-top in src/index.css) */
.pre[data-path^="/mp/"] .pre-top{min-height:248px}
@media (min-width:881px){.pre[data-path^="/mp/"] .pre-top{min-height:278px}}
@media (max-width:600px){.pre[data-path^="/mp/"] .pre-top{min-height:528px}}
@keyframes pre-in{from{opacity:0}to{opacity:1}}
`;

export function render(template, entry) {
  const url = `${SITE}${entry.path}`;
  const title = esc(entry.title);
  const description = esc(entry.description);
  let html = template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`)
    .replace(/(<meta name="description" content=")[^"]*(")/, `$1${description}$2`)
    .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${esc(url)}$2`)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${title}$2`)
    .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${description}$2`)
    .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${esc(url)}$2`)
    .replace(/(<meta name="twitter:title" content=")[^"]*(")/, `$1${title}$2`)
    .replace(/(<meta name="twitter:description" content=")[^"]*(")/, `$1${description}$2`);
  // The page's own picture for a shared link, when one has been drawn (see scripts/build-page-og.mjs); otherwise the site's, which the template already names.
  if (entry.image) {
    html = html.replace(/(<meta property="og:image" content=")[^"]*(")/, `$1${esc(entry.image)}$2`).replace(/(<meta name="twitter:image" content=")[^"]*(")/, `$1${esc(entry.image)}$2`);
  }
  // A small square picture beside the words, rather than a wide banner: its size is not the banner's, so the two size tags go.
  if (entry.card === "summary") {
    html = html.replace(/(<meta name="twitter:card" content=")[^"]*(")/, `$1summary$2`).replace(/[ \t]*<meta property="og:image:(width|height)"[^>]*>\n?/g, "");
  }
  const block = `<div class="pre" data-path="${esc(entry.path)}"><div class="pre-top"><p class="k">Domesday Live</p><h1>${esc(entry.heading)}</h1><p>${esc(entry.lead ?? entry.description)}</p></div>${entry.bodyHtml ?? ""}</div>`;
  html = html.replace('<div id="root"></div>', `<div id="root">${block}</div><script src="/pre.js"></script>`).replace("</head>", `<style id="pre-css">${CSS.replace(/\n/g, "")}</style></head>`);
  return html;
}

const fileFor = (distDir, entry) => (entry.path === "/" ? path.join(distDir, "index.html") : path.join(distDir, entry.path.replace(/^\//, ""), "index.html"));
function write(distDir, template, entry) {
  const file = fileFor(distDir, entry);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, render(template, entry));
}

export function prerender(distDir, sidebarSource) {
  const template = fs.readFileSync(path.join(distDir, "index.html"), "utf8");
  if (!template.includes('<div id="root"></div>')) throw new Error("dist/index.html has no empty root to fill.");
  let written = 0;
  for (const entry of routeEntries(sidebarSource)) {
    entry.image = ogImageUrl(entry, path.join(root, "public"));
    write(distDir, template, entry);
    written += 1;
  }
  // The footer pages: their own title and description, the site's usual share picture.
  for (const entry of footerEntries()) {
    write(distDir, template, entry);
    written += 1;
  }
  return written;
}

// The MPs' own pages, their addresses in the sitemap, and links to them all from the list page.
export function prerenderMps(distDir, template, entries, today) {
  for (const entry of entries) write(distDir, template, entry);
  const list = path.join(distDir, "list", "index.html");
  // The end of the opening text's own box and then of #root, as render() writes them.
  const end = '</div></div><script src="/pre.js"></script>';
  // A function, so that a "$" in a name is never read as a placeholder.
  if (fs.existsSync(list)) fs.writeFileSync(list, fs.readFileSync(list, "utf8").replace(end, () => `${mpLinks(entries)}${end}`));
  const sitemap = path.join(distDir, "sitemap.xml");
  if (fs.existsSync(sitemap)) fs.writeFileSync(sitemap, sitemapWith(fs.readFileSync(sitemap, "utf8"), entries, today));
  return entries.length;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const dist = path.resolve(process.argv[2] ?? path.join(root, "dist"));
  // Read before the pages are written: the home page's copy replaces index.html, and the MP pages start from the empty one.
  const template = fs.readFileSync(path.join(dist, "index.html"), "utf8");
  const n = prerender(dist, fs.readFileSync(path.join(root, "src/data/sidebarSections.js"), "utf8"));
  console.log(`Wrote ${n} pages into ${path.relative(process.cwd(), dist) || "."}`);
  const env = loadEnv("production", root, "VITE_");
  const today = new Date().toISOString().slice(0, 10);
  try {
    const count = prerenderMps(dist, template, mpEntries(await fetchMps({ url: env.VITE_SUPABASE_URL, key: env.VITE_SUPABASE_ANON_KEY, wait: 1000 }), today), today);
    console.log(`Wrote ${count} MP pages and added them to sitemap.xml`);
  } catch (e) {
    console.warn(`No MP pages this build: ${e.message}. Those addresses are answered with the home page, as any address without its own page is.`);
  }
}
