import { describe, it, expect } from "vitest";
import OWNER_FILES from "./newsDossiers/owners.js";
import PEOPLE_FILES from "./newsDossiers/people.js";
import OUTLET_FILES from "./newsDossiers/outlets.js";
import { OWNERS, STAKES } from "./outletOwners";
import { PROFILES } from "./outletProfiles";
import { BIOS } from "./newsBios";

const linked = (d) => d.sources.length > 0 && d.sources.every((s) => s.name && s.url.startsWith("https://"));
const rows = (list) => (list ?? []).every((row) => row.length === 2 && row.every((cell) => typeof cell === "string" && cell.trim()));

describe("longer profiles on the news page", () => {
  it("has one for every outlet, with facts, a story and where it came from", () => {
    expect(Object.keys(OUTLET_FILES).sort()).toEqual(Object.keys(PROFILES).sort());
    for (const [key, d] of Object.entries(OUTLET_FILES)) {
      expect(d.facts.length && d.story.length, key).toBeTruthy();
      expect(rows(d.facts) && rows(d.dates), key).toBe(true);
      expect(linked(d), key).toBe(true);
    }
  });
  // generic kinds of owner ("a registered charity") have nothing more to tell; Senate Media had no page to read
  const BRIEF = ["senate", "members", "lffboard", "charity", "nonprofit"];
  it("has one for every named owner of an outlet", () => {
    for (const id of new Set(Object.values(STAKES).flatMap((s) => s.map(([owner]) => owner)))) {
      expect(OWNERS[id], id).toBeTruthy();
      if (BRIEF.includes(id)) continue;
      const d = OWNER_FILES[id];
      expect(d?.facts.length && d.story.length, id).toBeTruthy();
      expect(rows(d.facts) && linked(d), id).toBe(true);
    }
  });
  it("adds to people who have a career on the page, and no one else", () => {
    for (const [name, d] of Object.entries(PEOPLE_FILES)) {
      expect(BIOS[name], name).toBeTruthy();
      expect(d.facts.length && d.path.length, name).toBeTruthy();
      expect(rows(d.facts) && rows(d.path), name).toBe(true);
      expect(d.sources === undefined || d.sources.every((s) => s.url.startsWith("https://")), name).toBe(true);
    }
  });
  it("repeats no line within a profile", () => {
    for (const d of [...Object.values(OWNER_FILES), ...Object.values(OUTLET_FILES), ...Object.values(PEOPLE_FILES)]) {
      const lines = [...(d.story ?? []), ...(d.known ?? []), ...(d.politics ?? []), ...(d.also ?? []), ...(d.record ?? [])];
      expect(new Set(lines).size).toBe(lines.length);
    }
  });
});
