import { describe, it, expect } from "vitest";
import { GOVERNMENTS } from "./politicalHistoryData";
import { spellsOf, yearsByFamily, govId } from "./governmentSpells";

const govs = [...GOVERNMENTS].sort((a, b) => a.year - b.year);

describe("the short view of every government", () => {
  it("joins governments in a row under one party", () => {
    const s = spellsOf([{ year: 2000, pm: "A", party: "Labour" }, { year: 2003, pm: "B", party: "Labour" }, { year: 2005, pm: "C", party: "Conservative" }], 2011);
    expect(s.map((x) => [x.party, x.from, x.to, x.years, x.governments.length])).toEqual([["Labour", 2000, 2005, 5, 2], ["Conservative", 2005, null, 6, 1]]);
  });

  it("keeps every government, in order, and adds up to every year since the first", () => {
    const s = spellsOf(govs, 2027);
    expect(s.flatMap((x) => x.governments)).toEqual(govs);
    expect(yearsByFamily(s).reduce((sum, f) => sum + f.years, 0)).toBe(2027 - govs[0].year);
  });

  it("gives each government its own anchor", () => {
    expect(new Set(govs.map(govId)).size).toBe(govs.length);
  });
});
