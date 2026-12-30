import { describe, it, expect } from "vitest";
import map from "../data/regionMap.json";
import places from "../data/constituencyPlaces.json";
import seats from "../data/constituencies.json";
import { seatPlace } from "./seatPlace";

describe("seatPlace", () => {
  it("places every constituency the site knows", () => {
    const missing = Object.values(seats.constituencies).filter((c) => !seatPlace(map, places, c.name));
    expect(missing.map((c) => c.name)).toEqual([]);
  });
  it("puts well-known seats in the right part of the country", () => {
    const where = (name) => seatPlace(map, places, name).region.key;
    expect(where("Hove and Portslade")).toBe("se");
    expect(where("Holborn and St Pancras")).toBe("london");
    expect(where("Aberdeen North")).toBe("scotland");
    expect(where("Ynys Môn")).toBe("wales");
    expect(where("Belfast East")).toBe("ni");
    expect(where("Leeds Central and Headingley")).toBe("yh");
  });
  it("keeps the pin inside the view", () => {
    const { point: [x, y], view: [vx, vy, w, h] } = seatPlace(map, places, "Orkney and Shetland");
    expect(x).toBeGreaterThan(vx);
    expect(x).toBeLessThan(vx + w);
    expect(y).toBeGreaterThan(vy);
    expect(y).toBeLessThan(vy + h);
  });
});
