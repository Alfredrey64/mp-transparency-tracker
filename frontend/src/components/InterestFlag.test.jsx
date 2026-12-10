import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import VoteHistory from "./VoteHistory";
import { memberAreas } from "../lib/interestFlags";

const votes = [
  { id: 1, title: "Health Bill: Third Reading", date: "2026-10-05", aye: true, voted_aye: true, voted_with_party_majority: true },
  { id: 2, title: "Railways Bill: Third Reading", date: "2026-10-06", aye: true, voted_aye: true, voted_with_party_majority: true },
];
const bills = [
  { short_title: "Health Bill", long_title: "A Bill to reform the health service", sponsoring_department: "Department of Health and Social Care", current_stage: "Committee stage", current_house: "Commons" },
  { short_title: "Railways Bill", long_title: "A Bill about railways", sponsoring_department: "Department for Transport", current_stage: "Committee stage", current_house: "Commons" },
];
const areas = memberAreas({ holdings: [{ company: "Galenic Laboratories Ltd", description: "pharmaceutical company", key: "galenic" }] });

describe("the declared-interest flag on an MP's votes", () => {
  it("marks a vote on a bill in an area where the MP declares something, and says what it does not mean", () => {
    const html = renderToStaticMarkup(<VoteHistory votes={votes} bills={bills} areas={areas} hasPartyMajorityConcept />);
    expect(html).toContain("declares 1 entry in the same area as this bill");
    expect(html).toContain("Galenic Laboratories Ltd");
    expect(html).toContain("1 of the 2 bills below");
    expect(html).toContain("not a finding that the vote was influenced");
    expect((html.match(/vf-flag/g) ?? []).length).toBe(1);
  });
  it("shows nothing when the MP declares nothing that could be placed, or the bill is not a government bill", () => {
    expect(renderToStaticMarkup(<VoteHistory votes={votes} bills={bills} areas={null} hasPartyMajorityConcept />)).not.toContain("vf-flag");
    const privateBills = bills.map((b) => ({ ...b, sponsoring_department: null }));
    expect(renderToStaticMarkup(<VoteHistory votes={votes} bills={privateBills} areas={areas} hasPartyMajorityConcept />)).not.toContain("vf-flag");
  });
});
