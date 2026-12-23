import { describe, expect, it } from "vitest";
import { explain, votedClause, withMeanings, withVoteMeanings } from "./meaning";
import { headingKey } from "../../../pipeline/shared/officialText";
import plainReports from "../data/plainReports.json";
import plainInstruments from "../data/plainInstruments.json";
import plainVotes from "../data/plainVotes.json";

const does = "Take the whole of Clause 6, “Appeals from magistrates' courts”, out of the bill.";

describe("plain explanations", () => {
  it("prefers the written account, then the daily rewrite, then the authors' words, then the title", () => {
    const fallback = { text: "from the title", source: "title" };
    const official = { t: "their words" };
    expect(explain({ meaning: "written", official }, { text: "ai", source: "ai" }).source).toBe("written");
    expect(explain({ official }, { text: "ai", source: "ai" }).source).toBe("ai");
    expect(explain({ official }, fallback)).toEqual({ text: "their words", source: "document" });
    expect(explain({}, fallback)).toBe(fallback);
  });
  it("joins the words to the record they belong to and no other", () => {
    const [a, b] = withMeanings({ recent: [{ id: "a" }, { id: "b" }] }, "recent", { a: "A" }, { a: { t: null }, b: { t: "B" } }).recent;
    expect([a.meaning, a.official, b.meaning, b.official.t]).toEqual(["A", null, null, "B"]);
  });
  it("finds the clause a vote was about and attaches its note", () => {
    expect(votedClause({ does })).toBe("Appeals from magistrates' courts");
    const out = withVoteMeanings({ votes: { 1: { does, bill: 4083 }, 2: { does: "Add a new clause.", plain: "rewritten" } } }, { 1: "written" }, { [`4083:${headingKey("Appeals from magistrates' courts")}`]: { t: "note" } });
    expect(out.votes[1].clause.t).toBe("note");
    expect(out.meanings).toEqual({ 1: "written", 2: "rewritten" });
  });
  it("keeps every written account short enough to read at a glance", () => {
    for (const t of [...Object.values(plainReports), ...Object.values(plainInstruments), ...Object.values(plainVotes)]) {
      expect(t.length, t).toBeGreaterThan(20);
      expect(t.length, t).toBeLessThan(420);
    }
  });
});
