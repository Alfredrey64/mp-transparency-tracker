import { describe, expect, it } from "vitest";
import { donorAbout, donorBio } from "./donorAbout";
import records from "../data/companyRecords.json";
import codes from "../data/sicCodes.json";

const data = { records, codes };

describe("donorAbout", () => {
  it("says what a company has on file at Companies House", () => {
    const a = donorAbout({ name: "J C Bamford Excavators Ltd", status: "Company", number: "561597" }, data);
    expect(a.text).toBe("A company on the Companies House register since February 1956. The business it has on file: manufacture of earthmoving equipment.");
    expect(a.from).toContain("Companies House");
    expect(donorAbout({ name: "X", status: "Company", number: "SC570493" }, data).text).toContain("dormant");
    expect(donorAbout({ name: "X", status: "Company", number: "16359847" }, data).text).toContain("strike it off");
  });
  it("has the words for every business code on file", () => {
    for (const [number, r] of Object.entries(records)) for (const code of r.codes ?? []) expect(codes[code], `${number} ${code}`).toBeTruthy();
  });
  it("reads a council group from its name, and otherwise only says what the register's type means", () => {
    expect(donorAbout({ name: "Lambeth Labour Group", status: "Unincorporated Association" }).text).toBe("The Labour group on Lambeth council: the party's elected councillors there, organised as one body. It is giving money to the party they belong to.");
    expect(donorAbout({ name: "Richmond Upon Thames Lib Dem Council Group" }).text).toBe("The Liberal Democrat group on Richmond Upon Thames council: the party's elected councillors there, organised as one body. It is giving money to the party they belong to.");
    expect(donorAbout({ name: "Wandsworth Conservative Councillors" }).text).toBe("The Conservative group on Wandsworth council: the party's elected councillors there, organised as one body. It is giving money to the party they belong to.");
    expect(donorAbout({ name: "Ann Example", status: "Individual" }).text).toContain("does not guess");
    expect(donorAbout({ name: "Ann Example", status: null })).toBeNull();
  });
});

it("describes a person with no hand-written note from the register alone", () => {
  const bio = donorBio({ donor: { name: "A Person", status: "Individual", total: 1100000, facts: { count: 1 }, others: [] }, party: "Red Party", rank: 1, to: "2026-09-29", records, codes: {} });
  expect(bio.text).toBe("A private individual. In the twelve months to 29 September 2026, they gave Red Party £1,100,000 in one gift, more than any other donor to it. The site has no published account of who they are, so it says nothing more about them.");
  const two = donorBio({ donor: { name: "A Person", status: "Individual", total: 2500, facts: { count: 3 }, others: [["Blue", 1], ["Green", 1]] }, party: "Red Party", rank: 4, records, codes: {} });
  expect(two.text).toContain("£2,500 in 3 gifts, and gave to 2 other parties too.");
});

it("describes a body the way its register type or filing does", () => {
  expect(donorBio({ donor: { name: "Example Club", status: "Unincorporated Association" }, party: "Red Party", records, codes: {} }).text).toContain("not set up as a company");
});
