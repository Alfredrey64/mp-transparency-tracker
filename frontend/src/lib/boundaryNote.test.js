import { describe, it, expect } from "vitest";
import { boundaryNote } from "./boundaryNote";

const file = { total: 543, unchanged: 55, seats: { chesterfield: { n: "Chesterfield", e: 70722, u: true }, "bethnal green and stepney": { n: "Bethnal Green and Stepney", e: 77000, u: false } } };

describe("boundary note", () => {
  it("says whether the commission kept or redrew an English seat", () => {
    expect(boundaryNote("Chesterfield", file)).toMatchObject({ kind: "unchanged", electorate: 70722 });
    expect(boundaryNote("Bethnal Green & Stepney", file)).toMatchObject({ kind: "redrawn", electorate: 77000 });
  });
  it("says a seat is outside the commission's review rather than guessing", () => {
    expect(boundaryNote("Ynys Môn", file)).toMatchObject({ kind: "elsewhere", total: 543 });
  });
  it("waits for the file", () => { expect(boundaryNote("Chesterfield", undefined)).toBeNull(); });
});
