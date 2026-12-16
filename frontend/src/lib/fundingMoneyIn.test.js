import { describe, it, expect } from "vitest";
import { computeMoneyIn } from "./fundingMoneyIn";

const months = (from, n, v) => Array.from({ length: n }, (_, i) => { const m = (from + i) % 12; const y = 2025 + Math.floor((from + i) / 12); return [`${y}-${String(m + 1).padStart(2, "0")}`, v]; });

describe("computeMoneyIn", () => {
  it("adds the last twelve months and works out the rest and the gap", () => {
    const series = {
      "receipts-m": { points: months(0, 20, 100) },
      "paye-m": { points: months(0, 20, 30) },
      "sa-m": { points: months(0, 20, 5) },
      "nics-m": { points: months(0, 20, 20) },
      "spending-m": { points: months(0, 20, 110) },
    };
    const r = computeMoneyIn(series);
    expect(r.end).toBe("2026-08");
    expect(r.total).toBe(1200);
    expect(r.income).toBe(420);
    expect(r.nics).toBe(240);
    expect(r.rest).toBe(540);
    expect(r.spending).toBe(1320);
    expect(r.gap).toBe(120);
  });
  it("gives nothing when a series is too short", () => {
    expect(computeMoneyIn({ "receipts-m": { points: months(0, 5, 1) } })).toBeNull();
  });
});
