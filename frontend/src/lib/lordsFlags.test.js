import { describe, it, expect } from "vitest";
import { flaggedBills, sameDivisions } from "./lordsFlags";
import { memberAreas, peerInputs } from "./interestFlags";

const votes = { list: [
  { id: 30, date: "2026-12-08", title: "Railways Bill", note: "Amendment 101", content: 130, notContent: 209 },
  { id: 20, date: "2026-12-01", title: "Health Bill", note: "Amendment 5", content: 100, notContent: 120 },
  { id: 10, date: "2026-11-20", title: "Health Bill [HL]", note: null, content: 90, notContent: 80 },
] };
const peerVotes = { ids: [30, 20, 10], v: { 7: "n.c", 8: ".c." } };
const bills = [
  { short_title: "Railways Bill", sponsoring_department: "Department for Transport" },
  { short_title: "Health Bill", sponsoring_department: "Department of Health and Social Care" },
];
const areas = memberAreas(peerInputs({
  shares: [["Galenic Laboratories Ltd", "pharmaceutical company", "b", "", "2025-04-05"], ["Old Oil plc", "oil and gas", "b", "2020-01-01", "2019-01-01"]],
  employment: [["Director, Acme Hospitals Ltd (private hospital group)", "", "2025-04-05"]],
}));

describe("peerInputs", () => {
  it("leaves out holdings and roles the register marks as ended", () => {
    expect(areas.get("Environment & Energy")).toBeUndefined();
    expect(areas.get("Health").map((r) => r.kind).sort()).toEqual(["shares", "work"]);
  });
  it("copes with a peer who has no entry", () => {
    expect(peerInputs(null)).toEqual({ holdings: [], interests: [] });
  });
});

describe("flaggedBills", () => {
  it("flags only the votes this peer cast on a bill in an area they declare, each with which side they took", () => {
    const out = flaggedBills({ peerId: 7, areas, peerVotes, votes, bills });
    expect(out).toHaveLength(1);
    expect(out[0].bill).toBe("Health Bill");
    expect(out[0].votes.map((v) => [v.id, v.side])).toEqual([[10, "c"]]);
  });
  it("skips divisions the peer did not vote in, and bills outside the area", () => {
    expect(flaggedBills({ peerId: 8, areas, peerVotes, votes, bills }).flatMap((b) => b.votes.map((v) => v.id))).toEqual([20]);
  });
  it("never flags a bill with no government department (often a free vote)", () => {
    const priv = bills.map((b) => ({ ...b, sponsoring_department: null }));
    expect(flaggedBills({ peerId: 8, areas, peerVotes, votes, bills: priv })).toEqual([]);
  });
  it("flags nothing when the two files are from different runs", () => {
    const stale = { ids: [31, 20, 10], v: peerVotes.v };
    expect(sameDivisions(stale, votes)).toBe(false);
    expect(flaggedBills({ peerId: 8, areas, peerVotes: stale, votes, bills })).toEqual([]);
  });
  it("flags nothing for a peer with no declared interests or no votes", () => {
    expect(flaggedBills({ peerId: 7, areas: new Map(), peerVotes, votes, bills })).toEqual([]);
    expect(flaggedBills({ peerId: 999, areas, peerVotes, votes, bills })).toEqual([]);
  });
});
