import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";

// A dotted or dashed line that "marches" for ever must move a whole number of its own patterns each time round. If it does not, it jumps back part of a dash at the end of
// every loop, which shows as a line that stops and starts.
const files = (dir, ext) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(join(dir, e.name), ext) : e.name.endsWith(ext) ? [join(dir, e.name)] : []));
const css = files(join(process.cwd(), "src"), ".css").map((path) => readFileSync(path, "utf8").replace(/\/\*[\s\S]*?\*\//g, "")).join("\n");
const jsx = files(join(process.cwd(), "src"), ".jsx").map((path) => readFileSync(path, "utf8")).join("\n");

// how far each marching animation moves the dashes: one that only has a start and an end (a line being drawn has stops in between, and is not one of these)
const march = new Map();
for (const [, name, body] of css.matchAll(/@keyframes\s+([\w-]+)\s*\{((?:[^{}]*\{[^{}]*\})*)[^{}]*\}/g)) {
  const stops = [...body.matchAll(/([^{}]+)\{[^{}]*stroke-dashoffset:\s*(-?[\d.]+)/g)].map(([, at, v]) => ({ at: at.trim(), v: Number(v) }));
  if (!stops.length || stops.some((s) => !/^(from|to|0%|100%)$/.test(s.at))) continue;
  const end = (re) => stops.find((s) => re.test(s.at))?.v ?? 0;
  march.set(name, Math.abs(end(/^(to|100%)$/) - end(/^(from|0%)$/)));
}

const rules = [...css.matchAll(/([^{}@;]+)\{([^{}]*)\}/g)].map(([, selector, body]) => ({ selector: selector.trim(), body }));
const lastClass = (selector) => selector.split(/[\s>]+/).pop().match(/\.([\w-]+)/)?.[1];
// the dash pattern of a class: from a style rule, or written on the element itself
const patternOf = (name) => {
  if (!name) return null;
  const styled = rules.find((r) => r.body.includes("stroke-dasharray") && r.selector.split(",").some((s) => lastClass(s.trim()) === name));
  if (styled) return styled.body.match(/stroke-dasharray:\s*([\d.\s,]+)/)?.[1];
  const tag = [...jsx.matchAll(/<\w+[^<]*?strokeDasharray="([\d.\s,]+)"[^<]*?\/?>/g)].find((m) => new RegExp(`className=[^>]*?\\b${name}\\b(?!-)`).test(m[0]));
  return tag?.[1];
};

const loops = rules.flatMap(({ selector, body }) => {
  const names = [...body.matchAll(/animation(?:-name)?:\s*([^;]+)/g)].flatMap((m) => m[1].split(/,(?![^()]*(?:\([^()]*\))*[^()]*\))/)).filter((one) => one.includes("infinite")).flatMap((one) => one.trim().split(/\s+/)).filter((word) => march.has(word));
  if (!names.length) return [];
  return selector.split(",").flatMap((one) => {
    const dashes = body.match(/stroke-dasharray:\s*([\d.\s,]+)/)?.[1] ?? patternOf(lastClass(one.trim()));
    if (!dashes) return [];
    const parts = dashes.trim().split(/[\s,]+/).map(Number);
    const period = parts.reduce((a, b) => a + b, 0) * (parts.length % 2 ? 2 : 1);
    return names.map((name) => ({ where: one.trim(), period, moved: march.get(name) }));
  });
});

describe("looping dashed lines", () => {
  it("finds the lines it is meant to check, including ones whose dashes are written on the element", () => {
    expect(loops.length).toBeGreaterThan(8);
    expect(loops.some((l) => l.where.includes("ttm-shaft"))).toBe(true);
  });

  it("each move a whole number of dash patterns, so none jumps as it goes round", () => {
    const jumps = loops.filter(({ period, moved }) => Math.abs(moved / period - Math.round(moved / period)) > 0.001 || moved < period - 0.001);
    expect(jumps.map((j) => `${j.where}: moves ${j.moved}, pattern ${j.period}`)).toEqual([]);
  });
});
