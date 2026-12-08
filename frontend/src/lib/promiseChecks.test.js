import { describe, it, expect } from "vitest";
import { promiseChecks } from "./promiseChecks";

const vote = (division_id, voted_aye) => ({ division_id, voted_aye, date: "2026-12-01" });

describe("an MP's votes against their party's promises", () => {
  const find = (checks, start) => checks.find((c) => c.promise.startsWith(start));
  it("reads a vote against a blocking motion as keeping the promise", () => {
    const checks = promiseChecks("labour", [vote(2517, true), vote(2516, false)]);
    expect(find(checks, "Issue no new licences")).toMatchObject({ verdict: "kept" });
  });
  it("says when they voted the other way, or both ways", () => {
    expect(find(promiseChecks("labour", [vote(2517, false)]), "Issue no new").verdict).toBe("against");
    expect(find(promiseChecks("labour", [vote(2517, true), vote(2516, true)]), "Issue no new").verdict).toBe("mixed");
  });
  it("does not guess where there is no vote", () => {
    expect(promiseChecks("labour", []).every((c) => c.verdict === "none" && !c.votes.length)).toBe(true);
    expect(promiseChecks("plaid-cymru", [vote(2517, true)])).toEqual([]);
  });
});
