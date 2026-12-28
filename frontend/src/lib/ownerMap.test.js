import { describe, it, expect } from "vitest";
import { layout, sharedOwners, ROW } from "./ownerMap";
import { STAKES } from "../data/outletProfiles";

describe("the ownership picture", () => {
  it("picks out the owners with more than one title", () => {
    const shared = sharedOwners({ a: [["x"]], b: [["x"]], c: [["y"]], d: [["unknown"]], e: [["unknown"]] });
    expect([...shared]).toEqual(["x"]);
  });
  it("keeps every name on its own line, and a ribbon for each stake", () => {
    const map = layout(STAKES);
    for (const column of [map.owners, map.outlets]) {
      const ys = column.map((n) => n.y).sort((a, b) => a - b);
      ys.slice(1).forEach((y, i) => expect(y - ys[i]).toBeGreaterThanOrEqual(ROW - 1));
    }
    expect(map.links).toHaveLength(map.keys.reduce((n, k) => n + STAKES[k].length, 0));
    expect(map.outlets.every((o) => o.y > 0 && o.y < map.height)).toBe(true);
  });
  it("draws no two ribbons across each other", () => {
    const { links } = layout(STAKES);
    for (const a of links) for (const b of links) expect((a.y1 - b.y1) * (a.y2 - b.y2), `${a.owner}-${a.outlet} / ${b.owner}-${b.outlet}`).toBeGreaterThanOrEqual(0);
  });
});
