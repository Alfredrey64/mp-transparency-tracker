import { describe, it, expect } from "vitest";
import {
  looksLikeIndividual,
  matchesKnownUnion,
  matchesManualOverride,
  sicToSector,
  sameCompanyName,
  companyNumberOf,
  findCompany,
} from "./sectorTagging.js";

describe("looksLikeIndividual", () => {
  it("flags a name with a personal title", () => {
    expect(looksLikeIndividual("Mr John Smith")).toBe(true);
    expect(looksLikeIndividual("Dame Judi Example")).toBe(true);
  });

  it("does not flag an organisation with an org hint word", () => {
    expect(looksLikeIndividual("Green Man Festival Ltd")).toBe(false);
    expect(looksLikeIndividual("Arena Racing Company")).toBe(false);
  });

  it("does not flag a name starting with 'The'", () => {
    expect(looksLikeIndividual("The Football Association")).toBe(false);
  });

  it("flags a short, plain multi-word name with no org hint", () => {
    expect(looksLikeIndividual("Robert James Latham")).toBe(true);
  });
});

describe("matchesKnownUnion", () => {
  it("matches a known union by its own word", () => {
    expect(matchesKnownUnion("Unite the Union")).toBe(true);
    expect(matchesKnownUnion("GMB")).toBe(true);
  });

  // The actual bug this project shipped and fixed: a plain substring check
  // matched "neu" (National Education Union) inside "Neural", mistagging a
  // donor called "Neural Voice AI" as a trade union.
  it("does not match a short union abbreviation embedded inside an unrelated word", () => {
    expect(matchesKnownUnion("Neural Voice AI")).toBe(false);
  });

  it("does not match an unrelated donor name", () => {
    expect(matchesKnownUnion("Green Man Festival Ltd")).toBe(false);
  });
});

describe("matchesManualOverride", () => {
  it("matches the exact overridden name", () => {
    expect(matchesManualOverride("The Financial Times")?.sector).toBe("Media & Publishing");
  });

  it("does not match a similar but different name", () => {
    expect(matchesManualOverride("Financial Times Group Ltd")).toBeNull();
  });
});

describe("sicToSector", () => {
  it("returns null for a missing code", () => {
    expect(sicToSector(null)).toBeNull();
    expect(sicToSector("")).toBeNull();
  });

  // The actual bug this project shipped and fixed: Ecotricity (a renewable
  // energy company) files under the holding-company SIC code 70100, which
  // would otherwise land it in "Legal & Professional Services" since that
  // code range also covers real management-consultancy codes.
  it("returns 'Other / Uncategorised' for a shell/holding-company code rather than guessing", () => {
    expect(sicToSector("70100")).toBe("Other / Uncategorised");
    expect(sicToSector("64200")).toBe("Other / Uncategorised");
  });

  it("maps a real division range to its sector", () => {
    expect(sicToSector("62012")).toBe("Tech & Telecoms"); // div 62
    expect(sicToSector("64110")).toBe("Finance & Banking"); // div 64, not a shell code
    expect(sicToSector("86900")).toBe("Pharma & Healthcare");
  });

  it("falls back to 'Other / Uncategorised' for an unmapped division", () => {
    expect(sicToSector("99000")).toBe("Other / Uncategorised");
  });
});

describe("sameCompanyName", () => {
  it("looks past a company ending, 'the' and punctuation", () => {
    expect(sameCompanyName("The Green Man Festival", "GREEN MAN FESTIVAL LTD")).toBe(true);
  });
  // Each of these was once shown on the site under the wrong company's industry.
  it("does not accept a name that merely starts the same", () => {
    expect(sameCompanyName("Channel 4", "CHANNEL 44 LIMITED")).toBe(false);
    expect(sameCompanyName("Carlton Club", "CARLTON CLUBS LIMITED")).toBe(false);
    expect(sameCompanyName("The Football League Ltd", "THE FOOTBALL LEAGUE STORE LIMITED")).toBe(false);
    expect(sameCompanyName("The Football Association", "THE ARMY FOOTBALL ASSOCIATION")).toBe(false);
  });
});

describe("findCompany", () => {
  const profiles = { "01835199": { company_name: "INFORMA CONNECT HOLDINGS LIMITED" }, "00000042": { company_name: "SOMETHING ELSE ENTIRELY PLC" }, SC095000: { company_name: "NEW NAME PLC", previous_company_names: [{ name: "OLD NAME LTD" }] } };
  const profileOf = async (number) => profiles[number] ?? null;
  const search = async () => null;

  it("uses the register's company number when the names agree, including a former name", async () => {
    expect(await findCompany("Informa Connect Holdings Ltd", ["1835199"], { profileOf, search })).toMatchObject({ number: "01835199", byNumber: true });
    expect(await findCompany("Old Name", ["SC95000"], { profileOf, search })).toMatchObject({ number: "SC095000" });
  });
  it("does not trust a number that belongs to a different name", async () => {
    expect(await findCompany("Informa Connect", ["42"], { profileOf, search })).toBeNull();
  });
  it("writes numbers the way Companies House does", () => {
    expect(companyNumberOf("1835199")).toBe("01835199");
    expect(companyNumberOf("sc 95000")).toBe("SC095000");
    expect(companyNumberOf("charity no. 5")).toBeNull();
  });
});
