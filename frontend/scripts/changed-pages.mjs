// Which pages use a given file: follows each page's imports, so a change to one diagram names the pages that draw it. Used by scripts/push-check.mjs.
import fs from "node:fs";
import path from "node:path";

const SPECIFIER = /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+|@import\s+(?:url\()?)["'](\.{1,2}\/[^"'?]+)/g;
const ENDINGS = ["", ".js", ".jsx", ".mjs", ".json", ".css", "/index.js", "/index.jsx"];

const resolve = (from, spec) => ENDINGS.map((e) => path.resolve(path.dirname(from), spec) + e).find((f) => fs.existsSync(f) && fs.statSync(f).isFile());

export function importsOf(file) {
  if (!/\.(m?js|jsx|css)$/.test(file) || !fs.existsSync(file)) return [];
  return [...fs.readFileSync(file, "utf8").matchAll(SPECIFIER)].map((m) => resolve(file, m[1])).filter(Boolean);
}

export function closure(start) {
  const seen = new Set();
  const todo = [...start];
  while (todo.length) {
    const file = todo.pop();
    if (seen.has(file)) continue;
    seen.add(file);
    todo.push(...importsOf(file));
  }
  return seen;
}

// Page name -> the files its loader asks for (read from the text of src/pageLoaders.js).
export function pageEntries(root) {
  const loaders = path.join(root, "src", "pageLoaders.js");
  const text = fs.readFileSync(loaders, "utf8");
  const shared = Object.fromEntries([...text.matchAll(/^const (\w+) = \(\) => import\("([^"]+)"\)/gm)].map((m) => [m[1], m[2]]));
  const body = text.slice(text.indexOf("export const LOADERS"));
  const pages = {};
  for (const [, name, rest] of body.matchAll(/^ {2}(\w+): (.+)$/gm)) {
    const specs = [...rest.matchAll(/import\("([^"]+)"\)/g)].map((m) => m[1]);
    for (const [variable, spec] of Object.entries(shared)) if (new RegExp(`\\b${variable}\\b`).test(rest)) specs.push(spec);
    pages[name] = specs.map((s) => resolve(loaders, s)).filter(Boolean);
  }
  return pages;
}

// files: paths relative to root. Returns { all: true } when a file is part of the frame round every page (or cannot be placed), else the names of the pages that use the files.
export function pagesUsing(root, files) {
  const entries = pageEntries(root);
  const closures = Object.entries(entries).map(([name, start]) => [name, closure(start)]);
  // The frame: everything the site loads before any page, not following into the pages themselves.
  const loaders = path.join(root, "src", "pageLoaders.js");
  const frame = new Set();
  const todo = [path.join(root, "src", "main.jsx")];
  while (todo.length) {
    const file = todo.pop();
    if (frame.has(file)) continue;
    frame.add(file);
    if (file !== loaders) todo.push(...importsOf(file));
  }
  const names = new Set();
  for (const file of files) {
    if (/\.test\.(js|jsx|mjs)$/.test(file) || !file.startsWith("src/")) continue;
    const full = path.join(root, file);
    const users = closures.filter(([, c]) => c.has(full)).map(([name]) => name);
    if (frame.has(full) || users.length === 0) return { all: true, because: file };
    users.forEach((u) => names.add(u));
  }
  return { all: false, names: [...names].sort() };
}
