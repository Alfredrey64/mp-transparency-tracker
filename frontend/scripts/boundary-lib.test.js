import { describe, it, expect } from "vitest";
import { seatKey, readRegion, buildBoundaries } from "./boundary-lib.mjs";

const head = ["East Midlands Region\r\nFinal Recommendations Constituency name", "Electorate", "Unchanged\r\nfrom existing", "Level of change"];

describe("boundary workbook", () => {
  it("reads a regional sheet and drops the BC/CC suffix", () => {
    const rows = [head, ["Amber Valley CC", 70625, "N", "No change"], ["Chesterfield BC", 70722, "Y", "No change"], ["Total", 1, "", ""], []];
    expect(readRegion(rows)).toEqual([
      { name: "Amber Valley", electorate: 70625, unchanged: false },
      { name: "Chesterfield", electorate: 70722, unchanged: true },
    ]);
  });
  it("ignores sheets that are not regional lists", () => {
    expect(readRegion([["Region totals"], ["EAST", 1]])).toEqual([]);
    expect(readRegion(undefined)).toEqual([]);
  });
  it("keys seats the way the site does", () => {
    expect(seatKey("Bethnal Green & Stepney")).toBe("bethnal green and stepney");
    expect(seatKey("Ynys Môn")).toBe(seatKey("Ynys Môn"));
  });
  it("refuses a workbook with the wrong number of seats", () => {
    expect(buildBoundaries({ a: [head, ["Amber Valley CC", 1, "N"]] })).toBeNull();
  });
  it("counts unchanged seats", () => {
    const rows = [head];
    for (let i = 0; i < 543; i++) rows.push([`Seat ${i} BC`, 70000, i < 10 ? "Y" : "N", "x"]);
    const out = buildBoundaries({ a: rows });
    expect(out.total).toBe(543);
    expect(out.unchanged).toBe(10);
    expect(out.seats["seat 3"]).toEqual({ n: "Seat 3", e: 70000, u: true });
  });
});
