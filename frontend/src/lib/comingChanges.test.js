import { describe, it, expect } from "vitest";
import { wageChanges, splitChanges, byMonth, inWords, pollingChange } from "./comingChanges";
import { CHANGES, TOPICS } from "../data/comingChanges";
import payWork from "../data/payWork.json";

describe("what changes and when", () => {
  it("has a topic, a line, someone it touches and a source on every entry", () => {
    for (const c of CHANGES) {
      expect(TOPICS[c.topic], c.id).toBeTruthy();
      expect(c.date, c.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(c.line.length && c.who.length, c.id).toBeTruthy();
      expect(c.source[1], c.id).toMatch(/^https:\/\/www\.(gov\.uk|ofgem\.gov\.uk)\//);
    }
    expect(new Set(CHANGES.map((c) => c.id)).size).toBe(CHANGES.length);
  });

  it("adds each April's minimum wage from the official table", () => {
    const wages = wageChanges(payWork);
    expect(wages.length).toBeGreaterThan(0);
    expect(wages[0].to).toMatch(/^£\d+\.\d\d$/);
    expect(wages[0].date).toMatch(/^\d{4}-04-01$/);
  });

  it("moves a change to 'already changed' once its date arrives, and drops it later", () => {
    const all = [{ date: "2027-01-01", topic: "work", title: "a" }, { date: "2027-04-06", topic: "tax", title: "b" }];
    expect(splitChanges(all, new Date("2026-12-31T09:00:00Z")).coming).toHaveLength(2);
    const after = splitChanges(all, new Date("2027-01-01T09:00:00Z"));
    expect([after.coming.length, after.done.length]).toEqual([1, 1]);
    expect(splitChanges(all, new Date("2027-12-01T09:00:00Z")).done).toHaveLength(0);
  });

  it("groups by month and says how far off a date is", () => {
    expect(byMonth([{ date: "2027-01-01" }, { date: "2027-01-31" }, { date: "2027-04-06" }]).map((m) => m.items.length)).toEqual([2, 1]);
    expect([inWords(6), inWords(36), inWords(101)]).toEqual(["in 6 days", "in 5 weeks", "in 3 months"]);
  });

  it("describes polling day from the election sums", () => {
    expect(pollingChange({ date: "2027-05-06", councils: 200, nations: [{ parliament: { body: "Northern Ireland Assembly" } }] })[0].line).toContain("200 councils vote, and so does the Northern Ireland Assembly");
    expect(pollingChange(null)).toEqual([]);
  });
});
