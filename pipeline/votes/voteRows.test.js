import { describe, expect, it } from "vitest";
import { MOST_BOTH_WAYS, readDivision, recordProblem, voteRows } from "./voteRows.js";

const mp = (MemberId, Party = "Labour") => ({ MemberId, Party, Name: `MP ${MemberId}` });
const division = (over = {}) => {
  const d = { DivisionId: 9001, Title: "A vote", Date: "2026-12-01T18:00:00", Ayes: [mp(1), mp(2), mp(3)], AyeTellers: [mp(4)], Noes: [mp(5, "Conservative"), mp(6, "Conservative")], NoTellers: [], NoVoteRecorded: [], ...over };
  return { AyeCount: d.Ayes.length, NoCount: d.Noes.length, ...d };
};
const known = (...ids) => new Map(ids.map((id) => [id, { id: `p${id}` }]));

describe("voteRows", () => {
  it("saves one row per MP, tellers included, with the side they took", () => {
    const { rows, abstained, problem } = voteRows(division(), known(1, 4, 5));
    expect(problem).toBeNull();
    expect(abstained).toEqual([]);
    expect(rows.map((r) => [r.politician_id, r.voted_aye, r.voted_with_party_majority])).toEqual([["p1", true, true], ["p4", true, true], ["p5", false, true]]);
  });

  it("saves nothing for an MP in both lobbies, and names them so their saved row can go", () => {
    const d = division({ Noes: [mp(1), mp(5, "Conservative"), mp(6, "Conservative")] });
    const { rows, abstained } = voteRows(d, known(1, 2, 5));
    expect(rows.map((r) => r.politician_id)).toEqual(["p2", "p5"]);
    expect(abstained).toEqual([{ politicianId: "p1", memberId: 1, name: "MP 1" }]);
  });

  it("counts a teller on one side and a vote on the other as both ways", () => {
    const { bothWays } = readDivision(division({ NoTellers: [mp(4)] }));
    expect([...bothWays.keys()]).toEqual([4]);
  });

  it("does not mistake an MP listed twice on one side for an abstention", () => {
    const { votes, bothWays } = readDivision(division({ AyeTellers: [mp(1)] }));
    expect(bothWays.size).toBe(0);
    expect(votes.get(1).aye).toBe(true);
  });

  it("holds back a record with far too many MPs in both lobbies, so nothing is taken out", () => {
    const many = Array.from({ length: MOST_BOTH_WAYS + 1 }, (_, i) => mp(100 + i));
    const result = voteRows(division({ Ayes: many, Noes: many }), known(100, 101));
    expect(result.problem).toMatch(/both lobbies/);
    expect(result.rows).toEqual([]);
    expect(result.abstained).toEqual([]);
  });

  it("holds back a record whose names fall far short of its totals, or that has none", () => {
    expect(recordProblem(division({ AyeCount: 300 }))).toMatch(/total is 300/);
    expect(recordProblem(division({ Ayes: [], AyeTellers: [], Noes: [] }))).toMatch(/names no MPs/);
  });

  it("allows the small differences real records have", () => {
    expect(recordProblem(division({ AyeCount: 9 }))).toBeNull();
  });
});
