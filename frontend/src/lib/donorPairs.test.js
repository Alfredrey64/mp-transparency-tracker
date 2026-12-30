import { describe, it, expect } from "vitest";
import { donorPairs } from "./donorPairs";

const entry = (donor, mpName, amount, date) => ({ donor, mpName, partyColor: "#000", amount, date });

describe("donorPairs", () => {
  it("adds up one giver's entries to one MP, however the name was spelt", () => {
    const pairs = donorPairs([entry("August Ltd", "A", 100, "2025-01-02"), entry("August Ltd.", "A", 50, "2025-03-04"), entry("August Ltd", "B", 120, null)]);
    expect(pairs.map((p) => [p.mpName, p.total, p.count, p.last])).toEqual([["A", 150, 2, "2025-03-04"], ["B", 120, 1, null]]);
  });
});
