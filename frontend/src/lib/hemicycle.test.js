import { describe, expect, it } from "vitest";
import { dotRadius, hemicycleDots, rowsFor } from "./hemicycle";

// The chambers the page draws: the Senedd before and after 2026, the Northern Ireland Assembly, Holyrood and the Commons.
describe("hemicycle", () => {
  it.each([60, 90, 96, 108, 129, 650])("spreads %i seats evenly", (total) => {
    const dots = hemicycleDots(total);
    expect(dots).toHaveLength(total);
    const rows = rowsFor(total);
    const between = 0.58 / (rows - 1);
    for (const r of new Set(dots.map((d) => d.r))) {
      const along = (Math.PI * r) / (dots.filter((d) => d.r === r).length - 1);
      expect(along / between, `arc ${r.toFixed(2)} of ${total}`).toBeGreaterThan(0.7);
      expect(along / between, `arc ${r.toFixed(2)} of ${total}`).toBeLessThan(1.45);
    }
    // no two dots touch
    const at = dots.map((d) => [d.r * Math.cos(d.a), d.r * Math.sin(d.a)]);
    const size = dotRadius(dots);
    for (let i = 0; i < at.length; i += 1) for (let j = i + 1; j < at.length; j += 1) expect(Math.hypot(at[i][0] - at[j][0], at[i][1] - at[j][1])).toBeGreaterThan(size * 2);
  });

  it("copes with a handful of seats", () => {
    for (const n of [1, 2, 3, 5]) expect(hemicycleDots(n)).toHaveLength(n);
  });
});
