import { describe, it, expect } from "vitest";
import { typeOfStatus, mainType, byDonorType } from "./donorTypes.js";

describe("donor types come from the registers' own words", () => {
  it("reads both registers' spellings and capitals", () => {
    expect(typeOfStatus("Individual")).toBe("person");
    expect(typeOfStatus(" Registered Political Party ")).toBe("other");
    expect(typeOfStatus("Registered Party")).toBe("other");
    expect(typeOfStatus("Limited Liability Partnership")).toBe("company");
    expect(typeOfStatus("Unincorporated Association")).toBe("association");
    expect(typeOfStatus("Trade Union")).toBe("union");
  });
  it("returns null for a word it has not seen, so the daily check can fail on it", () => {
    expect(typeOfStatus("Cooperative society")).toBeNull();
    expect(typeOfStatus(undefined)).toBeNull();
  });
  it("gives a donor the type most of their records have, and none when it is an even split", () => {
    expect(mainType(["Company", "Company", "Individual"])).toBe("company");
    expect(mainType(["Company", "Individual"])).toBeNull();
    expect(mainType([])).toBeNull();
  });
  it("adds party donations up by type, leaving out public money and anything not positive", () => {
    const out = byDonorType([
      { donor_status: "Individual", value: 300 },
      { donor_status: "Company", value: 100 },
      { donor_status: "Public Fund", value: 9999 },
      { donor_status: "Individual", value: -50 },
    ]);
    expect(out.map((o) => o.type)).toEqual(["person", "company"]);
    expect(out[0].share).toBeCloseTo(0.75);
    expect(out.reduce((n, o) => n + o.share, 0)).toBeCloseTo(1);
  });
});
