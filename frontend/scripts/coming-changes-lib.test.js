import { describe, it, expect } from "vitest";
import { changeFindings, figuresOf, govPath, pageText } from "./coming-changes-lib.mjs";

const change = { title: "State Pension goes up", from: "£241.30", to: "£250.70", source: ["DWP", "https://www.gov.uk/x"] };
const page = (body, updated = "2026-11-01") => ({ body: { public_updated_at: `${updated}T10:00:00Z`, details: { body } } });

describe("the typed changes held against their sources", () => {
  it("knows which links it can ask GOV.UK about, and which figures to look for", () => {
    expect([govPath("https://www.gov.uk/guidance/a"), govPath("https://www.ofgem.gov.uk/a")]).toEqual(["/guidance/a", null]);
    expect(figuresOf({ from: "£5", to: "£12,000" })).toEqual(["£12,000"]);
    expect(pageText({ title: "T", details: { parts: [{ body: "<p>&pound;5</p>" }] } })).toContain("£5");
  });

  it("is quiet when the page still says the same", () => {
    expect(changeFindings(change, page("<td>250.70</td>"), "2026-12-26")).toEqual([]);
    expect(changeFindings({ ...change, from: null, to: "£12,000" }, page("a limit of £12,000."), "2026-12-26")).toEqual([]);
  });

  it("speaks up when a figure goes, the page moves on, or it is withdrawn or gone", () => {
    expect(changeFindings(change, page("£241.30 and £250.75"), "2026-12-26")[0].problem).toContain("£250.70");
    expect(changeFindings(change, page("£241.30 £250.70", "2027-01-05"), "2026-12-26")[0].problem).toContain("2027-01-05");
    expect(changeFindings(change, { missing: true }, "2026-12-26")[0].problem).toContain("has gone");
    expect(changeFindings(change, { body: { withdrawn_notice: { withdrawn_at: "2027-01-01" }, details: { body: "£241.30 £250.70" } } }, "2026-12-26")[0].problem).toContain("withdrawn");
  });
});
