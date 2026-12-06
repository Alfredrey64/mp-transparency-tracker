import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

// A link inside the site that names a page the app does not have lands on the home page (or the list of MPs) instead of where it says. This reads every "#/page" address written in the
// code and checks the first part of each is a page the app knows, the same set vercel.json answers with the app (see vercelRoutes.test.js).
const root = new URL("..", import.meta.url).pathname;
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const app = read("App.jsx");
const loaders = read("pageLoaders.js");
const block = app.slice(app.indexOf("const VALID_VIEWS = new Set(["));
const literal = block.slice(0, block.indexOf("]);"));
const keys = read("data/explainerKeys.js");
const known = new Set([
  ...[...literal.matchAll(/"([A-Za-z0-9_]+)"/g)].map((m) => m[1]),
  ...[...keys.matchAll(/"([A-Za-z0-9_]+)"/g)].map((m) => m[1]),
  ...[...loaders.slice(loaders.indexOf("export const LOADERS")).matchAll(/^ {2}([A-Za-z0-9_]+): /gm)].map((m) => m[1]),
  "mp", "seatmap", "mpProfile", "upcoming", "tax", "budget", "home",
]);

// Words that appear after "#/" only in comments or as a placeholder, and the two pages of the embeddable charts (lib/embed.js, embed.jsx).
const NOT_PAGES = new Set(["key", "x", "page", "answer", "chart"]);

function files(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === "data" ? [] : files(p);
    return /\.(jsx?|mjs)$/.test(e.name) && !/\.test\./.test(e.name) ? [p] : [];
  });
}

describe("links inside the site", () => {
  it("only name pages the app has", () => {
    const bad = [];
    for (const f of files(root)) {
      const text = fs.readFileSync(f, "utf8");
      for (const m of text.matchAll(/["'`]#\/([A-Za-z][A-Za-z0-9_]*)/g)) {
        if (!known.has(m[1]) && !NOT_PAGES.has(m[1])) bad.push(`${path.relative(root, f)}: #/${m[1]}`);
      }
    }
    expect([...new Set(bad)]).toEqual([]);
  });
  it("have a real page behind every \"what's new\" entry", () => {
    const text = read("data/siteUpdates.js");
    const pages = [...text.matchAll(/\bpage: "([A-Za-z0-9_]+)"/g)].map((m) => m[1]).filter((k) => !known.has(k));
    expect([...new Set(pages)]).toEqual([]);
  });
});
