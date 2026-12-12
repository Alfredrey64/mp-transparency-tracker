import { describe, it, expect } from "vitest";
import { markRows, stillCurrent, currentFirst, REMOVED } from "./registerDetails";

const file = { published: [10, 11, 12, 30], entries: { 10: { d: ["Relationship: Spouse"] }, 11: { e: "2026-08-11" }, 12: { e: "2027-03-01" } } };
const row = (id, category = "Miscellaneous") => ({ parliament_interest_id: id, category });

describe("markRows", () => {
  it("adds the details and the day an entry ended", () => {
    const [a, b, c] = markRows([row(10), row(11), row(12)], file, "2026-12-12");
    expect(a.detail).toEqual(["Relationship: Spouse"]);
    expect(b.ended).toBe("2026-08-11");
    expect(c.ended).toBeUndefined();
  });
  it("marks a standing entry that has left the register, but not money received or an entry newer than the file", () => {
    const [gone, money, newer] = markRows([row(9, "Employment and earnings"), row(8, "Employment and earnings - Ad hoc payments"), row(31)], file, "2026-12-12");
    expect(gone.ended).toBe(REMOVED);
    expect(money.ended).toBeUndefined();
    expect(newer.ended).toBeUndefined();
  });
  it("finds the entry's number from its source link when the row has none", () => {
    const [only] = markRows([{ category: "Miscellaneous", source_url: "https://interests-api.parliament.uk/api/v1/Interests/11#donor-2" }], file, "2026-12-12");
    expect(only.ended).toBe("2026-08-11");
  });
  it("keeps current entries first and drops ended ones from what is current", () => {
    const rows = markRows([row(11), row(10)], file, "2026-12-12");
    expect(currentFirst(rows).map((r) => r.parliament_interest_id)).toEqual([10, 11]);
    expect(stillCurrent(rows).map((r) => r.parliament_interest_id)).toEqual([10]);
  });
});
