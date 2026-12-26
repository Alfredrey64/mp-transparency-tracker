import { describe, it, expect } from "vitest";
import { indexVotes, matches, subjects, tally, topicsIn } from "./voteSearch";

const vote = (id, title, aye) => ({ id, division_id: id, title, date: "2026-07-01", voted_aye: aye, aye_count: 300, no_count: 200 });
const rows = indexVotes([
  vote(1, "Terminally Ill Adults (End of Life) Bill: Second Reading", true),
  vote(2, "Finance Bill Committee: Clause 4 stand part", false),
  vote(3, "Immigration and Asylum Bill Report Stage: New Clause 2", false),
  vote(4, "Health Bill: Third Reading", true),
], []);

describe("finding an MP's votes", () => {
  const found = (query) => rows.filter((r) => matches(r, { query })).map((r) => r.vote.id);

  it("finds a bill by the everyday word for its subject", () => {
    expect(found("assisted dying")).toEqual([1]);
    expect(found("Taxes")).toEqual([2]);
    expect(found("asylum")).toEqual([3]);
  });

  it("does not take a legal duty for a tax, a taxi for a tax or the Home Office for housing", () => {
    const odd = indexVotes([
      vote(5, "Crime Bill: New Clause 1 (duty to report)", true),
      vote(6, "Taxis and Private Hire Vehicles Bill: Third Reading", true),
      vote(7, "Home Office Powers Bill: Third Reading", true),
    ], []);
    expect(odd.filter((r) => matches(r, { query: "tax" }))).toEqual([]);
    expect(odd.filter((r) => matches(r, { query: "housing" }))).toEqual([]);
  });

  it("otherwise needs every word typed", () => {
    expect(found("health reading")).toEqual([4]);
    expect(found("health sausages")).toEqual([]);
  });

  it("groups by subject area and counts each side", () => {
    const list = subjects(rows);
    expect(list.reduce((n, s) => n + s.total, 0)).toBe(4);
    expect(list.find((s) => s.label === "Health")).toMatchObject({ total: 2, aye: 2, no: 0 });
    expect(rows.filter((r) => matches(r, { subject: "Health" })).length).toBe(2);
    expect(tally(rows)).toEqual({ total: 4, aye: 2, no: 2 });
  });

  it("only offers words that would find something", () => {
    const keys = topicsIn(rows).map((t) => t.key);
    expect(keys).toContain("tax");
    expect(keys).not.toContain("schools");
  });
});
