import { describe, it, expect } from "vitest";
import { stepSize, shortName } from "./faceSprites";

describe("stepSize", () => {
  it("rounds up in steps, between a floor and what the photograph holds", () => {
    expect(stepSize(10, 512)).toBe(32);
    expect(stepSize(70, 512)).toBe(96);
    expect(stepSize(300, 128)).toBe(128);
    expect(stepSize(900, 512)).toBe(384);
  });
});

describe("shortName", () => {
  it("drops the title, so faces without a photograph are told apart", () => {
    expect(shortName("Lord Stevens of Birmingham")).toBe("Stevens");
    expect(shortName("Baroness Neville-Rolfe")).toBe("Neville-Rolfe");
    expect(shortName("The Earl of Kinnoull")).toBe("Kinnoull");
    expect(shortName("Sir James Cleverly")).toBe("Cleverly");
    expect(shortName("Lord Howard of Lympne")).toBe("Howard");
  });
});
