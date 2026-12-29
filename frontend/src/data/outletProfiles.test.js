import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { PROFILES } from "./outletProfiles";
import { OWNERS, OWNER_KINDS, STAKES } from "./outletOwners";
import { PHOTOS } from "./outletPeople";
import { GROUPS, MARK_FILE } from "../components/news/words";
import { SOURCES } from "../lib/newsFeeds";
import { STANCE } from "../lib/newsStance";
import { driftOf, ownerGone, filledAgain, leaderGone, photoProblem } from "../../scripts/outlet-drift.mjs";
import { BIOS, OWNER_STORIES } from "./newsBios";
import { PAID, WRITERS } from "./outletWriters";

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
  it("has a square logo for every outlet, large enough to stay sharp", () => {
    for (const { key } of SOURCES) {
      const png = readFileSync(`public/outlets/${MARK_FILE[key] ?? key}.png`);
      const [width, height] = [png.readUInt32BE(16), png.readUInt32BE(20)];
      expect(width, key).toBe(height);
      expect(width, key).toBeGreaterThanOrEqual(96);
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
  it("has a career, with its sources, for everyone named as running an outlet or an owner", () => {
    const named = new Set([...Object.values(PROFILES).flatMap((p) => (p.people ?? []).map((x) => x.name)), ...Object.values(OWNERS).flatMap((o) => (o.who ?? []).map((x) => x.name)), ...Object.values(OWNERS).filter((o) => o.kind === "person" && o.source && !o.mark).map((o) => o.name)]);
    for (const name of named) {
      expect(BIOS[name]?.about.length, name).toBeGreaterThan(0);
      expect(BIOS[name].sources.every((s) => s.url.startsWith("https://")), name).toBe(true);
    }
  });
  it("knows each political writer's outlet, job and career, and only says how outlets it reads are paid", () => {
    for (const [key, writers] of Object.entries(WRITERS)) {
      expect(PROFILES[key], key).toBeTruthy();
      for (const w of writers) {
        expect(w.role && w.page && w.find, `${key} ${w.name}`).toBeTruthy();
        expect(BIOS[w.name]?.about.length, w.name).toBeGreaterThan(0);
      }
    }
    for (const [key, line] of Object.entries(PAID)) expect(PROFILES[key] && line.length > 10, key).toBeTruthy();
  });
  it("tells each owner's story, with its dates in order and its sources", () => {
    for (const id of Object.keys(OWNERS)) {
      if (["charity", "nonprofit", "lffboard"].includes(id)) continue;
      const story = OWNER_STORIES[id];
      expect(story?.about.length, id).toBeGreaterThan(40);
      expect(story.sources.length, id).toBeGreaterThan(0);
      const years = story.dates.map(([year]) => Number(year));
      expect(years, id).toEqual([...years].sort((a, b) => a - b));
    }
  });
  it("notices a filled post and a leader who has gone", () => {
    expect(filledAgain(PROFILES.metro, "| editor = Deborah Arthurs\n")).toBe(false);
    expect(filledAgain(PROFILES.metro, "| editor = [[Someone New]]\n")).toBe(true);
    expect(filledAgain(PROFILES.metro, "| editor = Vacant\n")).toBe(false);
    expect(leaderGone({ name: "Brian L. Roberts" }, "| key_people = [[Brian L. Roberts]]")).toBe(false);
    expect(leaderGone({ name: "Piers North" }, "| key_people = Someone Else")).toBe(true);
  });
  it("notices a photo that has gone, changed licence or no longer names the person", () => {
    const photo = { licence: "CC BY 2.0", page: "https://commons.wikimedia.org/wiki/File:Studio_portrait.jpg" };
    const info = (licence, said) => ({ LicenseShortName: { value: licence }, ImageDescription: { value: said } });
    expect(photoProblem("Ann Example", photo, info("CC BY 2.0", "Ann Example at work"))).toBeNull();
    expect(photoProblem("Ann Example", photo, null)).toMatch(/gone/);
    expect(photoProblem("Ann Example", photo, info("CC BY-NC 2.0", "Ann Example"))).toMatch(/licence/);
    expect(photoProblem("Ann Example", photo, info("CC BY 2.0", "Someone else"))).toMatch(/no longer mentions/);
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
