import { describe, it, expect } from "vitest";
import { buildKeyFigures } from "./keyFigures";
import { findKeyFigures } from "./siteSearch";

const pay = {
  minimumWage: { rows: [
    { label: "April 2027", from: "2027-04", bands: [{ band: "21 and over", rate: 13.21 }, { band: "18 to 20", rate: 11.27 }, { band: "Apprentice", rate: 8.31 }] },
    { label: "April 2026", from: "2026-04", bands: [{ band: "21 and over", rate: 12.71 }, { band: "18 to 20", rate: 10.85 }, { band: "Apprentice", rate: 8 }] },
    { label: "April 2025 to March 2026", from: "2025-04", bands: [{ band: "21 and over", rate: 12.21 }] },
  ] },
  zeroHours: { latest: { period: "Jul-Sep 2026", people: 1252071, pct: 3.61 } },
};

describe("key figures", () => {
  const index = buildKeyFigures(pay, new Date("2026-12-10"));

  it("builds a line for each wage band and for zero-hours contracts", () => {
    expect(index.map((k) => k.label)).toEqual(["National Living Wage, the adult minimum wage (21 and over)", "National Minimum Wage (18 to 20)", "National Minimum Wage (apprentice rate)", "People on zero-hours contracts"]);
    expect(index[0].sub).toBe("£12.71 an hour since April 2026, rising to £13.21 in April 2027");
    expect(index[3].sub).toBe("1.25 million people, 3.6% of everyone in work, Jul-Sep 2026");
    expect(index.every((k) => k.hash === "#/payWork")).toBe(true);
  });

  it("is found by what people type", () => {
    expect(findKeyFigures("minimum wage", index)[0].label).toBe("National Living Wage, the adult minimum wage (21 and over)");
    expect(findKeyFigures("national living wage", index)[0].label).toBe("National Living Wage, the adult minimum wage (21 and over)");
    expect(findKeyFigures("zero hours", index)[0].label).toBe("People on zero-hours contracts");
    expect(findKeyFigures("zero-hours contracts", index)).toHaveLength(1);
    expect(findKeyFigures("unemployment", index)).toEqual([]);
  });

  it("gives nothing when the file is missing", () => {
    expect(buildKeyFigures(null)).toEqual([]);
    expect(buildKeyFigures({})).toEqual([]);
  });
});
