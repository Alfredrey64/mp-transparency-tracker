import { describe, expect, it } from "vitest";
import { dotRadius, hemicycleBox, hemicycleDots, rowsFor } from "./hemicycle";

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

  it.each([1, 2, 5, 60, 90, 96, 108, 129, 650])("keeps every one of %i dots inside the drawing", (total) => {
    const R = 100;
    const dots = hemicycleDots(total);
    const box = hemicycleBox(dots, R);
    const size = dotRadius(dots) * R;
    for (const d of dots) {
      const x = d.r * R * Math.cos(d.a);
      const y = -d.r * R * Math.sin(d.a);
      expect(x - size).toBeGreaterThanOrEqual(box.x);
      expect(x + size).toBeLessThanOrEqual(box.x + box.width);
      expect(y - size).toBeGreaterThanOrEqual(box.y);
      expect(y + size).toBeLessThanOrEqual(box.y + box.height);
    }
  });

  it("copes with a handful of seats", () => {
    for (const n of [1, 2, 3, 5]) expect(hemicycleDots(n)).toHaveLength(n);
  });
});
