import { describe, it, expect } from "vitest";
import { quarterX, peopleText, pctText, trendLines, yearOnYear, ratesNow, mainRates, mainRise, money } from "./payWorkView";

const rows = [
  { label: "April 2027", from: "2027-04", bands: [{ band: "21 and over", rate: 13.21 }] },
  { label: "April 2026", from: "2026-04", bands: [{ band: "21 and over", rate: 12.71 }] },
  { label: "April 2025 to March 2026", from: "2025-04", bands: [{ band: "21 and over", rate: 12.21 }] },
  { label: "April 2019 to March 2020", from: "2019-04", bands: [{ band: "25 and over", rate: 8.21 }] },
];

describe("payWorkView", () => {
  it("places quarters on a year axis", () => {
    expect(quarterX("Jan-Mar 2020")).toBeCloseTo(2020.125);
    expect(quarterX("Oct-Dec 2019")).toBeCloseTo(2019.875);
    expect(quarterX("2020")).toBeNull();
  });

  it("rounds people the way a survey deserves", () => {
    expect(peopleText(1_252_071)).toBe("1.25 million");
    expect(peopleText(1_200_000)).toBe("1.2 million");
    expect(peopleText(520_450)).toBe("520,000");
    expect(peopleText(NaN)).toBe("");
    expect(pctText(3.614)).toBe("3.6%");
  });

  it("draws two lines with a gap at the change of method", () => {
    const trend = [{ period: "Jul-Sep 2019", people: 900000, pct: 2.8 }, { period: "Oct-Dec 2019", people: 910000, pct: 2.9 }, { period: "Jan-Mar 2020", people: 1000000, pct: 3.1 }];
    const lines = trendLines(trend, "#000");
    expect(lines).toHaveLength(2);
    expect(lines[0].points).toHaveLength(2);
    expect(lines[1].points[0].label).toContain("Jan-Mar 2020");
    expect(trendLines([trend[2]], "#000")).toHaveLength(1);
  });

  it("compares with the same quarter a year before", () => {
    const trend = [{ period: "Jul-Sep 2025", people: 1_204_275, pct: 3.52 }, { period: "Oct-Dec 2025", people: 1_225_437, pct: 3.58 }, { period: "Jul-Sep 2026", people: 1_252_071, pct: 3.61 }];
    const y = yearOnYear(trend);
    expect(y.period).toBe("Jul-Sep 2025");
    expect(y.people).toBe(47_796);
    expect(y.pctPoints).toBe(0.09);
    expect(yearOnYear([trend[2]])).toBeNull();
  });

  it("finds the rates in force and the next announced", () => {
    const { current, next } = ratesNow(rows, new Date("2026-12-10"));
    expect(current.label).toBe("April 2026");
    expect(next.label).toBe("April 2027");
    expect(ratesNow(rows, new Date("2027-05-01")).next).toBeNull();
    expect(ratesNow(rows, new Date("2018-01-01")).current).toBeNull();
  });

  it("lists the top rate oldest first and works out the rise", () => {
    expect(mainRates(rows).map((r) => r.rate)).toEqual([8.21, 12.21, 12.71, 13.21]);
    const rise = mainRise(rows, new Date("2026-12-10"));
    expect(rise.rate).toBe(12.71);
    expect(rise.share).toBeCloseTo(0.548, 2);
    expect(money(8)).toBe("£8.00");
  });
});
