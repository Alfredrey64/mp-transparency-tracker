import { describe, it, expect } from "vitest";
import { partyLine } from "./partyLine.js";
import { recentDivisionIds } from "./divisionPages.js";

const votes = (party, aye, no) => [...Array(aye).fill([party, true]), ...Array(no).fill([party, false])];

describe("partyLine", () => {
  it("marks the few who went the other way when a party plainly agreed", () => {
    const line = partyLine(1, votes("Conservative", 9, 1));
    expect(line("Conservative", true)).toBe(true);
    expect(line("Conservative", false)).toBe(false);
  });
  it("gives no side to a party that mostly stayed away", () => {
    expect(partyLine(1, votes("Labour", 11, 0), Array(391).fill("Labour"))("Labour", true)).toBeNull();
    expect(partyLine(1, votes("Labour", 280, 3), Array(100).fill("Labour"))("Labour", false)).toBe(false);
  });
  it("gives no side to a split party, a lone MP, a free vote or an independent", () => {
    expect(partyLine(1, votes("Labour", 6, 4))("Labour", false)).toBeNull();
    expect(partyLine(1, votes("Green Party", 1, 0))("Green Party", true)).toBeNull();
    expect(partyLine(1, votes("Independent", 5, 0))("Independent", true)).toBeNull();
    expect(partyLine(2428, votes("Labour", 20, 1))("Labour", false)).toBeNull();
    expect(partyLine(2505, votes("Labour", 20, 1))("Labour", false)).toBeNull();
    expect(partyLine(2505, votes("Conservative", 20, 1))("Conservative", false)).toBe(false);
  });
});

describe("recentDivisionIds", () => {
  const all = Array.from({ length: 200 }, (_, i) => 2500 - i);
  const page = async (skip) => all.slice(skip, skip + 25);
  it("goes back to the oldest saved division and no further", async () => {
    const ids = await recentDivisionIds(page, 2440);
    expect(ids[0]).toBe(2500);
    expect(ids.at(-1)).toBe(2440);
    expect(ids).toHaveLength(61);
  });
  it("takes a few pages when nothing is saved", async () => {
    expect(await recentDivisionIds(page, null)).toHaveLength(100);
  });
});
