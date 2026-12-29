import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { TANK_PROFILES, TANK_LOGOS } from "./thinkTankProfiles";
import { gradeOf } from "./thinkTankRatings";

const file = (path) => existsSync(new URL(`../../public/${path}`, import.meta.url));

describe("think tank profiles", () => {
  it("belongs to a think tank in the ratings table, and says what it does, who runs it and where that was read", () => {
    for (const [name, p] of Object.entries(TANK_PROFILES)) {
      expect(gradeOf(name), name).toBeTruthy();
      expect(p.does && p.known && p.founded && p.people.length && p.sources.length, name).toBeTruthy();
      for (const s of p.sources) expect(s.url).toMatch(/^https:\/\//);
      for (const person of p.people) if (person.photo) expect(file(`people/${person.photo}.webp`), person.photo).toBe(true);
    }
  });
  it("has a picture for every logo it names, under a name in the table", () => {
    for (const [name, slug] of Object.entries(TANK_LOGOS)) {
      expect(gradeOf(name), name).toBeTruthy();
      expect(file(`tanks/${slug}.webp`), slug).toBe(true);
    }
  });
});
