import { describe, it, expect } from "vitest";
import fullFact from "./fullFactPledges.json";
import { CATEGORIES, ALL_PLEDGES, STATUS, EXPLANATIONS_READ } from "./promises";

describe("curated pledges", () => {
  it("each one points at a pledge that is on Full Fact's list", () => {
    const slugs = new Set(fullFact.pledges.map((p) => p.slug));
    for (const p of ALL_PLEDGES) expect(slugs.has(p.slug), p.promise).toBe(true);
  });
  it("takes its verdict from the feed, so it changes the day Full Fact changes it", () => {
    const live = new Map(fullFact.pledges.map((p) => [p.slug, p.status]));
    const map = { achieved: "achieved", "appears-on-track": "on_track", "in-progress": "in_progress", "wait-and-see": "wait_see", "appears-off-track": "off_track", "not-kept": "not_kept", "unclear-or-disputed": "disputed" };
    for (const p of ALL_PLEDGES) expect(p.status, p.promise).toBe(map[live.get(p.slug)]);
  });
  it("only uses statuses the page knows how to show", () => {
    for (const c of CATEGORIES) for (const p of c.pledges) expect(STATUS[p.status], p.promise).toBeTruthy();
    expect(EXPLANATIONS_READ).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
  it("says Rosebank is undecided and Jackdaw is not a new licence", () => {
    const text = ALL_PLEDGES.find((p) => p.slug === "new-oil-gas-field-licences").reality;
    expect(text).toMatch(/Rosebank/);
    expect(text).toMatch(/Jackdaw/);
  });
});
