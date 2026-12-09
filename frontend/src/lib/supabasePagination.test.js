import { describe, it, expect } from "vitest";
import { fetchAllRows } from "./supabasePagination";

// A pretend table of `total` rows, answering .range(from, to) the way Supabase does (at most 1000 rows, a short or empty page at the end).
function table(total, { failAt } = {}) {
  const calls = [];
  let running = 0, peak = 0;
  const factory = () => ({
    range: async (from, to) => {
      calls.push(from);
      running += 1; peak = Math.max(peak, running);
      await new Promise((r) => setTimeout(r, 2));
      running -= 1;
      if (failAt === from) return { data: null, error: new Error("boom") };
      const rows = [];
      for (let i = from; i <= Math.min(to, total - 1); i++) rows.push(i);
      return { data: rows, error: null };
    },
  });
  return { factory, calls, peak: () => peak };
}

describe("fetchAllRows", () => {
  it("returns a small table in one request", async () => {
    const t = table(12);
    expect(await fetchAllRows(t.factory)).toHaveLength(12);
    expect(t.calls).toEqual([0]);
  });

  it("returns every row, in order, with none repeated or missing", async () => {
    for (const total of [999, 1000, 1001, 2000, 6999, 7000, 7001, 13000, 52123]) {
      const t = table(total);
      const rows = await fetchAllRows(t.factory);
      expect(rows.length, `total ${total}`).toBe(total);
      expect(rows.every((v, i) => v === i), `order at ${total}`).toBe(true);
    }
  });

  it("asks for several pages at once, but never more than six", async () => {
    const t = table(30000);
    await fetchAllRows(t.factory);
    expect(t.peak()).toBeGreaterThan(1);
    expect(t.peak()).toBeLessThanOrEqual(6);
  });

  it("passes on an error from any page", async () => {
    await expect(fetchAllRows(table(9000, { failAt: 4000 }).factory)).rejects.toThrow("boom");
    await expect(fetchAllRows(table(9000, { failAt: 0 }).factory)).rejects.toThrow("boom");
  });
});
