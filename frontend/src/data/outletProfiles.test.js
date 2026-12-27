import { describe, it, expect } from "vitest";
import { PROFILES } from "./outletProfiles";
import { SOURCES } from "../lib/newsFeeds";
import { STANCE } from "../lib/newsStance";
import { driftOf } from "../../scripts/outlet-drift.mjs";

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
    const { boss } = PROFILES.guardian;
    expect(driftOf(boss, "| chief_editor = [[Katharine Viner]]\n")).toBe(false);
    expect(driftOf(boss, "| chief_editor = [[Someone Else]]\n\nKatharine Viner left.")).toBe(true);
  });
});
