import { describe, expect, it } from "vitest";
import { flowLayout, inUnit } from "./flowLayout";
import { BORROWING_BN, CATEGORIES, MONEY_IN, RECEIPTS_BN, TOTAL_BN } from "../data/publicSpending";

const sum = (list) => list.reduce((n, s) => n + s.amountBn, 0);

describe("money in and money out", () => {
  it("balances: what comes in, borrowing included, is what goes out", () => {
    expect(sum(MONEY_IN)).toBe(TOTAL_BN);
    expect(sum(CATEGORIES)).toBe(TOTAL_BN);
    expect(RECEIPTS_BN + BORROWING_BN).toBe(TOTAL_BN);
    expect(MONEY_IN.every((s) => s.amountBn > 0)).toBe(true);
  });

  for (const [name, size] of [["a wide screen", { solid: 520, slot: 38, gap: 6 }], ["a phone", { solid: 380, slot: 46, gap: 4 }]]) {
    it(`leaves every label its own room on ${name}`, () => {
      const out = flowLayout(MONEY_IN.map((s) => s.amountBn), CATEGORIES.map((s) => s.amountBn), size);
      for (const side of [out.left, out.right]) {
        for (let i = 1; i < side.length; i += 1) {
          const above = side[i - 1].y + side[i - 1].h / 2, below = side[i].y + side[i].h / 2;
          expect(below - above).toBeGreaterThanOrEqual(size.slot);
        }
        expect(side[0].y + side[0].h / 2 - size.slot / 2).toBeGreaterThanOrEqual(-0.01);
        const last = side[side.length - 1];
        expect(last.y + last.h / 2 + size.slot / 2).toBeLessThanOrEqual(out.height + 0.01);
      }
    });
  }
});

describe("one amount, three ways", () => {
  const scale = { total: 1449, household: 50000 };
  it("says it in billions, pence and pounds a household", () => {
    expect(["bn", "pence", "household"].map((u) => inUnit(u, 580, scale))).toEqual(["£580bn", "40p", "£20,000"]);
    expect(inUnit("pence", 24, scale)).toBe("1.7p");
    expect(inUnit("household", 24, scale)).toBe("£800");
  });
});
