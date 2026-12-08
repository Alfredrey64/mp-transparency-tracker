import { describe, it, expect, vi } from "vitest";
import { billIdsToCover, tableBillIds } from "./billList.js";

describe("billIdsToCover", () => {
  it("keeps a bill that is on the page but no longer among the recently updated ones", async () => {
    expect(await billIdsToCover([3, 2], { 1: [], 2: [] }, async () => [1, 2, 3, 4])).toEqual([3, 2, 1, 4]);
  });

  it("drops nothing when the database cannot be read, and says so", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(await billIdsToCover([3], { 1: [] }, async () => { throw new Error("down"); })).toEqual([3, 1]);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("down"));
    warn.mockRestore();
  });
});

describe("tableBillIds", () => {
  const client = (rows, error = null) => ({ from: () => ({ select: () => ({ order: () => ({ range: async (a, b) => ({ data: error ? null : rows.slice(a, b + 1), error }) }) }) }) });

  it("reads past the first thousand rows", async () => {
    const rows = Array.from({ length: 1500 }, (_, i) => ({ bill_id: i + 1 }));
    expect(await tableBillIds(client(rows))).toHaveLength(1500);
  });

  it("fails rather than returning part of the list", async () => {
    await expect(tableBillIds(client([], { message: "denied" }))).rejects.toThrow("denied");
  });
});
