// Two neighbouring elements with the same `key` confuse React: when the key changes it leaves the old element on the page, so boxes pile up as a person presses about.
// The build says nothing about it, so every component is read here and neighbours written with the same key are reported.
import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseAst } from "vite";

const FILES = readdirSync("src", { recursive: true }).map(String).filter((f) => f.endsWith(".jsx") && !f.includes(".test."));

// the elements an expression can put straight into its parent: itself, after `&&`, or either side of `? :` (a list built with map has its own keys)
function elementsOf(node) {
  if (!node) return [];
  if (node.type === "JSXElement") return [node];
  if (node.type === "JSXExpressionContainer") return elementsOf(node.expression);
  if (node.type === "LogicalExpression") return elementsOf(node.right);
  if (node.type === "ConditionalExpression") return [...elementsOf(node.consequent), ...elementsOf(node.alternate)];
  return [];
}

function keyOf(element, code) {
  const attr = element.openingElement.attributes.find((a) => a.type === "JSXAttribute" && a.name.name === "key");
  return attr?.value ? code.slice(attr.value.start, attr.value.end) : null;
}

export function repeatedKeys(code) {
  const found = [];
  const walk = (node) => {
    if (!node || typeof node.type !== "string") return;
    if (node.type === "JSXElement" || node.type === "JSXFragment") {
      const seen = new Set();
      for (const child of node.children) {
        // one child's two sides of `? :` never show together, so they are only held against the other children
        const own = new Map(elementsOf(child).map((element) => [keyOf(element, code), element]));
        own.delete(null);
        for (const [key, element] of own) {
          if (seen.has(key)) found.push(`line ${code.slice(0, element.start).split("\n").length}: key=${key}`);
          seen.add(key);
        }
      }
    }
    for (const value of Object.values(node)) {
      if (Array.isArray(value)) value.forEach(walk);
      else if (value && typeof value === "object") walk(value);
    }
  };
  walk(parseAst(code, { lang: "jsx" }));
  return found;
}

describe("keys on neighbouring elements", () => {
  it("notices two neighbours with one key, and leaves different ones alone", () => {
    expect(repeatedKeys("const a = <div>{x && <i key={s.id} />}<b key={s.id} /></div>;")).toEqual(["line 1: key={s.id}"]);
    expect(repeatedKeys("const a = <div><i key={`a ${s.id}`} />{y && <b key={`b ${s.id}`} />}</div>;")).toEqual([]);
    expect(repeatedKeys("const a = <div>{open ? <i key={s.id} /> : <b key={s.id} />}</div>;")).toEqual([]);
  });
  it("finds none in the site's components", () => {
    expect(FILES.length).toBeGreaterThan(100);
    expect(FILES.flatMap((f) => repeatedKeys(readFileSync(`src/${f}`, "utf8")).map((x) => `${f} ${x}`))).toEqual([]);
  });
});
