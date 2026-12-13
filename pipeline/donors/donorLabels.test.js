import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { INDUSTRIES, searchCompany, VAGUE_CODES, fromDeclaredType, industryFromCodes, industryOfCompany, labelDonor, matchesKnownUnion, stillAllowed } from "./sectorTagging.js";
import { byDonorType, mainType, typeOfStatus } from "../../frontend/src/lib/donorTypes.js";
import { donorEvidenceFrom } from "./donorEvidence.js";
import { everyDonor } from "./donorLabelRun.js";
import { industryFromDescription } from "./businessDescriptions.js";
import { CHECKED_BY_HAND, checkedByHand } from "./donorIndustriesChecked.js";
import { sectorToCommittee } from "../../frontend/src/lib/sectorCommitteeMapping.js";
import { sectorToBillCategory } from "../../frontend/src/lib/sectorBillMapping.js";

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
    expect((await labelDonor("Old Ltd", { statuses: ["Company"] }, finds(company(["62020"], { company_status: "dissolved" })))).tag).toBeUndefined(); // found by name only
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
    expect(known("Acme")).toEqual({ statuses: ["Company", "Company"], numbers: ["01234567"], described: [] });
  });

  it("takes what MPs wrote about a payer, and who is a private individual", () => {
    const entry = { fields: [{ name: "PayerName", value: "Hachette UK" }, { name: "PayerNatureOfBusiness", value: "Publishing  house" }, { name: "PayerIsPrivateIndividual", value: false }] };
    const person = { fields: [{ name: "PayerName", value: "Jane Doe" }, { name: "PayerIsPrivateIndividual", value: true }] };
    const known = donorEvidenceFrom([entry, person], [], (n) => n.toLowerCase());
    expect(known("Hachette UK").described).toEqual(["Publishing house"]);
    expect(known("Jane Doe").statuses).toEqual(["Individual"]);
  });
});

describe("party money by type of donor", () => {
  it("adds up each type and leaves public money out", () => {
    const rows = byDonorType([{ donor_status: "Individual", value: 60 }, { donor_status: "Company", value: 30 }, { donor_status: "Limited Liability Partnership", value: 10 }, { donor_status: "Public Fund", value: 500 }]);
    expect(rows.map((r) => [r.type, r.total, r.share])).toEqual([["person", 60, 0.6], ["company", 40, 0.4]]);
  });
});

describe("codes that belong somewhere other than their neighbours", () => {
  it("does not call a builder's or a manufacturer's holding company a finance firm", () => {
    expect(industryFromCodes(["64203", "70100"])).toBe("Construction & Property"); // Persimmon was once Finance
    expect(industryFromCodes(["64202"])).toBe("Chemicals & Manufacturing");
    expect(industryFromCodes(["64205"])).toBe("Finance & Banking");
  });
  it("keeps drink, gambling, oil services and software apart", () => {
    expect(industryFromCodes(["11070"])).toBe("Agriculture & Food");
    expect(industryFromCodes(["11010"])).toBe("Alcohol");
    expect(industryFromCodes(["92000"])).toBe("Gambling");
    expect(industryFromCodes(["09100"])).toBe("Energy & Oil/Gas");
    expect(industryFromCodes(["58290", "62020"])).toBe("Tech & Telecoms");
  });
  it("counts only solicitors and barristers as legal work", () => {
    expect(industryFromCodes(["69102"])).toBe("Legal Services");
    expect(industryFromCodes(["70229"])).toBe("Business & Professional Services");
    expect(industryFromCodes(["69201"])).toBe("Business & Professional Services");
  });
  it("places hotels, schools and water firms, which were once all 'other'", () => {
    expect(industryFromCodes(["55100"])).toBe("Hospitality, Arts & Sport");
    expect(industryFromCodes(["68202"])).toBe("Hospitality, Arts & Sport"); // a conference centre
    expect(industryFromCodes(["85310"])).toBe("Education");
    expect(industryFromCodes(["38110"])).toBe("Water & Waste");
  });
});

describe("a match by name alone", () => {
  const found = finds(company(["68100"]));
  it("is not accepted for a bare name the registers do not call a company", async () => {
    for (const name of ["EFL", "Ascot"]) expect((await labelDonor(name, {}, found)).tag, name).toBeUndefined();
  });
  it("is accepted when the name or the register says it is a company", async () => {
    expect((await labelDonor("Ascot Holdings Ltd", {}, found)).tag.sector).toBe("Construction & Property");
    expect((await labelDonor("Ascot Holdings", { statuses: ["Company"] }, found)).tag.sector).toBe("Construction & Property");
  });
  it("is not made for a single word that several firms could share", async () => {
    expect((await labelDonor("Richardsons", { statuses: ["Company"] }, found)).tag).toBeUndefined();
  });
  it("is not preferred to a company number that points elsewhere", async () => {
    expect((await labelDonor("Adam Smith", { statuses: ["Company"], numbers: ["09657651"] }, found)).tag).toBeUndefined();
  });
  it("still counts a closed company when its number is certain", async () => {
    const closed = async () => ({ title: "OLD LTD", number: "01234567", profile: company(["41100"], { company_status: "dissolved" }), byNumber: true });
    expect((await labelDonor("Old Ltd", { statuses: ["Company"], numbers: ["01234567"] }, closed)).tag.sector).toBe("Construction & Property");
  });
});

describe("a partnership and a company that share a name", () => {
  it("are not mistaken for one another", async () => {
    const answer = (...titles) => async () => ({ ok: true, json: async () => ({ items: titles.map((title) => ({ title, company_status: "active" })) }) });
    expect(await searchCompany("Macfarlanes LLP", answer("MACFARLANES LIMITED"))).toBeNull();
    expect((await searchCompany("Macfarlanes LLP", answer("MACFARLANES LIMITED", "MACFARLANES LLP"))).title).toBe("MACFARLANES LLP");
    expect(await searchCompany("Acme Ltd", answer("ACME LLP"))).toBeNull();
  });
});

describe("a company whose name and codes disagree", () => {
  const filing = (title, code) => async () => ({ title, number: "01234567", profile: company([code]) });
  it("is left blank", async () => {
    for (const [name, code] of [["PCL Transport Limited", "68100"], ["Clarity Legal Ltd", "77110"], ["AC Properties (Acton) Ltd", "64304"], ["Garmoyle Institute Limited", "68320"], ["Homes for Britain Ltd", "70210"]]) {
      expect((await labelDonor(name, {}, filing(name.toUpperCase(), code))).tag.sector, name).toBe("Other / Uncategorised");
    }
  });
  it("is not confused by names that only look as if they disagree", async () => {
    for (const [name, code, sector] of [["Legal & General plc", "65110", "Finance & Banking"], ["Hill Care Homes Ltd", "87100", "Pharma & Healthcare"], ["Persimmon Homes Ltd", "41100", "Construction & Property"]]) {
      expect((await labelDonor(name, {}, filing(name.toUpperCase(), code))).tag.sector, name).toBe(sector);
    }
  });
});

describe("a party's own club or premises", () => {
  it("is never an industry", async () => {
    for (const name of ["Reading Liberal Club Company Limited", "Wealdstone Labour Hall Limited", "Liberal Premises (St Albans) Limited", "National Liberal Club"]) {
      expect((await labelDonor(name, { statuses: ["Company"] }, finds(company(["64999"])))).tag.sector, name).toBe("Other / Uncategorised");
    }
  });
});

describe("what MPs wrote about a payer's business", () => {
  it("is read when it names one industry", () => {
    expect(industryFromDescription("Book publisher")).toBe("Media & Publishing");
    expect(industryFromDescription("Law firm")).toBe("Legal Services");
    expect(industryFromDescription("A venture capital firm specialising in biotechnology")).toBe("Finance & Banking");
    expect(industryFromDescription("Marketing and events communications agency specialising in Financial Services")).toBe("Business & Professional Services");
  });
  it("is left alone when it names two, or no business", () => {
    for (const text of ["Robotics and aviation", "Automation, infrastructure, digitalisation and energy", "A charitable foundation advancing healthcare", "Trade Association", "Local Authority"]) {
      expect(industryFromDescription(text), text).toBeNull();
    }
  });
  it("does not place a membership body by what its members do", async () => {
    expect((await labelDonor("Management Consultancies Association", { described: ["Management consultancy"] }, never)).tag).toBeUndefined();
  });
  it("labels a payer with no company record, and says whose words they are", async () => {
    const { tag } = await labelDonor("Hachette UK", { described: ["Publishing house"] }, never);
    expect(tag).toMatchObject({ sector: "Media & Publishing", source: "register-description", described: "Publishing house" });
  });
  it("is named as the source when the company's codes say nothing", async () => {
    const { tag } = await labelDonor("Acme Ltd", { described: ["Book publisher"] }, finds(company(["82990"])));
    expect(tag).toMatchObject({ sector: "Media & Publishing", source: "register-description", companyNumber: "01234567" });
  });
  it("does not make a business of a company limited by guarantee", async () => {
    const found = finds(company(["74909"], { type: "private-limited-guarant-nsc" }));
    expect((await labelDonor("Open Standards Ltd", { described: ["Retail banking standards"] }, found)).tag.sector).toBe("Other / Uncategorised");
  });
  it("gives nothing when it and the company's codes disagree", async () => {
    expect((await labelDonor("Acme Ltd", { described: ["Law firm"] }, finds(company(["41100"])))).tag.sector).toBe("Other / Uncategorised");
  });
});

describe("industries checked by hand", () => {
  it("each give a published account and a real industry", () => {
    for (const entry of CHECKED_BY_HAND) {
      expect(entry.evidence, entry.name).toMatch(/^https:\/\//);
      expect(INDUSTRIES, entry.name).toContain(entry.sector);
    }
  });
  it("are found by company number, or by the whole name", async () => {
    expect((await labelDonor("BAT", { statuses: ["Company"], numbers: ["3407696"] }, never)).tag).toMatchObject({ sector: "Tobacco", source: "checked-by-hand", companyNumber: "03407696" });
    expect(checkedByHand("British American Tobacco plc")?.sector).toBe("Tobacco");
    expect(checkedByHand("British American Tobacco Pensioners Club")).toBeNull();
  });
});

// Every industry must be drawn, and set beside a committee and bills only where that is fair.
describe("the industries the pages know", () => {
  it("each have a colour, a committee and a bill area, except the very mixed one", () => {
    for (const industry of INDUSTRIES) {
      expect(readFileSync("frontend/src/lib/donorSectors.js", "utf8"), industry).toContain(`"${industry}":`);
      const mixed = industry === "Business & Professional Services";
      expect(Boolean(sectorToCommittee(industry)), industry).toBe(!mixed);
      expect(Boolean(sectorToBillCategory(industry)), industry).toBe(!mixed);
    }
  });
});

describe("every donor once", () => {
  it("joins the spellings, leaves public money and payment lines out, and takes payers named in the register", () => {
    const keyOf = (n) => n.toLowerCase().replace(/ (ltd|limited)$/, "");
    const donors = everyDonor([{ donor_name: "Acme Ltd" }, { donor_name: "Payment received on 3 May 2026" }], [{ donor_name: "ACME Limited" }, { donor_name: "Acme Ltd" }, { donor_name: "House of Commons", donor_status: "Public Fund" }], keyOf, ["Hachette UK"]);
    expect(donors.map((d) => d.name)).toEqual(["Acme Ltd", "Hachette UK"]);
  });
});

// The labels the site is showing now, checked against the rules every time the tests run.
describe("the saved labels", () => {
  const labels = Object.entries(JSON.parse(readFileSync("frontend/src/data/donorSectors.json", "utf8")));

  it("use only industries the pages know", () => {
    expect(labels.filter(([, tag]) => tag.sector !== "Other / Uncategorised" && !INDUSTRIES.includes(tag.sector)).map(([name]) => name)).toEqual([]);
  });

  it("never rest on a code that says nothing, or on a company limited by guarantee", () => {
    expect(labels.filter(([, tag]) => tag.sector !== "Other / Uncategorised" && !stillAllowed(tag)).map(([name]) => name)).toEqual([]);
    expect(labels.filter(([, tag]) => tag.sector !== "Other / Uncategorised" && tag.source.startsWith("companies-house") && VAGUE_CODES.has(tag.sicCode)).map(([name]) => name)).toEqual([]);
  });

  it("do not call the Police Federation a trade union", () => {
    expect(labels.filter(([name, tag]) => /police federation/i.test(name) && tag.sector === "Trade Unions")).toEqual([]);
  });
});
