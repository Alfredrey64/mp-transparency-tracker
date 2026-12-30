import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { TANK_PROFILES, TANK_LOGOS } from "./thinkTankProfiles";
import { RATINGS, gradeOf } from "./thinkTankRatings";
import { TANK_BRIEFS } from "./thinkTankBriefs";

const file = (path) => existsSync(new URL(`../../public/${path}`, import.meta.url));

describe("think tank profiles", () => {
  it("belongs to a think tank in the ratings table, and says what it does, who runs it and where that was read", () => {
    for (const [name, p] of Object.entries(TANK_PROFILES)) {
      expect(gradeOf(name), name).toBeTruthy();
      expect(p.does && p.known && p.founded && p.people.length && p.sources.length, name).toBeTruthy();
      for (const s of p.sources) expect(s.url).toMatch(/^https:\/\//);
      for (const person of p.people) if (person.photo) {
        expect(file(`people/${person.photo}.webp`), person.photo).toBe(true);
        expect(person.credit, person.name).toBeTruthy();
      }
    }
  });
  it("has a picture for every logo it names, under a name in the table", () => {
    for (const [name, slug] of Object.entries(TANK_LOGOS)) {
      expect(gradeOf(name), name).toBeTruthy();
      expect(file(`tanks/${slug}.webp`), slug).toBe(true);
    }
  });
  it("opens for every think tank in the ratings table, each shorter entry saying what it does and where that was read", () => {
    for (const name of Object.values(RATINGS).flat()) expect(Boolean(TANK_PROFILES[name]) !== Boolean(TANK_BRIEFS[name]), name).toBe(true);
    for (const [name, b] of Object.entries(TANK_BRIEFS)) {
      expect(gradeOf(name), name).toBeTruthy();
      expect(b.does && b.source.label, name).toBeTruthy();
      expect(b.source.url).toMatch(/^https:\/\//);
      // A photo is only shown with its credit, and only from the two places the site's security rules allow.
      for (const person of b.people ?? []) if (person.photo) {
        expect(person.credit, person.name).toBeTruthy();
        expect(person.photo).toMatch(/^https:\/\/(thumb\.wikimedia\.org|members-api\.parliament\.uk)\//);
      }
    }
  });
});
