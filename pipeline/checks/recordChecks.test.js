import { describe, expect, it } from "vitest";
import { billRow, currentSession, howItStopped, nextSittingDate } from "../bills/billRows.js";
import { billProblems, voteProblems } from "./recordChecks.js";

const official = (over = {}) => ({
  billId: 7, shortTitle: "A Bill", longTitle: "A Bill to do a thing.", currentHouse: "Commons", isAct: false, isDefeated: false, billWithdrawn: null, includedSessionIds: [40], lastUpdate: "2026-12-01T10:00:00.1234567",
  currentStage: { description: "2nd reading", stageSittings: [{ date: "2026-07-09T00:00:00" }, { date: "2027-01-29T00:00:00" }] }, ...over,
});
const when = { session: 40, today: "2026-12-08" };
const now = new Date("2026-12-08T13:00:00Z");

describe("billRow", () => {
  it("keeps the stage and the next day still to come", () => {
    const row = billRow(official(), when);
    expect([row.current_stage, row.next_sitting_date]).toEqual(["2nd reading", "2027-01-29"]);
    expect(nextSittingDate({ stageSittings: [{ date: "2026-12-08T00:00:00" }] }, "2026-12-08")).toBe("2026-12-08");
  });

  it("marks a withdrawn bill, with nothing scheduled", () => {
    const row = billRow(official({ billWithdrawn: "2026-12-02T00:00:00" }), when);
    expect([row.current_stage, row.next_sitting_date]).toEqual(["Withdrawn", null]);
  });

  it("marks a bill left behind by an ended session, but never an Act or a defeated one", () => {
    expect(howItStopped(official({ includedSessionIds: [39] }), 40)).toBe("Fell");
    expect(howItStopped(official({ includedSessionIds: [39], isAct: true }), 40)).toBeNull();
    expect(howItStopped(official({ includedSessionIds: [39], isDefeated: true }), 40)).toBeNull();
    expect(howItStopped(official({ includedSessionIds: [39, 40] }), 40)).toBeNull();
    expect(currentSession([official({ includedSessionIds: [39] }), official()])).toBe(40);
    expect(currentSession([])).toBeNull();
  });
});

describe("billProblems", () => {
  const saved = billRow(official(), when);
  const check = (s, o) => billProblems(s, o, { session: 40, now });

  it("is quiet when the saved bill matches", () => expect(check(saved, official())).toEqual([]));
  it("says when a bill shown as going through has been withdrawn", () => {
    expect(check(saved, official({ billWithdrawn: "2026-12-02T00:00:00" })).join(" ")).toMatch(/current_stage is "2nd reading" here but "Withdrawn"/);
  });
  it("says when the official description has changed", () => expect(check(saved, official({ longTitle: "A Bill to do two things." }))).toEqual(["Bill 7 (A Bill): its official description has changed"]));
  it("says when Parliament no longer has a listed bill, unless it is already marked", () => {
    expect(check(saved, null)).toHaveLength(1);
    expect(check({ ...saved, current_stage: "Removed" }, null)).toEqual([]);
  });
  it("waits a day for a record changed in the last few hours", () => expect(check(saved, official({ lastUpdate: "2026-12-08T12:00:00", isAct: true }))).toEqual([]));
});

describe("voteProblems", () => {
  const mp = (MemberId, Party = "Labour") => ({ MemberId, Party, Name: `MP ${MemberId}` });
  const division = { DivisionId: 9001, Title: "A vote", Date: "2026-12-01T18:00:00", Ayes: [mp(1), mp(2)], Noes: [mp(3, "Conservative")], AyeCount: 2, NoCount: 1 };
  const known = new Map([1, 2, 3, 9].map((id) => [id, { id: `p${id}` }])); // MP 9 did not vote
  const row = (id, voted_aye) => ({ politician_id: `p${id}`, voted_aye, voted_with_party_majority: id === 3 ? null : true, aye_count: 2, no_count: 1, title: "A vote", date: "2026-12-01" });
  const good = [row(1, true), row(2, true), row(3, false)];

  it("is quiet when every saved vote matches", () => expect(voteProblems(division, good, known)).toEqual([]));
  it("says when a side is wrong, a vote is missing, or one should not be there", () => {
    const out = voteProblems(division, [row(1, false), row(3, false), { ...row(1, true), politician_id: "p9" }], known).join(" | ");
    expect(out).toMatch(/1 MP vote\(s\).*not saved/);
    expect(out).toMatch(/side is wrong on 1/);
    expect(out).toMatch(/1 saved vote\(s\) are not in Parliament's record/);
  });
  it("ignores a row left behind for someone who is no longer an MP", () => expect(voteProblems(division, [...good, { ...row(1, true), politician_id: "gone" }], known)).toEqual([]));
  it("catches a saved vote for an MP who voted both ways", () => {
    const both = { ...division, Noes: [mp(1), mp(3, "Conservative")], NoCount: 2 };
    expect(voteProblems(both, good.map((r) => ({ ...r, no_count: 2 })), known).join(" ")).toMatch(/not in Parliament's record/);
  });
});
