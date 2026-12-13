import { describe, it, expect } from "vitest";
import { markRows, stillCurrent, currentFirst, shardFor, REMOVED } from "./registerDetails";
import { shardFor as writtenShard } from "../../../pipeline/interests/registerDetails.js";

const index = { published: [10, 11, 12, 30], ended: { 11: "2026-08-11", 12: "2027-03-01" } };
const lines = { 10: ["Relationship: Spouse"] };
const row = (id, category = "Miscellaneous") => ({ parliament_interest_id: id, category });

describe("markRows", () => {
  it("adds the details and the day an entry ended", () => {
    const [a, b, c] = markRows([row(10), row(11), row(12)], index, lines, "2026-12-12");
    expect(a.detail).toEqual(["Relationship: Spouse"]);
    expect(b.ended).toBe("2026-08-11");
    expect(c.ended).toBeUndefined();
  });
  it("marks a standing entry that has left the register, but not money received or an entry newer than the file", () => {
    const [gone, money, newer] = markRows([row(9, "Employment and earnings"), row(8, "Employment and earnings - Ad hoc payments"), row(31)], index, {}, "2026-12-12");
    expect(gone.ended).toBe(REMOVED);
    expect(money.ended).toBeUndefined();
    expect(newer.ended).toBeUndefined();
  });
  it("finds the entry's number from its source link when the row has none", () => {
    const [only] = markRows([{ category: "Miscellaneous", source_url: "https://interests-api.parliament.uk/api/v1/Interests/11#donor-2" }], index, {}, "2026-12-12");
    expect(only.ended).toBe("2026-08-11");
  });
  it("keeps current entries first and drops ended ones from what is current", () => {
    const rows = markRows([row(11), row(10)], index, {}, "2026-12-12");
    expect(currentFirst(rows).map((r) => r.parliament_interest_id)).toEqual([10, 11]);
    expect(stillCurrent(rows).map((r) => r.parliament_interest_id)).toEqual([10]);
  });
  it("looks in the same file the collector wrote each member's lines to", () => {
    for (const id of [1, 16, 172, 4074, 5466]) expect(shardFor(id)).toBe(writtenShard(id));
  });
});
