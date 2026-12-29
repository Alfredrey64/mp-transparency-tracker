import { describe, it, expect } from "vitest";
import { sourceLinks } from "./outlet-drift.mjs";

describe("the source links checked each week", () => {
  it("takes in the pages behind the outlets, their owners and the people named", () => {
    const links = sourceLinks();
    expect(links.length).toBeGreaterThan(100);
    expect(new Set(links).size).toBe(links.length);
    expect(links).toContain("https://bylinetimes.com/about/");
    expect(links).toContain("https://en.wikipedia.org/wiki/Reach_plc");
  });
});
