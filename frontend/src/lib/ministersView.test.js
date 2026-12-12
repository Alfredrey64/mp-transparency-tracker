import { describe, it, expect } from "vitest";
import data from "../data/ministersInterests.json";
import { ministerFor, sectionsOf, searchMinisters, countOf } from "./ministersView";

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
  it("has every minister in the saved file matched to a member, once", () => {
    const ids = data.ministers.map((m) => m.id);
    expect(ids.every(Boolean)).toBe(true);
    expect(new Set(ids).size).toBe(ids.length);
    expect(data.edition).toMatch(/^[A-Z][a-z]+ \d{4}$/);
  });
});
