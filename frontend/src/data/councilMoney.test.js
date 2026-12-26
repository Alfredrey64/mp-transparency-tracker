import { describe, expect, it } from "vitest";
import { COUNCIL_DETAILS, COUNCIL_IN, COUNCIL_OUT, SERVICES, TOTAL } from "./councilMoney";

const sum = (list) => list.reduce((n, x) => n + x.amountBn, 0);

describe("where council money comes from and goes", () => {
  it("adds up to the budget on both sides, within rounding", () => {
    expect(Math.abs(sum(COUNCIL_IN) - TOTAL)).toBeLessThan(0.35);
    expect(Math.abs(sum(COUNCIL_OUT) - TOTAL)).toBeLessThan(0.35);
    expect(Math.abs(sum(COUNCIL_OUT.filter((o) => o.key !== "rest")) - SERVICES)).toBeLessThan(0.35);
  });
  it("has something to say, and a source, for every ribbon", () => {
    for (const item of [...COUNCIL_IN, ...COUNCIL_OUT]) {
      const d = COUNCIL_DETAILS[item.key];
      expect(d?.what, item.key).toBeTruthy();
      expect(d.how.length, item.key).toBeGreaterThan(0);
      expect(d.sources.length, item.key).toBeGreaterThan(0);
    }
  });
});
