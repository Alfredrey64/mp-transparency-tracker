import { describe, expect, it } from "vitest";
import data from "./councilSeats.json";
import map from "./mayorMap.json";
import seats from "./constituencies.json";

const keyOf = (name) => name.toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, " ").trim();

describe("councilSeats.json", () => {
  it("gives every council on the map of mayors at least one seat", () => {
    for (const [code, name] of map.districts) expect(data.councils[code]?.length, name).toBeGreaterThan(0);
  });

  it("names only seats the constituency data holds, so each has its MP", () => {
    for (const name of new Set(Object.values(data.councils).flat())) expect(seats.constituencies[keyOf(name)], name).toBeTruthy();
  });
});
