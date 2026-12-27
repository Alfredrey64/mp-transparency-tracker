import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

// On touch screens index.css gives every button `position: relative`, to anchor a larger tap area. A button that a stylesheet class places somewhere (a close button in
// a corner, a button laid over a map) is then moved, on real phones only, unless that rule's :not() list names it. This looks for any that were left out. Some such
// buttons appear only after a tap, so a test that walks the pages does not see them.

const src = path.join(path.dirname(new URL(import.meta.url).pathname), "..");
const files = (dir, ext) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(path.join(dir, e.name), ext) : e.name.endsWith(ext) ? [path.join(dir, e.name)] : []));

// every class written on a <button> itself (not on something inside it)
function buttonClasses() {
  const found = new Set();
  for (const file of files(src, ".jsx")) {
    for (const [tag] of fs.readFileSync(file, "utf8").matchAll(/<button\b(?:[^>"'`{}]|"[^"]*"|'[^']*'|`[^`]*`|\{(?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*\})*>/g)) {
      // a button that places itself with its own style attribute is already left alone by the rule
      if (/position:\s*["'](absolute|fixed|sticky)["']/.test(tag)) continue;
      const written = tag.match(/className=(?:"([^"]*)"|\{`([^`]*)`\})/);
      for (const name of (written?.[1] ?? written?.[2] ?? "").match(/[A-Za-z][\w-]*/g) ?? []) found.add(name);
    }
  }
  return found;
}

describe("touch screens", () => {
  it("leaves every button that a class places where it was put", () => {
    const rule = fs.readFileSync(path.join(src, "index.css"), "utf8").split("\n").find((l) => l.trim().startsWith("button:not(") && l.includes("position: relative; }"));
    const named = new Set([...rule.matchAll(/:not\(\.([\w-]+)/g)].map((m) => m[1]));
    const buttons = buttonClasses();
    const moved = [];
    for (const file of files(src, ".css")) {
      const css = fs.readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
      for (const [, selectors, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
        if (!/(?<![\w-])position\s*:\s*(absolute|fixed|sticky)/.test(body)) continue;
        for (const selector of selectors.split(",")) {
          const last = selector.trim().split(/[\s>+~]+/).pop();
          if (last.includes("::")) continue;
          for (const [, name] of last.matchAll(/\.([A-Za-z][\w-]*)/g)) if (name !== "sr-only" && buttons.has(name) && !named.has(name)) moved.push(`.${name} (${path.basename(file)})`);
        }
      }
    }
    expect(moved).toEqual([]);
  });
});
