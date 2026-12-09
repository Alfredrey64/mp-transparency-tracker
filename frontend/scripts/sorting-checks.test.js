import { describe, expect, it } from "vitest";
import { sortingFindings } from "./sorting-checks.mjs";
import reviewed from "./reviewed-sorting.json";

const names = (x) => sortingFindings(x).map((f) => f.name);

describe("sortingFindings", () => {
  it("says nothing when everything is known", () => {
    expect(sortingFindings({
      bills: [{ short_title: "Fireworks Bill" }], reviewedBills: { Fireworks: "General" },
      standards: [{ id: 1 }], standardsEntries: { 1: {} },
      divisions: ["Health Bill: Second Reading"], committees: ["Treasury Committee", "Liaison Committee"],
      offices: ["Secretary of State for Transport"], categories: ["Miscellaneous", "Shareholdings"], donationTypes: ["Cash"], reviewed,
    })).toEqual([]);
  });

  it("lists a new bill with the subject it is being given", () => {
    const [f] = sortingFindings({ bills: [{ short_title: "Railways (New Lines) Bill" }], reviewedBills: {} });
    expect(f.name).toBe("New bills whose subject is unchecked");
    expect(f.problem).toContain('Railways (New Lines) Bill (now shown as Transport)');
  });

  it("raises the alarm when a checked bill changes subject", () => {
    expect(names({ bills: [{ short_title: "Fireworks Bill" }], reviewedBills: { Fireworks: "Culture & Media" } })).toEqual(["Bill subjects that have moved"]);
  });

  it("lists what the rules cannot place", () => {
    expect(names({
      standards: [{ id: 99, extracted_name: "A Member", publication_date: "2027-01-02" }, { id: 11014 }],
      divisions: ["A wholly new sort of question", "Health Bill: Lords Amendment 3"],
      committees: ["Committee on Widgets"], offices: ["Minister without Portfolio"], categories: ["Cryptoassets"], donationTypes: ["Barter"], reviewed,
    })).toEqual(["Standards reports with no checked summary", "Votes the site cannot explain", "Committees with no subject colour", "Ministerial offices with no department", "New kinds of register entry or donation"]);
  });
});
