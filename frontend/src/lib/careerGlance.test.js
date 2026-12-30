import { describe, it, expect } from "vitest";
import { glanceDials } from "./careerGlance";

const NOW = Date.parse("2026-11-02");
const base = { firstElected: null, lordsFrom: null, yearsInCommons: 0, yearsInLords: 0, electionsWon: 0, electionsLost: 0, governmentPosts: 0, governmentYears: 0, shadowPosts: 0, shadowYears: 0, committees: 0, committeesNow: 0, partyChanges: 0 };
const by = (dials) => Object.fromEntries(dials.map((d) => [d.key, d]));

describe("glanceDials", () => {
  it("shows the Lords and Commons dials for a peer who was an MP, with the share of the career", () => {
    const dials = glanceDials({ ...base, firstElected: "1983-06-09", lordsFrom: "1996-10-01", yearsInCommons: 13, yearsInLords: 30, governmentPosts: 5, governmentYears: 7 }, NOW);
    expect(dials.map((d) => d.key).slice(0, 3)).toEqual(["lords", "commons", "elections"]);
    expect(by(dials).lords).toMatchObject({ value: "30", unit: "years", note: "since 1996" });
    expect(by(dials).lords.fill).toBeGreaterThan(0.5);
    expect(by(dials).commons.label).toBe("as an MP");
  });
  it("fills the elections ring with the share won", () => {
    const d = by(glanceDials({ ...base, firstElected: "2017-06-08", yearsInCommons: 9, electionsWon: 3, electionsLost: 2 }, NOW));
    expect(d.elections).toMatchObject({ value: "3", note: "of 5 fought", fill: 0.6 });
  });
  it("keeps a post never held, marked empty with an empty ring", () => {
    const d = by(glanceDials({ ...base, firstElected: "2015-05-07", yearsInCommons: 11 }, NOW));
    expect(d.gov).toMatchObject({ empty: true, fill: 0, note: "never held one" });
    expect(d.shadow.empty).toBe(true);
  });
  it("uses singular words for a count of one and never lets a ring pass full", () => {
    const d = by(glanceDials({ ...base, firstElected: "2024-07-04", yearsInCommons: 5, governmentPosts: 1, governmentYears: 5 }, NOW));
    expect(d.gov.label).toBe("government post");
    expect(d.gov.fill).toBeLessThanOrEqual(1);
  });
  it("shows committees sitting now as a share of all they have sat on", () => {
    const d = by(glanceDials({ ...base, firstElected: "2015-05-07", yearsInCommons: 11, committees: 4, committeesNow: 1 }, NOW));
    expect(d.committees).toMatchObject({ value: "4", note: "1 sitting now", fill: 0.25 });
  });
  it("counts whole years completed, as the banner does", () => {
    expect(by(glanceDials({ ...base, firstElected: "2017-06-08", yearsInCommons: 9.4 }, NOW)).commons.value).toBe("9");
  });
  it("names the party, and after a change fills the ring with the time in the current one", () => {
    const s = { ...base, firstElected: "2016-11-02", yearsInCommons: 10 };
    expect(by(glanceDials(s, NOW, { name: "Labour" })).party).toMatchObject({ note: "always Labour", fill: 1 });
    const changed = by(glanceDials({ ...s, partyChanges: 1 }, NOW, { name: "Reform UK", years: 5 })).party;
    expect(changed.note).toBe("now Reform UK");
    expect(changed.fill).toBeCloseTo(0.5, 1);
  });
});
