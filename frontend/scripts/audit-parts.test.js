// @vitest-environment node
import { describe, expect, it } from "vitest";
import { partOf } from "../e2e/pageList.mjs";

describe("splitting a check into parts", () => {
  const pages = Array.from({ length: 134 }, (_, i) => `p${i}`);
  it("gives every page to exactly one part", () => {
    const parts = [1, 2, 3].map((n) => partOf(pages, `${n}/3`));
    expect(parts.flat().sort()).toEqual([...pages].sort());
    expect(Math.max(...parts.map((p) => p.length)) - Math.min(...parts.map((p) => p.length))).toBeLessThanOrEqual(1);
  });
  it("is the whole list when no part is asked for, and stops on one that makes no sense", () => {
    expect(partOf(pages, "")).toEqual(pages);
    for (const bad of ["3/2", "0/3", "1", "a/b"]) expect(() => partOf(pages, bad)).toThrow(/PART/);
  });
});
