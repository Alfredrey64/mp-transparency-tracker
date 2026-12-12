import { describe, it, expect } from "vitest";
import { memberAreas, reasonsFor, areaOfIndustry } from "./interestFlags";

describe("areaOfIndustry", () => {
  it("maps an industry to the policy area of bills it touches", () => {
    expect(areaOfIndustry("Energy & Oil/Gas")).toBe("Environment & Energy");
    expect(areaOfIndustry("Finance & Banking")).toBe("Economy & Finance");
    expect(areaOfIndustry("Funds & private equity")).toBe("Economy & Finance");
    expect(areaOfIndustry("Pharma & Healthcare")).toBe("Health");
  });
  it("never flags an industry that is too broad, or unknown", () => {
    expect(areaOfIndustry("Retail & Wholesale")).toBeNull();
    expect(areaOfIndustry("Business & Professional Services")).toBeNull();
    expect(areaOfIndustry("Other / Uncategorised")).toBeNull();
    expect(areaOfIndustry(null)).toBeNull();
  });
});

describe("memberAreas", () => {
  const holdings = [
    { company: "Shell plc", description: "oil and gas", key: "shell" },
    { company: "Tesco plc", description: "supermarket", key: "tesco" },
    { company: "Piercontent Limited", description: "dormant", key: "piercontent" },
  ];
  const interests = [
    { category: "Shareholdings", donor_name: null, summary: "Shares in Barclays" },
    { category: "Employment and earnings - Ongoing paid employment", donor_name: "NHS golden jubilee", summary: "Agreement - £2,065.00" },
    { category: "Donations and other support (including loans) for activities as an MP", donor_name: "Allison Wren", summary: "Allison Wren - £5,000.00" },
    { category: "Land and property (within or outside the UK)", donor_name: null, summary: "Property in Wolverhampton" },
    { category: "Miscellaneous", donor_name: null, summary: "Chair of Trustees at Victoria Academies Trust - a Multi Academy Trust. This is an unpaid role." },
    { category: "Miscellaneous", donor_name: null, summary: "Vice President of the Local Government Association. This is an unpaid role." },
  ];
  const areas = memberAreas({ holdings, interests });

  it("places shares by the register's own description, and leaves broad or unknown companies out", () => {
    expect(reasonsFor(areas, "Environment & Energy").map((r) => r.line)).toEqual(["Shares in Shell plc"]);
    const everything = [...areas.values()].flat().map((r) => r.source);
    expect(everything).not.toContain("Tesco plc");
    expect(everything).not.toContain("Piercontent Limited");
  });
  it("uses the shareholdings file, not the register's shareholdings rows, for shares", () => {
    expect([...areas.values()].flat().some((r) => /Barclays/.test(r.source))).toBe(false);
  });
  it("raises a flag for paid work, property and other entries that name an industry", () => {
    expect(reasonsFor(areas, "Health").some((r) => r.kind === "work")).toBe(true);
    expect(reasonsFor(areas, "Housing & Communities").some((r) => r.kind === "property")).toBe(true);
    expect(reasonsFor(areas, "Education").some((r) => r.kind === "other")).toBe(true);
  });
  it("never guesses an industry for a person's name or an entry it cannot place", () => {
    const all = [...areas.values()].flat().map((r) => r.source);
    expect(all).not.toContain("Allison Wren");
    expect(all.some((s) => /Local Government Association/.test(s))).toBe(false);
  });
  it("reads a line with no payer only when it names a role, never a one-off payment for a speech or column", () => {
    const rows = ["Columnist, The Financial Times", "Payment received from The Public Interest Fellowship (of USA) for three speeches", "Member of arbitration tribunal in which one party is Republic of Trinidad and Tobago", "Non-executive Chairman and Director, ADM Energy plc (oil and gas investments)"].map((summary) => ({ category: "Employment and earnings", donor_name: null, summary }));
    const out = [...memberAreas({ interests: rows }).values()].flat().map((r) => r.source);
    expect(out).toEqual(["Non-executive Chairman and Director, ADM Energy plc (oil and gas investments)"]);
  });
  it("does not read a baby bank or food bank as a bank", () => {
    const rows = [{ category: "Miscellaneous", donor_name: null, summary: "Trustee of MammaKind - Baby Bank supporting families in south-east London. This is an unpaid role." }];
    expect(memberAreas({ interests: rows }).size).toBe(0);
  });
  it("shows a property entry in the register's own words", () => {
    const out = memberAreas({ interests: [{ category: "Land and property (within or outside the UK)", donor_name: null, summary: "Property in Wolverhampton" }] });
    expect(out.get("Housing & Communities")[0].line).toBe("Land or property: Property in Wolverhampton");
  });
  it("counts each reason once and returns nothing for an area with none", () => {
    const twice = memberAreas({ holdings: [holdings[0], holdings[0]], interests: [] });
    expect(reasonsFor(twice, "Environment & Energy")).toHaveLength(1);
    expect(reasonsFor(areas, "Defence")).toEqual([]);
    expect(reasonsFor(areas, null)).toEqual([]);
  });
});

describe("register lines that are not a stake", () => {
  const areasOf = (summary) => [...memberAreas({ interests: [{ category: "Miscellaneous", donor_name: null, summary }] }).keys()];
  it("sets aside a qualification no longer practised", () => {
    for (const line of ["Non-practising solicitor.", "Barrister, currently not practising.", "Solicitor (not practising)", "Non-practising solicitor in England and Wales; member of the Law Society of England and Wales."]) expect(areasOf(line), line).toEqual([]);
  });
  it("still reads someone who is practising", () => {
    expect(areasOf("Practising solicitor registered on the Solicitors Register.")).toContain("Justice & Home Affairs");
  });
  it("does not read the MPs' own pension board as a finance interest", () => {
    expect(areasOf("A Trustee of the Parliamentary Contributory Pension Fund. This is an unpaid role.")).toEqual([]);
  });
});

describe("lines with nothing current in them", () => {
  const flagged = (summary) => [...memberAreas({ interests: [{ category: "Miscellaneous", donor_name: null, summary }] }).keys()];
  it("sets aside dormant companies, resigned roles and money owed from an old job", () => {
    expect(flagged("Director, Goldcrest Properties Ltd (dormant company)")).toEqual([]);
    expect(flagged("Director, Crudd Investments Limited (investment company – dormant)")).toEqual([]);
    expect(flagged("Company Director, Seven Investments Ltd. I resigned as Director of Seven Investments Ltd on 7 August 2025.")).toEqual([]);
    expect(flagged("Payment of an amount owing from previous role as bank partner")).toEqual([]);
  });
  it("still reads a live role", () => {
    expect(flagged("Director, Goldcrest Properties Ltd")).not.toEqual([]);
    expect(flagged("Director, Dormant Assets Bank Ltd")).not.toEqual([]);
  });
  it("does not read help with research as a sign of an education business", () => {
    expect(flagged("The member receives research assistance from an employee of CARE")).toEqual([]);
  });
});
