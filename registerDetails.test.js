import { describe, it, expect } from "vitest";
import { detailsOf, summariseDetails } from "./registerDetails.js";

const entry = (category, fields, id = 1) => ({ id, category: { id: category }, fields: Object.entries(fields).map(([name, value]) => ({ name, value })) });

describe("detailsOf", () => {
  it("says how a family member is related and who they work for", () => {
    expect(detailsOf(entry(11, { JobTitle: "Senior Manager", Employer: "CT Group", FamilyRelationType: "Spouse" }))).toEqual({ d: ["Relationship: Spouse", "Job: Senior Manager", "Employer: CT Group"] });
    expect(detailsOf(entry(10, { JobTitle: "Executive Officer", WorkingPattern: "Part time", FamilyRelationType: "Daughter" })).d).toEqual(["Relationship: Daughter", "Job: Executive Officer (part time)"]);
  });
  it("says how a property is owned and whether it earns rent", () => {
    expect(detailsOf(entry(7, { PropertyDescription: "house.", PropertyOwnerDetails: "co-owned with a family member.", RegistrableRentalIncome: true, NumberOfProperties: 2 })).d)
      .toEqual(["House", "Ownership: Co-owned with a family member", "Earns rental income", "Number of properties: 2"]);
  });
  it("gives the size of a shareholding and who else it is held for", () => {
    expect(detailsOf(entry(8, { ShareholdingThreshold: "(i) Shareholdings: over 15% of issued share capital", HeldOnBehalfOf: "Jointly with my wife" })).d).toEqual(["Over 15% of issued share capital", "Held jointly or for: Jointly with my wife"]);
    expect(detailsOf(entry(8, { ShareholdingThreshold: "(ii) Other shareholdings, valued at more than £70,000" })).d).toEqual(["Valued at more than £70,000"]);
  });
  it("keeps the day an entry ended, but not the date a gift or trip finished", () => {
    expect(detailsOf(entry(9, { EndDate: "2026-08-11" }))).toEqual({ e: "2026-08-11" });
    expect(detailsOf(entry(4, { EndDate: "2026-08-11" }))).toBeNull();
    expect(detailsOf(entry(3, { EndDate: "2026-08-11" }))).toBeNull();
  });
  it("leaves out entries with nothing to add", () => {
    expect(summariseDetails([entry(9, {}, 5), entry(9, { MiscellaneousInterestType: "Unpaid role" }, 6)], "2026-12-12")).toEqual({ generated: "2026-12-12", published: [5, 6], entries: { 6: { d: ["Unpaid role"] } } });
  });
});
