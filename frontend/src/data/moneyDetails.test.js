import { describe, expect, it } from "vitest";
import SERIES from "./taxSeries.json";
import { BORROWING_BN, CATEGORIES, MONEY_IN } from "./publicSpending";
import { DETAILS } from "./moneyDetails";
import { rateNow, sayBn, sayRate } from "../lib/moneyRates";

const ALL = [...MONEY_IN, ...CATEGORIES];
// Lists that split the whole figure, as against lists taken from the Spending Review, which counts differently.
const WHOLE = { incomeNi: 0, otherIn: 0, borrowing: 0, welfare: 0, otherAme: 0, capital: 0 };

describe("what each ribbon of the money diagram opens", () => {
  it("has an entry for every ribbon, and none left over", () => {
    expect(Object.keys(DETAILS).sort()).toEqual(ALL.map((s) => s.key).sort());
  });

  it("splits each whole figure into parts that add up to the figure in the picture", () => {
    for (const [key, i] of Object.entries(WHOLE)) {
      const sum = DETAILS[key].lists[i].parts.reduce((n, p) => n + p[1], 0);
      const shown = key === "borrowing" ? BORROWING_BN : ALL.find((s) => s.key === key).amountBn;
      expect(Math.abs(sum - shown), `${key}: ${sum} against ${shown}`).toBeLessThanOrEqual(2);
    }
  });

  it("names only tax rates the site holds", () => {
    for (const [key, d] of Object.entries(DETAILS)) {
      for (const [, series] of d.rates) {
        if (series === "bands.higherRate") continue;
        expect(SERIES[series], `${key}: ${series}`).toBeTruthy();
      }
    }
  });

  it("gives every entry something to read and somewhere it came from", () => {
    for (const [key, d] of Object.entries(DETAILS)) {
      expect(d.what.length, key).toBeGreaterThan(20);
      expect(d.how.length, key).toBeGreaterThan(0);
      expect(d.sources.length, key).toBeGreaterThan(0);
      for (const [, url] of d.sources) expect(url).toMatch(/^https:\/\/(obr\.uk|www\.gov\.uk)\//);
    }
  });
});

describe("the rate in force", () => {
  const series = [["2011-01-01", 20], ["2027-07-01", 25]];
  it("is the last one that has begun, with any change already set", () => {
    expect(rateNow(series, "2026-12-22")).toEqual({ value: 20, next: { date: "2027-07-01", value: 25 } });
    expect(rateNow(series, "2027-07-01")).toEqual({ value: 25, next: null });
  });
  it("is written the way people say it", () => {
    expect(sayRate(12570, "gbp")).toBe("£12,570");
    expect(sayRate(52.95, "litre")).toBe("52.95p");
    expect(sayRate(20, "pct")).toBe("20%");
    expect(sayBn(302.5)).toBe("£303bn");
    expect(sayBn(9.4)).toBe("£9.4bn");
  });
});
