import { describe, it, expect } from "vitest";
import { RATINGS, GRADE_MEANS, RATED, gradeOf } from "./thinkTankRatings";

describe("think tank ratings", () => {
  it("lists each think tank once, under one of the five grades", () => {
    const names = Object.values(RATINGS).flat();
    expect(new Set(names).size).toBe(names.length);
    expect(Object.keys(RATINGS)).toEqual(Object.keys(GRADE_MEANS));
    expect(RATED).toBe(names.length);
  });
  it("finds a grade by the name in the table", () => {
    expect(gradeOf("Institute of Economic Affairs")).toBe("D");
    expect(gradeOf("Centre for Policy Studies")).toBe("E");
    expect(gradeOf("Nobody")).toBeNull();
  });
});
