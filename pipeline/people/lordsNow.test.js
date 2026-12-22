import { describe, it, expect } from "vitest";
import { lordsNow } from "./lordsNow.js";

const peer = (id, extra = {}) => ({ id, gender: id % 2 ? "M" : "F", latestParty: { name: id % 2 ? "Labour" : "Crossbench", backgroundColour: "d50000" }, latestHouseMembership: { membershipFrom: "Life peer", membershipStatus: { statusIsActive: true, statusDescription: "Current Member" } }, ...extra });
const list = Array.from({ length: 800 }, (_, i) => peer(i + 1));
const commons = [{ value: { total: 400, female: 200 } }, { value: { total: 250, female: 63 } }];

describe("who is in the House of Lords", () => {
  it("counts members, those away and the kinds of seat", () => {
    const members = [
      ...list.slice(0, 798),
      peer(799, { latestHouseMembership: { membershipFrom: "Bishops" } }),
      peer(800, { latestHouseMembership: { membershipFrom: "Life peer", membershipStatus: { statusIsActive: false, statusDescription: "Leave of Absence" } } }),
    ];
    const out = lordsNow(members, commons, "2026-12-22");
    expect(out.total).toBe(800);
    expect(out.sitting).toBe(799);
    expect(out.women).toBe(400);
    expect(out.away).toEqual([{ why: "Leave of Absence", n: 1 }]);
    expect(out.kinds).toEqual({ life: 799, judicial: 0, bishop: 1, hereditary: 0 });
    expect(out.parties.map((p) => [p.name, p.total])).toEqual([["Crossbench", 400], ["Labour", 400]]);
    expect(out.commons).toEqual({ total: 650, women: 263 });
    expect(out.ids).toHaveLength(800);
  });
  it("refuses a list that cannot be right", () => {
    expect(() => lordsNow(list.slice(0, 40), commons, "2026-12-22")).toThrow(/cannot be right/);
    expect(() => lordsNow([...list, peer(1)], commons, "2026-12-22")).toThrow(/twice/);
    expect(() => lordsNow(list, [], "2026-12-22")).toThrow(/MPs/);
  });
});
