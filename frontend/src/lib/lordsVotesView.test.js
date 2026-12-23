import { describe, it, expect } from "vitest";
import { peerRows, partyUnity, mostDivided, governmentDefeats, filterPeers, hexOf, perMonth, regulars, monthlyOutcomes, typicalTurnout, sidesOf, featuredVotes, verdictOf, voteExplained } from "./lordsVotesView";

const data = {
  divisions: 10,
  parties: [
    { name: "Labour", colour: "d50000", peers: 5, votes: 40, whipped: 40, against: 2 },
    { name: "Crossbench", colour: "C0C0C0", peers: 9, votes: 30, whipped: 0, against: 0 },
  ],
  peers: { 1: ["Lord A", "Labour", "d50000", "Life peer", 9, 9, 2], 2: ["Baroness B", "Crossbench", "C0C0C0", "Life peer", 4, 0, 0] },
  list: [
    { id: 1, date: "2026-01-01", rebels: 2, govWin: false }, { id: 2, date: "2026-01-02", rebels: 0, govWin: true }, { id: 3, date: "2026-01-03", rebels: 2, govWin: null },
  ],
};

describe("Lords votes view", () => {
  it("adds the # to colours and copes with none", () => { expect(hexOf("d50000")).toBe("#d50000"); expect(hexOf("")).toMatch(/^#/); });
  it("turns the compact peer rows into objects with a share of votes", () => {
    const rows = peerRows(data);
    expect(rows[0]).toMatchObject({ id: "1", name: "Lord A", voted: 9, against: 2, share: 0.9 });
  });
  it("works out unity for whipped parties only", () => {
    const u = partyUnity(data);
    expect(u).toHaveLength(1);
    expect(u[0].unity).toBeCloseTo(0.95);
  });
  it("lists the most divided and the defeats", () => {
    expect(mostDivided(data).map((d) => d.id)).toEqual([3, 1]);
    expect(governmentDefeats(data).map((d) => d.id)).toEqual([1]);
  });
  it("searches, filters and sorts peers", () => {
    const rows = peerRows(data);
    expect(filterPeers(rows, { query: "baro" }).map((p) => p.id)).toEqual(["2"]);
    expect(filterPeers(rows, { party: "Labour" }).map((p) => p.id)).toEqual(["1"]);
    expect(filterPeers(rows, { sort: "fewest" })[0].id).toBe("2");
    expect(filterPeers(rows, { sort: "against" })[0].id).toBe("1");
  });
  it("counts votes in each of the last twelve months", () => {
    const d = { generatedAt: "2026-10-26", list: [{ date: "2026-10-20" }, { date: "2026-10-02" }, { date: "2026-09-15" }, { date: "2025-11-03" }, { date: "2024-01-01" }] };
    const m = perMonth(d);
    expect(m).toHaveLength(12);
    expect(m[11]).toMatchObject({ key: "2026-10", n: 2 });
    expect(m[10].n).toBe(1);
    expect(m[0]).toMatchObject({ key: "2025-11", n: 1 });
  });
  it("counts the peers who vote regularly", () => {
    expect(regulars(peerRows(data), 10)).toBe(2); // 9 of 10 and 4 of 10
    expect(regulars(peerRows(data), 10, 0.5)).toBe(1);
    expect(regulars(peerRows(data), 10, 0.45)).toBe(1);
  });
});

import { normTitle, findBill, outcomeOf } from "./lordsVotesView";
describe("matching a Lords vote to its bill", () => {
  const bills = [{ short_title: "Border Security, Asylum and Immigration Bill" }, { short_title: "Health Bill [HL]" }, { short_title: "Tobacco and Vapes Bill" }];
  it("ignores marks that differ between lists", () => {
    expect(normTitle("Health Bill [HL]")).toBe("health bill");
    expect(findBill("Border Security, Asylum and Immigration Bill", bills)).toBe(bills[0]);
    expect(findBill("Health Bill", bills)).toBe(bills[1]);
    expect(findBill("Tobacco and Vapes Bill: Report", bills)).toBe(bills[2]);
    expect(findBill("Something Else Bill", bills)).toBeNull();
    expect(findBill("", bills)).toBeNull();
  });
  it("says whether a motion was agreed", () => {
    expect(outcomeOf({ content: 10, notContent: 4 })).toBe("Agreed");
    expect(outcomeOf({ content: 4, notContent: 10 })).toBe("Rejected");
  });

  it("splits each month into won, lost and no government side", () => {
    const m = monthlyOutcomes(data).find((x) => x.key === "2026-01");
    expect(m).toMatchObject({ won: 1, lost: 1, other: 1, n: 3 });
  });
  it("takes the middle turnout of a vote", () => {
    expect(typicalTurnout({ list: [{ content: 10, notContent: 0 }, { content: 20, notContent: 10 }, { content: 5, notContent: 5 }] })).toBe(10);
    expect(typicalTurnout({ list: [] })).toBe(0);
  });
  it("lays a vote out as two sides, with the rest as other peers", () => {
    const [yes, no] = sidesOf({ content: 100, notContent: 60, splits: [["Labour", 0, 50], ["Conservative", 80, 0]] }, { Labour: "#d50000" });
    expect(yes.map((s) => [s.party, s.n])).toEqual([["Conservative", 80], ["Other peers", 20]]);
    expect(no.map((s) => [s.party, s.n])).toEqual([["Labour", 50], ["Other peers", 10]]);
    expect(no[0].colour).toBe("#d50000");
  });
});

describe("the votes drawn at the top", () => {
  const vote = (id, content, notContent, govWin, rebels = 0) => ({ id, date: "2026-12-01", title: `V${id}`, content, notContent, govWin, rebels, splits: [] });
  const data = { list: [vote(1, 196, 115, true, 3), vote(2, 100, 300, false), vote(3, 150, 149, true, 15)] };
  it("picks each kind once", () => {
    expect(featuredVotes(data).map((p) => [p.key, p.d.id])).toEqual([["latest", 1], ["defeat", 2], ["close", 3]]);
  });
  it("says how it came out", () => {
    expect(verdictOf(data.list[1])).toEqual({ tone: "lost", text: "The government lost by 200 votes." });
    expect(verdictOf(data.list[2]).text).toBe("The government won by 1 vote.");
    expect(verdictOf(vote(4, 10, 20, null)).text).toBe("Rejected by 10 votes.");
  });
});

describe("voteExplained", () => {
  it("uses the amendment itself where it was found", () => {
    const record = { does: "Take the whole of Clause 6, “Appeals”, out of the bill.", wording: "Leave out Clause 6" };
    expect(voteExplained({ note: "Lord A moved amendment 28" }, record)).toMatchObject({ kind: "Takes something out", does: record.does, why: null });
    expect(voteExplained({}, { does: "Add a new clause to the bill, headed “X”.", why: "Because." })).toMatchObject({ kind: "Adds something new", why: "Because." });
  });
  it("explains the back and forth between the Houses from the motion's own words", () => {
    const said = voteExplained({ note: "Lord N moved Motion A1, to insert do insist on its Amendment 2. The House divided:" });
    expect(said.kind).toBe("Back and forth with the Commons");
    expect(said.does).toContain("stick to a change the Commons had rejected");
    expect(said.wording).not.toContain("divided");
    expect(voteExplained({ note: "Baroness B moved Motion H1, do propose Amendment 41B in lieu" }).does).toContain("a different change");
  });
  it("claims nothing it cannot tell", () => {
    expect(voteExplained({ note: "That the draft Regulations be approved" })).toMatchObject({ kind: "A decision of the Lords", does: null });
  });
});
