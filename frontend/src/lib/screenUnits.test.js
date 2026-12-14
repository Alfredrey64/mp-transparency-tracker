// @vitest-environment node
import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { LAPTOP } from "./display";

// On a big screen the whole page is magnified (screenScale in display.js), and a CSS screen measurement (vw, vh, dvh) is magnified with it, so "100vw" becomes wider than the
// screen. Such a measurement has to be written calc(100vw / var(--ui-zoom, 1)). The one exception needs no thought: clamp() or min() whose upper limit is already reached on a
// laptop, where the extra magnification changes nothing. This reads every source file and lists anything else.
const root = fileURLToPath(new URL("../..", import.meta.url));
const files = [`${root}index.html`, ...readdirSync(`${root}src`, { recursive: true }).filter((f) => /\.(css|jsx?)$/.test(f) && !/\.test\./.test(f)).map((f) => `${root}src/${f}`)];

const UNIT = /(?<![\w.])(\d*\.?\d+)(?:d|s|l)?v(w|h|min|max)(?![\w-])/g;
const size = { w: LAPTOP.width, h: LAPTOP.height, min: LAPTOP.height, max: LAPTOP.width };
const pixels = (s) => { const m = /^\s*(\d*\.?\d+)(px|rem)\s*$/.exec(s ?? ""); return m ? Number(m[1]) * (m[2] === "rem" ? 16 : 1) : null; };

// the function call the text at `at` sits directly inside: its name and arguments
function enclosing(text, at) {
  let depth = 0; let open = -1;
  for (let i = at - 1; i >= 0 && i > at - 400; i -= 1) {
    if (text[i] === ")") depth += 1;
    else if (text[i] === "(") { if (depth === 0) { open = i; break; } depth -= 1; }
    else if (text[i] === ";" || text[i] === "{") break;
  }
  if (open < 0) return null;
  const name = /[a-z-]*$/.exec(text.slice(0, open))[0];
  const args = [""]; depth = 0;
  for (let i = open + 1; i < text.length; i += 1) {
    if (text[i] === "(") depth += 1;
    if (text[i] === ")") { if (depth === 0) break; depth -= 1; }
    if (text[i] === "," && depth === 0) args.push(""); else args[args.length - 1] += text[i];
  }
  return { name, args: args.map((a) => a.trim()) };
}

export function unsafeScreenUnits(source) {
  const text = source.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " ")).replace(/(^|\s)\/\/[^\n]*/g, (c) => c.replace(/[^\n]/g, " "));
  const bad = [];
  for (const m of text.matchAll(UNIT)) {
    const line = text.slice(text.lastIndexOf("\n", m.index) + 1, text.indexOf("\n", m.index) >>> 0);
    const before = text.slice(Math.max(0, m.index - 160), m.index);
    if (/@media|@container|@supports/.test(before.slice(before.lastIndexOf("\n") + 1)) || /\bsizes=/.test(line)) continue;
    if (/^\s*\/\s*var\(--ui-zoom/.test(text.slice(m.index + m[0].length))) continue;
    const reach = (Number(m[1]) * size[m[2]]) / 100;
    const call = enclosing(text, m.index);
    const capped = call && ((call.name === "clamp" && call.args[1] === m[0] && pixels(call.args[2]) !== null && pixels(call.args[2]) <= reach)
      || (call.name === "min" && call.args.includes(m[0]) && call.args.some((a) => pixels(a) !== null && pixels(a) <= reach)));
    if (!capped) bad.push({ line: text.slice(0, m.index).split("\n").length, unit: m[0], text: line.trim().slice(0, 150) });
  }
  return bad;
}

describe("screen measurements hold on a magnified page", () => {
  it("tells a harmless capped size from one that would grow", () => {
    expect(unsafeScreenUnits("a { font-size: clamp(14px, 1.5vw, 17px); width: min(90vw, 560px); }")).toEqual([]);
    expect(unsafeScreenUnits("a { width: calc(100vw / var(--ui-zoom, 1)); }\n@media (max-width: 50vw) { a { color: red } }")).toEqual([]);
    expect(unsafeScreenUnits("a { width: clamp(300px, calc(100vw - 500px), 600px); }")).toHaveLength(1);
    expect(unsafeScreenUnits("a { height: 100dvh; max-height: min(80vh, 900px); margin-left: -50vw; }")).toHaveLength(3);
  });

  it("finds none in the site's own files", () => {
    const found = files.flatMap((f) => unsafeScreenUnits(readFileSync(f, "utf8")).map((b) => `${f.slice(root.length)}:${b.line} ${b.unit} in ${b.text}`));
    expect(found).toEqual([]);
  });
});
