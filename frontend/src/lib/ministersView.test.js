import { describe, it, expect } from "vitest";
import data from "../data/ministersInterests.json";
import { ministerFor, sectionsOf, searchMinisters, countOf, kindCounts, departmentsOf, SECTIONS, KIND_COLOURS, FILTERS, wallGroups, standingOf, ringOf } from "./ministersView";

const ministers = [
  { id: 1, name: "A Person", roles: [{ role: "Minister of State", department: "Home Office" }], interests: { previous: ["Teacher"], family: ["A family member works for a water company"] }, notes: [] },
  { id: 2, name: "B Person", roles: [{ role: "Secretary of State", department: "HM Treasury" }], interests: { financial: ["Civil Service Pension"] }, notes: [] },
];

describe("the ministers' list", () => {
  it("finds a minister by member number and orders what they declare", () => {
    expect(sectionsOf(ministerFor({ ministers }, "1")).map((s) => s.key)).toEqual(["family", "previous"]);
    expect(ministerFor({ ministers }, 3)).toBeNull();
  });
  it("searches what was declared, the job and the department", () => {
    expect(searchMinisters(ministers, "water").map((m) => m.id)).toEqual([1]);
    expect(searchMinisters(ministers, "treasury").map((m) => m.id)).toEqual([2]);
    expect(searchMinisters(ministers, "", "family").map((m) => m.id)).toEqual([1]);
    expect(countOf(ministers)).toEqual({ ministers: 2, withFamily: 1, familyLines: 1 });
  });
  it("counts who lists each kind, and filters by kind and department", () => {
    expect(kindCounts(ministers).find((k) => k.key === "family").count).toBe(1);
    expect(departmentsOf(ministers)).toEqual(["HM Treasury", "Home Office"]);
    expect(searchMinisters(ministers, "", "all", "Home Office").map((m) => m.id)).toEqual([1]);
    expect(searchMinisters(ministers, "", "financial").map((m) => m.id)).toEqual([2]);
  });
  it("gives every kind a colour and a filter", () => {
    for (const [key] of SECTIONS) {
      expect(KIND_COLOURS[key], key).toBeTruthy();
      expect(FILTERS.some(([f]) => f === key), key).toBe(true);
    }
  });
  it("has every minister in the saved file matched to a member, once", () => {
    const ids = data.ministers.map((m) => m.id);
    expect(ids.every(Boolean)).toBe(true);
    expect(new Set(ids).size).toBe(ids.length);
    expect(data.edition).toMatch(/^[A-Z][a-z]+ \d{4}$/);
  });
});

describe("who sits where", () => {
  const who = (name, house, party) => ({ name, house, party, colour: "d50000", roles: [], interests: {} });
  const list = [who("A", 2, "Labour"), who("B", 1, "Labour (Co-op)"), who("C", 1, "Labour"), who("D", 1, "Labour"), who("E", null, null)];

  it("sets out the Commons before the Lords, the largest party first, and leaves nobody out", () => {
    const groups = wallGroups(list);
    expect(groups.map((g) => [g.title, g.count, g.parties.map((p) => `${p.label} ${p.members.length}`)])).toEqual([
      ["House of Commons", 3, ["Labour 2", "Labour and Co-operative 1"]],
      ["House of Lords", 1, ["Labour 1"]],
      ["House not matched", 1, ["Party not recorded 1"]],
    ]);
  });

  it("says party and House in words, and gives a Co-operative member a second colour", () => {
    expect(standingOf(list[1])).toBe("Labour and Co-operative, House of Commons");
    expect(ringOf(list[1])["--ring2"]).not.toBe(ringOf(list[1])["--ring"]);
    expect(ringOf(list[2])["--ring2"]).toBe(ringOf(list[2])["--ring"]);
  });
});
