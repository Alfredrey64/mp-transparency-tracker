import { describe, expect, it } from "vitest";
import { curled, foldAt } from "./pagePeel";

describe("the calendar's peeling pages", () => {
  it("leaves the page flat before it starts to turn", () => {
    expect(foldAt(0, 86, 94)).toBeNull();
  });

  it("lifts from the bottom corner first", () => {
    const { n, origin } = foldAt(0.1, 86, 94);
    const depth = (x, y) => (x - origin.x) * n.x + (y - origin.y) * n.y;
    expect(depth(86, 94)).toBeGreaterThan(0);
    expect(depth(0, 0)).toBeLessThan(0);
  });

  it("has lifted the whole page by the end", () => {
    const { n, origin } = foldAt(1, 86, 94);
    for (const [x, y] of [[0, 0], [86, 0], [0, 94], [86, 94]]) expect((x - origin.x) * n.x + (y - origin.y) * n.y).toBeGreaterThan(0);
  });

  it("rolls round the curl without a jump, then lies back over", () => {
    const radius = 10;
    expect(curled(-5, radius)).toBe(-5);
    expect(curled(0, radius)).toBe(0);
    expect(curled(Math.PI * radius - 0.001, radius)).toBeCloseTo(0, 2);
    expect(curled(Math.PI * radius + 5, radius)).toBeCloseTo(-5, 5);
  });
});
