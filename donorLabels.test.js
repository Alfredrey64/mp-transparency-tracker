import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { VAGUE_CODES, fromDeclaredType, industryFromCodes, industryOfCompany, labelDonor, matchesKnownUnion, stillAllowed } from "./sectorTagging.js";
import { byDonorType, mainType, typeOfStatus } from "./frontend/src/lib/donorTypes.js";
import { donorEvidenceFrom } from "./donorEvidence.js";

const company = (sic_codes, more = {}) => ({ company_status: "active", type: "ltd", sic_codes, ...more });
const finds = (profile) => async () => ({ title: "THE COMPANY", number: "01234567", profile, byNumber: false });
const never = async () => { throw new Error("should not have been looked up"); };

describe("the industry a company's codes point to", () => {
  it("is given when they agree", () => {
    expect(industryFromCodes(["68100", "68209"])).toBe("Construction & Property");
  });

  it("passes over codes that say nothing", () => {
    expect(industryFromCodes(["82990", "62020"])).toBe("Tech & Telecoms");
    expect(industryFromCodes(["63990"])).toBeNull(); // once made a campaign group a technology firm
    expect(industryFromCodes(["69109"])).toBeNull(); // once made a tennis club a law firm
    expect(industryFromCodes(["74990"])).toBeNull(); // once made a political club a consultancy
  });

  it("is not guessed when they point different ways", () => {
    expect(industryFromCodes(["68209", "47190"])).toBeNull();
    expect(industryFromCodes(["68209", "93120"])).toBeNull(); // a sports club that lets property is not a property firm
    expect(industryFromCodes([])).toBeNull();
  });

  it("is never given to a company limited by guarantee or one that has closed", () => {
    expect(industryOfCompany(company(["62020"], { type: "private-limited-guarant-nsc" })).sector).toBeUndefined();
    expect(industryOfCompany(company(["62020"], { company_status: "dissolved" })).sector).toBeUndefined();
    expect(industryOfCompany(company(["62020"])).sector).toBe("Tech & Telecoms");
  });
});

describe("what the registers say a donor is comes first", () => {
  it("gives people and clubs no industry, and unions theirs", () => {
    expect(fromDeclaredType(["Individual"]).skip).toBeTruthy();
    expect(fromDeclaredType(["Unincorporated Association", "Unincorporated association"]).skip).toBeTruthy();
    expect(fromDeclaredType(["Trade Union"]).sector).toBe("Trade Unions");
    expect(fromDeclaredType(["Company"])).toBeNull();
  });

  it("goes by what most records say, and by nothing when they are evenly split", () => {
    expect(mainType(["Company", "Company", "Unincorporated association"])).toBe("company");
    expect(mainType(["Company", "Individual"])).toBeNull();
  });

  it("knows both registers' spellings and says when a word is new", () => {
    expect(typeOfStatus("Registered Political Party")).toBe("other");
    expect(typeOfStatus("Registered Party")).toBe("other");
    expect(typeOfStatus("Sole trader of moonbeams")).toBeNull();
  });
});

describe("one donor's label", () => {
  it("is not looked up for a person, whatever the name looks like", async () => {
    expect((await labelDonor("Sainsbury Group", { statuses: ["Individual"] }, never)).skip).toMatch(/person/);
    expect((await labelDonor("Robert James Latham", {}, never)).skip).toMatch(/person/);
  });

  it("keeps a company it found but cannot place, so the list of company donors still shows it", async () => {
    const { tag } = await labelDonor("The Campaign Ltd", { statuses: ["Company"] }, finds(company(["62020"], { type: "private-limited-guarant-nsc" })));
    expect(tag).toMatchObject({ sector: "Other / Uncategorised", companyNumber: "01234567" });
    expect((await labelDonor("Old Ltd", { statuses: ["Company"] }, finds(company(["62020"], { company_status: "dissolved" })))).tag).toBeUndefined();
  });

  it("keeps the evidence it was decided on", async () => {
    const { tag } = await labelDonor("The Company Ltd", { statuses: ["Company"] }, finds(company(["82990", "41100"])));
    expect(tag).toMatchObject({ sector: "Construction & Property", sicCode: "41100", sicCodes: ["82990", "41100"], companyType: "ltd" });
  });

  it("does not call the Police Federation a union or the NFU one", async () => {
    expect((await labelDonor("The Police Federation", { statuses: ["Trade Union"] }, never)).tag.sector).toBe("Other / Uncategorised");
    expect((await labelDonor("National Farmers Union", { statuses: ["Trade Union"] }, never)).tag.sector).toBe("Agriculture & Food");
  });

  it("does not take a firm for a union because of an ordinary word", () => {
    for (const name of ["Unite Students", "Unite Group plc", "Prospect Developments Ltd", "Prospect House"]) expect(matchesKnownUnion(name), name).toBe(false);
    for (const name of ["Unite", "Unite the Union", "Unite - North West Region", "Prospect Union"]) expect(matchesKnownUnion(name), name).toBe(true);
  });

  it("keeps an earlier label through a failed lookup only if it still passes", () => {
    expect(stillAllowed({ source: "companies-house", sector: "Tech & Telecoms", sicCode: "63990" })).toBe(false);
    expect(stillAllowed({ source: "companies-house", sector: "Construction & Property", sicCode: "68100" })).toBe(true);
    expect(stillAllowed({ source: "donor-status", sector: "Trade Unions" })).toBe(true);
  });
});

describe("evidence from both registers", () => {
  it("is gathered under one name for every spelling", () => {
    const entry = { fields: [{ name: "DonorName", value: "Acme Ltd" }, { name: "DonorStatus", value: "Company" }, { name: "DonorCompanyIdentifier", value: "01234567" }] };
    const known = donorEvidenceFrom([entry], [{ donor_name: "ACME Limited", donor_status: "Company", company_registration_number: null }], (n) => n.toLowerCase().replace(/ (ltd|limited)$/, ""));
    expect(known("Acme")).toEqual({ statuses: ["Company", "Company"], numbers: ["01234567"] });
  });
});

describe("party money by type of donor", () => {
  it("adds up each type and leaves public money out", () => {
    const rows = byDonorType([{ donor_status: "Individual", value: 60 }, { donor_status: "Company", value: 30 }, { donor_status: "Limited Liability Partnership", value: 10 }, { donor_status: "Public Fund", value: 500 }]);
    expect(rows.map((r) => [r.type, r.total, r.share])).toEqual([["person", 60, 0.6], ["company", 40, 0.4]]);
  });
});

// The labels the site is showing now, checked against the rules every time the tests run.
describe.each(["donorSectors", "partyDonorSectors"])("the saved labels in %s", (file) => {
  const labels = Object.entries(JSON.parse(readFileSync(`frontend/src/data/${file}.json`, "utf8")));

  it("never rest on a code that says nothing, or on a company limited by guarantee", () => {
    expect(labels.filter(([, tag]) => tag.sector !== "Other / Uncategorised" && !stillAllowed(tag)).map(([name]) => name)).toEqual([]);
    expect(labels.filter(([, tag]) => tag.sector !== "Other / Uncategorised" && VAGUE_CODES.has(tag.sicCode)).map(([name]) => name)).toEqual([]);
  });

  it("do not call the Police Federation a trade union", () => {
    expect(labels.filter(([name, tag]) => /police federation/i.test(name) && tag.sector === "Trade Unions")).toEqual([]);
  });
});
