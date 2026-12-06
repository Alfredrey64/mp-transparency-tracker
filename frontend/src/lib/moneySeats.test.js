import { describe, it, expect } from "vitest";
import { layoutSeats, assignSeats, partyGroups } from "./moneySeats";

const byParty = [
  { party: "Conservative", colour: "0063ba", mps: 118, withOutside: 40 },
  { party: "Labour", colour: "d50000", mps: 404, withOutside: 35 },
  { party: "Liberal Democrat", colour: "fc7d0b", mps: 71, withOutside: 19 },
  { party: "Scottish National Party", colour: "fff685", mps: 8, withOutside: 1 },
];

describe("the seats in the money picture", () => {
  it("draws exactly as many seats as there are MPs, left to right", () => {
    const seats = layoutSeats(650);
    expect(seats).toHaveLength(650);
    expect(seats[0].a).toBeGreaterThan(seats.at(-1).a);
    expect(new Set(seats.map((s) => `${s.x.toFixed(1)},${s.y.toFixed(1)}`)).size).toBe(650);
  });
  it("puts the parties in order left to right and adds the seats no party row covers", () => {
    const groups = partyGroups(byParty, 650, 106);
    expect(groups.map((g) => g.label)).toEqual(["Labour", "SNP", "Lib Dem", "Others", "Conservative"]);
    expect(groups.reduce((a, g) => a + g.seats, 0)).toBe(650);
    expect(groups.reduce((a, g) => a + g.lit, 0)).toBe(106);
  });
  it("lights exactly the number of seats each party declared, spread through its dots", () => {
    const groups = partyGroups(byParty, 650, 106);
    const out = assignSeats(layoutSeats(650), groups);
    expect(out).toHaveLength(650);
    groups.forEach((g, i) => {
      const mine = out.filter((s) => s.g === i);
      expect(mine).toHaveLength(g.seats);
      expect(mine.filter((s) => s.lit)).toHaveLength(g.lit);
    });
  });
});
