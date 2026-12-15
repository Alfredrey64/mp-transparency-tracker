import { describe, expect, it } from "vitest";
import { sortingFindings, bigDonorsWithoutIndustry, donorWord, searchedRecently } from "./sorting-checks.mjs";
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

describe("bigDonorsWithoutIndustry", () => {
  const labels = { "J C Bamford Excavators Ltd": { sector: "Chemicals & Manufacturing" }, "Acme Holdings Ltd": { sector: "Other / Uncategorised" } };
  const gift = (name, value, status) => ({ name, value, status });

  it("counts one donor's gifts across spellings and both registers, and names those with no industry", () => {
    const out = bigDonorsWithoutIndustry([
      gift("JC Bamford Excavators Ltd", 225000, "Company"), gift("Acme Holdings Ltd", 30000, "Company"), gift("ACME HOLDINGS LIMITED", 30000),
      gift("Mystery Capital Ltd", 80000, "Company"),
    ], labels);
    expect(out).toEqual(["Mystery Capital Ltd (£80,000)", "Acme Holdings Ltd (£60,000)"]);
  });

  it("leaves out people, public money, local parties and anything under the threshold", () => {
    expect(bigDonorsWithoutIndustry([
      gift("Francesca Perrin", 170000), gift("Jane Smith", 90000, "Individual"), gift("Electoral Commission", 400000, "Public Fund"),
      gift("Lambeth Labour Group", 146000, "Unincorporated Association"), gift("Small Ltd", 49999, "Company"),
    ], {})).toEqual([]);
  });

  it("does not list a donor a person has agreed should stay blank", () => {
    const rows = [gift("Labour Together Limited", 322000, "Company")];
    expect(bigDonorsWithoutIndustry(rows, {})).toHaveLength(1);
    expect(bigDonorsWithoutIndustry(rows, {}, ["Labour Together Limited"])).toEqual([]);
  });

  it("counts a register typo as the same donor when told the two are one", () => {
    const keyOf = (name) => donorWord(name).replace("pricewatercoopers", "pricewaterhousecoopers");
    const rows = [gift("PricewaterCoopers LLP", 60000, "Limited Liability Partnership")];
    expect(bigDonorsWithoutIndustry(rows, { "PricewaterhouseCoopers LLP": { sector: "Business & Professional Services" } }, [], 50000, keyOf)).toEqual([]);
  });

  it("leaves a donor already searched for alone for six months, then lists them again", () => {
    const reviewed = { donorsNothingPublished: { looked: "2026-12-14", businesses: ["Mystery Capital Ltd"] } };
    expect(searchedRecently(reviewed, "businesses", new Date("2027-05-01"))).toEqual(["Mystery Capital Ltd"]);
    expect(searchedRecently(reviewed, "businesses", new Date("2027-07-01"))).toEqual([]);
    expect(searchedRecently({}, "people")).toEqual([]);
  });

  it("is reported by the weekly check", () => {
    expect(names({ donations: [gift("Mystery Capital Ltd", 80000, "Company")], donorLabels: {}, reviewed })).toEqual(["Large donors with no industry"]);
  });

  it("ignores spacing, punctuation and company endings in a name", () => {
    expect(donorWord("J. C. Bamford Excavators Limited")).toBe(donorWord("JC Bamford Excavators Ltd"));
  });
});
