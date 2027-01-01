import { describe, expect, it } from "vitest";
import { memberFor, partyOn, resultFor } from "./careerElections";

const history = { parties: { Labour: "d50000" }, bySeat: { "testford north": [{ y: 2017, t: 61, m: 300, p: 30, c: [["Labour", 60, 600], ["Conservative", 30, 300]] }] } };
const current = { testford: { result: { date: "2024-07-04", majority: 100, majorityPct: 10, turnoutPct: 55, candidates: [{ name: "A Person", party: "Labour", colour: "d50000", votes: 500, share: 0.5 }] } } };

describe("resultFor", () => {
  it("reads an older general election by the seat's name and year", () => {
    const r = resultFor({ seat: "Testford, North", day: "2017-06-08", won: true, party: "Labour (Co-op)" }, { history });
    expect(r.rows.map((x) => [x.party, x.votes])).toEqual([["Labour", 600], ["Conservative", 300]]);
    expect(r.majority).toBe(300);
  });

  it("reads the latest vote in a seat of today", () => {
    expect(resultFor({ seat: "Testford", day: "2024-07-04", won: true, party: "Labour" }, { current }).rows[0]).toMatchObject({ name: "A Person", share: 50, colour: "#d50000" });
  });

  it("shows nothing for a win where another party came first, or for a day it does not hold", () => {
    expect(resultFor({ seat: "Testford North", day: "2017-06-08", won: true, party: "Conservative" }, { history })).toBeNull();
    expect(resultFor({ seat: "Testford North", day: "2018-03-01", won: true, party: "Labour" }, { history })).toBeNull();
    expect(resultFor({ seat: "Nowhere", day: "2017-06-08", won: false }, { history })).toBeNull();
  });

  it("reads a by-election from the saved list, with each share worked out from the votes", () => {
    const byElections = { "2011-03-03|barnsley central": { rows: [["Dan Jarvis", "Labour", "d50000", 14724], ["Jane Collins", "UK Independence Party", "722889", 2953]], total: 24219, majority: 11771, turnout: 37 } };
    const found = resultFor({ seat: "Barnsley Central", day: "2011-03-03", won: true, party: "Labour" }, { byElections });
    expect(found.rows[0]).toMatchObject({ name: "Dan Jarvis", colour: "#d50000", votes: 14724 });
    expect(found.rows[0].share).toBeCloseTo(60.8, 1);
    expect(found.majority).toBe(11771);
    expect(resultFor({ seat: "Barnsley Central", day: "2011-03-03", won: true, party: "Conservative" }, { byElections })).toBeNull();
  });
  it("knows which party they were in on a day", () => {
    const spells = [["Conservative", "2017-06-08", "2024-05-01"], ["Reform UK", "2024-05-02", null]];
    expect(partyOn(spells, "2019-12-12")).toBe("Conservative");
    expect(partyOn(spells, "2025-01-01")).toBe("Reform UK");
  });
});

describe("memberFor", () => {
  const members = [
    { id: 1, name: "Mr Sam Jones", party: "Labour", colour: "d50000", seat: "testford" },
    { id: 2, name: "Sam Jones", party: "Conservative", colour: "0063ba", seat: "elsewhere" },
    { id: 3, name: "Alex Smith", party: "Labour", colour: "d50000", seat: "northby" },
  ];

  it("takes the one who held the seat, or else the one of the same party", () => {
    expect(memberFor({ name: "Sam Jones", party: "Independent", seat: "Testford" }, members)).toBe(1);
    expect(memberFor({ name: "Sam Jones", party: "Conservative", seat: "Southby" }, members)).toBe(2);
  });

  it("leaves a namesake of another party without a photograph", () => {
    expect(memberFor({ name: "Alex Smith", party: "Green Party", seat: "Southby" }, members)).toBeNull();
    expect(memberFor({ name: "Nobody Known", party: "Labour", seat: "Testford" }, members)).toBeNull();
  });
});
