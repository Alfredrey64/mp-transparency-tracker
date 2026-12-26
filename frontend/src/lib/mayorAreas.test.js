import { describe, expect, it } from "vitest";
import map from "../data/mayorMap.json";
import reps from "../data/representatives.json";
import { boundsOf, mayorAreas, partyOf, shortAuthority, viewFor, closeInlets, edgeOf } from "./mayorAreas";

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

describe("the outline of an area", () => {
  it("is the rim of its councils, the border between them dropped", () => {
    const edge = edgeOf(["M0 0L1 0L1 1L0 1Z", "M1 0L2 0L2 1L1 1Z"]);
    expect(edge.match(/M/g)).toHaveLength(1);
    expect(edge).not.toContain("1 0L1 1");
    expect(edge).not.toContain("1 1L1 0");
  });

  it("closes a river mouth a hair's width across, and leaves a neck of land alone", () => {
    const inlet = "M0 0L20 0L20 9L5 9.5L20 10L20 20L0 20Z";
    expect(closeInlets(inlet)).toBe("M0 0L20 0L20 9L20 10L20 20L0 20Z");
    const neck = "M0 0L20 0L20 9L35 9.5L20 10L20 20L0 20Z";
    expect(closeInlets(neck)).toBe(neck);
  });
});
