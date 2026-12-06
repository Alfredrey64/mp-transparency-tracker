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
  it("hands each bright seat an MP from its own party, biggest total first, and the rest to Others", () => {
    const groups = partyGroups(byParty, 650, 106);
    const members = [
      ...Array.from({ length: 35 }, (_, i) => ({ id: i + 1, name: `L${i}`, party: i % 2 ? "Labour (Co-op)" : "Labour", total: 1000 - i })),
      ...Array.from({ length: 40 }, (_, i) => ({ id: 100 + i, name: `C${i}`, party: "Conservative", total: 5000 - i })),
      ...Array.from({ length: 19 }, (_, i) => ({ id: 200 + i, name: `D${i}`, party: "Liberal Democrat", total: 900 - i })),
      { id: 300, name: "S", party: "Scottish National Party", total: 10 },
      ...Array.from({ length: 11 }, (_, i) => ({ id: 400 + i, name: `O${i}`, party: "Independent", total: 5 })),
    ];
    const out = assignSeats(layoutSeats(650), groups, members);
    const named = out.filter((s) => s.member);
    expect(named).toHaveLength(106);
    expect(new Set(named.map((s) => s.member.id)).size).toBe(106);
    named.forEach((s) => expect(s.lit).toBe(true));
    const con = out.findIndex((s) => groups[s.g].label === "Conservative" && s.lit);
    expect(out[con].member.name).toBe("C0");
    expect(named.filter((s) => groups[s.g].label === "Others")).toHaveLength(11);
  });
});
