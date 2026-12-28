import { describe, it, expect } from "vitest";
import { existsSync } from "node:fs";
import { PROFILES } from "./outletProfiles";
import { OWNERS, OWNER_KINDS, STAKES } from "./outletOwners";
import { PHOTOS } from "./outletPeople";
import { GROUPS, MARK_FILE } from "../components/news/words";
import { SOURCES } from "../lib/newsFeeds";
import { STANCE } from "../lib/newsStance";
import { driftOf, ownerGone } from "../../scripts/outlet-drift.mjs";

describe("outlet profiles", () => {
  it("has a label and a profile for every outlet read, and nothing for outlets that are not", () => {
    const keys = SOURCES.map((s) => s.key).sort();
    expect(Object.keys(PROFILES).sort()).toEqual(keys);
    expect(Object.keys(STANCE).sort()).toEqual(keys);
  });
  it("gives each one its history, owner, who it answers to and where that came from", () => {
    for (const p of Object.values(PROFILES)) {
      expect(p.history && p.owner && p.answers).toBeTruthy();
      expect(Array.isArray(p.record)).toBe(true);
      expect(p.sources.length).toBeGreaterThan(0);
    }
  });
  it("notices when a named editor is no longer on the source page", () => {
    const [boss] = PROFILES.guardian.people;
    expect(driftOf(boss, "| chief_editor = [[Katharine Viner]]\n")).toBe(false);
    expect(driftOf(boss, "| chief_editor = [[Someone Else]]\n\nKatharine Viner left.")).toBe(true);
  });
  it("names who runs each one, or says the post is empty", () => {
    for (const [key, p] of Object.entries(PROFILES)) {
      expect(p.people?.length || p.vacant, key).toBeTruthy();
      for (const person of p.people ?? []) expect(person.role && person.name && (person.page || person.url) && person.find, `${key} ${person.name}`).toBeTruthy();
    }
  });
  it("explains every owner in words, with a logo that is saved, and credits every photo", () => {
    for (const [id, o] of Object.entries(OWNERS)) {
      expect(o.about?.length, id).toBeGreaterThan(30);
      if (o.logo) expect(existsSync(`public/outlets/owners/${o.logo}.png`), id).toBe(true);
    }
    for (const [name, p] of Object.entries(PHOTOS)) {
      expect(existsSync(`public/outlets/people/${p.file}.jpg`), name).toBe(true);
      expect(p.by && p.licence && p.page.startsWith("https://commons.wikimedia.org/"), name).toBeTruthy();
    }
  });
  it("puts every outlet in one group of logos, with its mark saved", () => {
    expect(GROUPS.flatMap((g) => g.keys).sort()).toEqual(SOURCES.map((s) => s.key).sort());
    for (const { key } of SOURCES) expect(existsSync(`public/outlets/${MARK_FILE[key] ?? key}.png`), key).toBe(true);
  });
  it("gives every outlet an owner that the picture knows, and no share over the whole", () => {
    expect(Object.keys(STAKES).sort()).toEqual(SOURCES.map((s) => s.key).sort());
    const used = new Set();
    for (const stakes of Object.values(STAKES)) {
      expect(stakes.reduce((sum, [, share]) => sum + (share ?? 0), 0)).toBeLessThanOrEqual(100);
      for (const [owner] of stakes) { expect(OWNER_KINDS[OWNERS[owner].kind]).toBeTruthy(); used.add(owner); }
    }
    expect([...used].sort()).toEqual(Object.keys(OWNERS).sort());
  });
  it("notices when an owner is no longer named as the owner", () => {
    expect(ownerGone(OWNERS.reach, "| owners = [[Reach plc]]\n")).toBe(false);
    expect(ownerGone(OWNERS.reach, "| owners = Someone Else\n\nReach plc sold it.".replace("Reach plc sold it.", "x".repeat(400) + " Reach plc sold it."))).toBe(true);
  });
});
