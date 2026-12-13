import { describe, expect, it } from "vitest";
import { buildRegionMap } from "./regionMap.js";

// Twelve made-up square areas side by side, in the order the ONS service happens to send them (countries alphabetically, not north to south).
const square = (x) => ({ type: "Polygon", coordinates: [[[x, 52], [x + 0.5, 52], [x + 0.5, 52.5], [x, 52.5], [x, 52]]] });
const region = (n) => ({ properties: { RGN25CD: `E1200000${n}` }, geometry: square(-n) });
const country = (code, x) => ({ properties: { CTRY25CD: code }, geometry: square(x) });
const regions = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(region);
const countries = [country("E92000001", 0), country("N92000002", 1), country("S92000003", 2), country("W92000004", 3)];
const build = (change = {}) => buildRegionMap({ regions, countries, year: 2025, ...change });

describe("the region map", () => {
  it("draws all twelve in the site's order, leaving out England as a whole", () => {
    const map = build();
    expect(map.regions.map((r) => r.key)).toEqual(["ne", "nw", "yh", "em", "wm", "east", "london", "se", "sw", "wales", "scotland", "ni"]);
    expect(map.regions.map((r) => r.code)).toEqual([..."CDEFGHIJKLMN"].map((l) => `TL${l}`));
    for (const r of map.regions) {
      expect(r.d).toMatch(/^M[\d. L]+Z$/);
      expect(r.cx).toBeGreaterThan(0);
      expect(r.cx).toBeLessThan(map.width);
      expect(r.cy).toBeLessThan(map.height);
    }
  });

  it("credits the boundaries it was given", () => {
    expect(build({ year: 2027 }).attribution).toContain("December 2027");
    expect(build({ year: 2027 }).attribution).toContain("database right 2027");
  });

  it("refuses rather than draw a map with something wrong", () => {
    expect(() => build({ regions: regions.slice(1) })).toThrow("Missing North East");
    expect(() => build({ regions: [...regions, region(1)] })).toThrow("came twice");
    expect(() => build({ regions: [...regions.slice(1), { properties: { RGN25CD: "E12000099" }, geometry: square(9) }] })).toThrow("Unexpected area E12000099");
    expect(() => build({ regions: [{ ...region(1), geometry: null }, ...regions.slice(1)] })).toThrow("North East has no outline");
  });
});
