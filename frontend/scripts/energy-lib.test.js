import { describe, it, expect } from "vitest";
import { upToPrices } from "./energy-lib.mjs";

const bills = { release: "r", years: [2024, 2025, 2026], electricity: [1, 2, 3], gas: [4, 5, 6] };

describe("household bills and the price index", () => {
  it("holds back a year that has no price index yet", () => {
    expect(upToPrices(bills, { 2024: 133.9, 2025: 138.4 })).toEqual({ release: "r", years: [2024, 2025], electricity: [1, 2], gas: [4, 5] });
  });
  it("keeps everything once the index is out", () => {
    expect(upToPrices(bills, { 2024: 1, 2025: 2, 2026: 3 })).toBe(bills);
  });
});
