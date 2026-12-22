import { describe, it, expect } from "vitest";
import { stillPeers } from "./peersNow";

describe("hiding peers who have left", () => {
  const now = { generatedAt: "2026-12-22", ids: [1, 2] };
  it("keeps current members and anyone newer than the count", () => {
    const rows = [{ id: 1 }, { id: 3, membership_start_date: "2020-01-01" }, { id: 4, membership_start_date: "2027-01-05" }, { id: 5 }];
    expect(stillPeers(rows, now).map((r) => r.id)).toEqual([1, 4]);
  });
});
