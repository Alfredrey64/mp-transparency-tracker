import { describe, expect, it } from "vitest";
import data from "../../data/watchingExamples.json";
import { MOMENTS } from "../../data/watchingMoments";
import { longDate, NO_RECORD, realSay, recordFor, VOTE_MOMENTS } from "./realWords";

describe("real examples on the Watching Parliament page", () => {
  it("has a real example, or says why not, for every moment", () => {
    for (const m of MOMENTS) expect(Boolean(recordFor(m.key, data)) || Boolean(NO_RECORD[m.key]), m.key).toBe(true);
  });

  it("gives each figure its own lines in order, and leaves out what the record does not have", () => {
    const moment = { beats: [{ say: [["mp", "a"]] }, { say: [["minister", "b"]] }, { say: [["mp", "c"]] }] };
    const record = { lines: [{ as: "mp", short: "one" }, { as: "minister", short: "two" }] };
    expect(realSay(moment, 0, record)).toEqual([["mp", "one"]]);
    expect(realSay(moment, 1, record)).toEqual([["minister", "two"]]);
    expect(realSay(moment, 2, record)).toEqual([]);
  });

  it("links every example to Parliament's own record, and dates it", () => {
    for (const [key, r] of Object.entries(data.examples)) {
      expect(r.url, key).toMatch(/^https:\/\/hansard\.parliament\.uk\//);
      expect(r.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      for (const l of r.lines) expect(l.words.length).toBeLessThanOrEqual(182);
    }
    for (const key of VOTE_MOMENTS) expect(recordFor(key, data).url).toMatch(/^https:\/\/votes\.parliament\.uk\//);
    expect(longDate("2026-12-17")).toBe("Thursday 17 December 2026");
  });
});
