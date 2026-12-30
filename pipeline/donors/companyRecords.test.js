import { describe, expect, it } from "vitest";
import { companyPeople, companyRecord, dueNumbers, officerName } from "./companyRecords.js";

describe("companyRecord", () => {
  it("keeps the start date, the business codes and whether the company is going", () => {
    expect(companyRecord({ date_of_creation: "1956-02-20", sic_codes: ["28922"], company_status: "active" }, "2026-12-22")).toEqual({ seen: "2026-12-22", made: "1956-02-20", codes: ["28922"] });
    expect(companyRecord({ company_status: "dissolved" }, "2026-12-22").status).toBe("dissolved");
    expect(companyRecord({ company_status: "active", company_status_detail: "active-proposal-to-strike-off" }, "2026-12-22").status).toBe("strike-off proposed");
    expect(companyRecord(null, "2026-12-22")).toEqual({ seen: "2026-12-22" });
  });
});

describe("dueNumbers", () => {
  it("asks about new numbers first, then ones not read for a month, and nothing else", () => {
    const previous = { "00000001": { seen: "2026-12-20" }, "00000002": { seen: "2026-10-01" }, "00000003": {} };
    expect(dueNumbers(["1", "2", "3", "SC619417", "376645", "not a number", null, "376645"], previous, "2026-12-22")).toEqual(["SC619417", "00376645", "00000003", "00000002"]);
  });
});

describe("companyPeople", () => {
  it("writes names as people do", () => {
    expect(officerName("McDONALD, Jane Ann")).toBe("Jane Ann McDonald");
    expect(officerName("O'NEIL-SMITH, Sam")).toBe("Sam O'Neil-Smith");
    expect(officerName("EXAMPLE NOMINEES LIMITED")).toBe("EXAMPLE NOMINEES LIMITED");
  });

  it("keeps who serves and who controls now, and nothing private", () => {
    const officers = { items: [
      { name: "SMITH, John", officer_role: "director", date_of_birth: { year: 1960, month: 1 }, nationality: "British" },
      { name: "JONES, Ann", officer_role: "director", resigned_on: "2025-01-01" },
      { name: "BROWN, Lee", officer_role: "secretary" },
    ] };
    const control = { items: [
      { name: "Mr John Smith", kind: "individual-person-with-significant-control", natures_of_control: ["ownership-of-shares-75-to-100-percent"], address: { premises: "1" } },
      { name: "Old Owner", ceased_on: "2024-01-01", natures_of_control: [] },
    ] };
    expect(companyPeople(officers, control, "2026-12-30")).toEqual({ seen: "2026-12-30", officers: [["John Smith", "Director"]], control: [{ name: "John Smith", shares: "75" }] });
    expect(companyPeople(null, null, "2026-12-30")).toEqual({ seen: "2026-12-30" });
  });
});
