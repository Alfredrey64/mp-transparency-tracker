import { describe, expect, it } from "vitest";
import map from "../data/mayorMap.json";
import reps from "../data/representatives.json";
import { boundsOf, mayorAreas, partyOf, shortAuthority, viewFor } from "./mayorAreas";

describe("mayors' areas", () => {
  it("shortens an authority's name to the one the ONS lookup uses", () => {
    expect(shortAuthority("North East Mayoral Strategic Authority")).toBe("North East");
    expect(shortAuthority("South Yorkshire Mayoral Combined Authority")).toBe("South Yorkshire");
    expect(shortAuthority("East Midlands Combined County Authority")).toBe("East Midlands");
    expect(shortAuthority("Greater London Authority")).toBe("Greater London");
  });
  it("finds councils for nearly every mayor in today's data", () => {
    const { areas, unmapped } = mayorAreas(reps.mayors, reps.councilAuthority, map.districts);
    expect(areas.length).toBeGreaterThanOrEqual(12);
    // a brand-new authority may be listed before the lookup has it; the page names it under the map
    expect(unmapped.length).toBeLessThanOrEqual(2);
    expect(areas.find((a) => a.area === "London")?.councils.length).toBe(33);
    expect(areas.find((a) => a.area === "Greater Manchester")?.councils.length).toBe(10);
  });
  it("frames an area without changing the picture's shape", () => {
    expect(boundsOf("M1 2L5 9L3 4Z")).toEqual([1, 2, 5, 9]);
    const [, , w, h] = viewFor([100, 100, 110, 110], 600, 1200);
    expect(h / w).toBeCloseTo(2);
    expect(w).toBe(120);
  });
  it("groups Labour and Co-operative mayors as Labour", () => {
    expect(partyOf("Labour (Co-op)")).toBe("Labour");
    expect(partyOf("Independent politician")).toBe("Independent");
  });
});
