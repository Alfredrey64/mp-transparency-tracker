import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { arrange, LABELS } from "./registerLineParts";

describe("arrange", () => {
  it("lifts out who it was paid under, pairs labels with values and keeps remarks whole", () => {
    const out = arrange(["Paid under: Legal services - A: B", "Hours worked: 34", "Given in kind, not as money", "Marked by the register as corrected: wrong date"]);
    expect(out.under).toBe("Legal services - A: B");
    expect(out.facts).toEqual([{ label: "Hours worked", value: "34", key: "Hours worked: 34" }]);
    expect(out.notes).toEqual(["Given in kind, not as money", "Marked by the register as corrected: wrong date"]);
  });
  it("knows every label the register reader writes", () => {
    const source = readFileSync(new URL("../../../pipeline/interests/registerDetails.js", import.meta.url), "utf8");
    const written = [...source.matchAll(/(?:labelled|between)\("([^"]+)"/g), ...source.matchAll(/[`"]([A-Z][A-Za-z' -]+): (?:\$\{|")/g)].map((m) => m[1]);
    expect(written.length).toBeGreaterThan(30);
    expect(written.filter((label) => label !== "Paid under" && label !== "Marked by the register as corrected" && !LABELS.includes(label))).toEqual([]);
  });
});
