import { describe, it, expect } from "vitest";
import { billProblems, splitParties } from "./lineChecks.js";

const print = (t) => `#${t}`;

describe("billProblems", () => {
  it("lists bills with no line and bills whose title moved on", () => {
    const bills = [{ bill_id: 1, long_title: "a" }, { bill_id: 2, long_title: "b2" }, { bill_id: 3, long_title: "c" }, { bill_id: 4, long_title: "" }];
    const { missing, changed } = billProblems(bills, { 2: ["#b", "x"], 3: ["#c", "y"] }, print);
    expect(missing.map((b) => b.bill_id)).toEqual([1]);
    expect(changed.map((b) => b.bill_id)).toEqual([2]);
  });
});

describe("splitParties", () => {
  const mps = (Party, n) => Array(n).fill({ Party });
  it("picks out a party that did not vote together", () => {
    expect(splitParties({ Ayes: [...mps("Labour", 60), ...mps("Conservative", 30)], Noes: [...mps("Labour", 40)] })).toEqual(["Labour 60 to 40"]);
  });
});
