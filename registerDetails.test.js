import { describe, it, expect } from "vitest";
import { detailsOf, buildFiles, unknownFields, shardFor } from "./registerDetails.js";

const fields = (object) => Object.entries(object).map(([name, value]) => ({ name, value }));
const entry = (category, object, extra = {}) => ({ id: 1, category: { id: category }, fields: fields(object), member: { id: 4074 }, ...extra });

describe("detailsOf", () => {
  it("says how a family member is related and who they work for", () => {
    expect(detailsOf(entry(11, { JobTitle: "Senior Manager", Employer: "CT Group", FamilyRelationType: "Spouse" }))).toEqual({ d: ["Relationship: Spouse", "Job: Senior Manager", "Employer: CT Group"] });
    expect(detailsOf(entry(10, { JobTitle: "Executive Officer", WorkingPattern: "Part time", FamilyRelationType: "Daughter" })).d).toEqual(["Relationship: Daughter", "Job: Executive Officer (part time)"]);
  });
  it("says how a property is owned, where it is and whether it earns rent", () => {
    expect(detailsOf(entry(7, { PropertyDescription: "house.", Location: "High Peak", Country: "United Kingdom", PropertyOwnerDetails: "co-owned with a family member.", RegistrableRentalIncome: true, NumberOfProperties: 2 })).d)
      .toEqual(["House", "Where: High Peak, United Kingdom", "Ownership: Co-owned with a family member", "Number of properties: 2", "Earns rental income"]);
  });
  it("gives the size of a shareholding and who else it is held for", () => {
    expect(detailsOf(entry(8, { ShareholdingThreshold: "(i) Shareholdings: over 15% of issued share capital", HeldOnBehalfOf: "Jointly with my wife" })).d).toEqual(["Over 15% of issued share capital", "Held jointly or for: Jointly with my wife"]);
    expect(detailsOf(entry(8, { ShareholdingThreshold: "(ii) Other shareholdings, valued at more than £70,000" })).d).toEqual(["Valued at more than £70,000"]);
  });
  it("names the payer, the hours and the date of a payment, and the role it was made under", () => {
    const d = detailsOf(entry(1, { PaymentDescription: "Fee for a speech", ReceivedDate: "2026-12-03", HoursWorked: "2.00", IsUltimatePayerDifferent: true, UltimatePayerName: "J.P. Morgan" }), { summary: "Speaker - Agency Ltd" }).d;
    expect(d).toEqual(["Paid under: Speaker - Agency Ltd", "What it was for: Fee for a speech", "Received: 3 December 2026", "Hours worked: 2", "Paid in the end by: J.P. Morgan"]);
  });
  it("lists where a visit went and who paid for each part of it", () => {
    const visit = { id: 2, category: { id: 5 }, fields: [
      { name: "VisitLocations", values: [fields({ Country: "United States", Destination: "New York" })] },
      { name: "Donors", values: [fields({ Name: "A Trust", PaymentDescription: "Flights", Value: "1990.16", PublicAddress: "1 High Street" })] },
      ...fields({ Purpose: "A conference", StartDate: "2026-11-16", EndDate: "2026-11-21" }),
    ] };
    expect(detailsOf(visit)).toEqual({ d: ["Where: New York, United States", "Dates: 16 November 2026 to 21 November 2026", "Why: A conference", "Paid for by: A Trust (Flights, £1,990.16)"] });
  });
  it("says when support went to the party rather than the MP, and nothing when it went to the MP", () => {
    expect(detailsOf(entry(3, { DonationSource: "(a) Support linked to an MP but received by a local party organisation" })).d).toEqual(["Given to a local or central party organisation, but linked to this MP"]);
    expect(detailsOf(entry(3, { DonationSource: "(b) Any other support not included in Category 2(a)" }))).toBeNull();
  });
  it("never prints a donor's address", () => {
    const d = detailsOf(entry(3, { DonorName: "Ben Johnson", DonorStatus: "Individual", DonorPublicAddress: "45 Westminster Bridge Road" })).d;
    expect(d.join()).not.toContain("Westminster Bridge");
  });
  it("leaves out a line that only repeats the summary", () => {
    expect(detailsOf(entry(9, { Description: "Member of a committee.", MiscellaneousInterestType: "Unpaid role" }, { summary: "Member of a committee." })).d).toEqual(["Kind: Unpaid role"]);
  });
  it("keeps the day an entry ended, but not the date a gift or trip finished", () => {
    expect(detailsOf(entry(9, { EndDate: "2026-08-11" }))).toEqual({ e: "2026-08-11" });
    expect(detailsOf(entry(5, { EndDate: "2026-08-11" })).e).toBeUndefined();
  });
});

describe("buildFiles", () => {
  it("keeps the index apart from the lines, which are split by member", () => {
    const out = buildFiles([entry(9, { EndDate: "2026-08-11" }, { id: 6 }), entry(9, { MiscellaneousInterestType: "Unpaid role" }, { id: 5 })], "2026-12-12");
    expect(out.index).toEqual({ generated: "2026-12-12", published: [5, 6], ended: { 6: "2026-08-11" } });
    expect(out.shards[shardFor(4074)]).toEqual({ 5: ["Kind: Unpaid role"] });
  });
});

describe("unknownFields", () => {
  it("names a field the register has added, and not the addresses left out on purpose", () => {
    expect(unknownFields([entry(3, { DonorName: "x", DonorPublicAddress: "y", BrandNewField: "z" })])).toEqual(["BrandNewField"]);
  });
});
