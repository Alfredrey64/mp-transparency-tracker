import { describe, expect, it } from "vitest";
import { isoFromLong, parseLordsLine, lordsKind, isLordsShareCategory, commonsKind, companyKey, commonsHolding, lordsHoldings, buildFile, summarise } from "./shareholdings.js";

describe("isoFromLong", () => {
  it("reads a written date and refuses anything else", () => {
    expect(isoFromLong("24 November 2026")).toBe("2026-11-24");
    expect(isoFromLong("1 april 2026")).toBe("2026-04-01");
    expect(isoFromLong("31 Smarch 2026")).toBeNull();
    expect(isoFromLong("sometime")).toBeNull();
    expect(isoFromLong(null)).toBeNull();
  });
});

describe("parseLordsLine", () => {
  it("splits the company from what it does", () => {
    expect(parseLordsLine("Mind Gym plc (human capital and business services)")).toEqual({ name: "Mind Gym plc", description: "human capital and business services", ended: null });
    expect(parseLordsLine("Barclays ")).toEqual({ name: "Barclays", description: null, ended: null });
  });
  it("keeps a bracket that belongs to the name and takes the last one as the description", () => {
    const p = parseLordsLine("Havisham Associates Limited (formerly Huntswood Associates Limited) (holding company) (interest ceased 28 February 2026)");
    expect(p).toEqual({ name: "Havisham Associates Limited (formerly Huntswood Associates Limited)", description: "holding company", ended: "2026-02-28" });
  });
  it("reads the end of a holding, and says so when the date cannot be read", () => {
    expect(parseLordsLine("Sharetego (travel company) (interest ceased 24 November 2026)").ended).toBe("2026-11-24");
    expect(parseLordsLine("Faculty (ceased last year)").ended).toBe("unknown");
  });
  it("copes with nested brackets and a line that is only brackets", () => {
    expect(parseLordsLine("Firm (investment (UK) vehicle)")).toMatchObject({ name: "Firm", description: "investment (UK) vehicle" });
    expect(parseLordsLine("(blind trust)")).toMatchObject({ name: "(blind trust)", description: null });
  });
});

describe("kinds", () => {
  it("takes the Lords sub-letter and the Commons threshold from the register's own words", () => {
    expect(lordsKind("Category 2: Shareholdings etc. (b)")).toBe("b");
    expect(lordsKind("Category 2: Shareholdings etc.")).toBeNull();
    expect(isLordsShareCategory("Category 2: Shareholdings etc. (c)")).toBe(true);
    expect(isLordsShareCategory("Category 1: Remunerated employment etc.")).toBe(false);
    expect(commonsKind("(i) Shareholdings: over 15% of issued share capital")).toBe("15");
    expect(commonsKind("(ii) Other shareholdings, valued at more than £70,000")).toBe("70");
    expect(commonsKind(null)).toBeNull();
  });
});

describe("companyKey", () => {
  it("joins spellings of one company and keeps different ones apart", () => {
    expect(companyKey("Barclays PLC")).toBe(companyKey("Barclays"));
    expect(companyKey("The Berkeley Group Holdings plc")).toBe(companyKey("Berkeley"));
    expect(companyKey("Marks & Spencer Group plc")).toBe(companyKey("Marks and Spencer"));
    expect(companyKey("Lloyds Banking Group plc")).not.toBe(companyKey("Lloyds Pharmacy Ltd"));
    expect(companyKey("Ellipses (biotechnology)")).toBe("ellipses");
    expect(companyKey("Amazon.com Inc")).toBe(companyKey("Amazon"));
    expect(companyKey("")).toBe("");
  });
});

const commonsItem = (over = {}) => ({
  id: 1, registrationDate: "2026-10-19",
  member: { id: 4473, nameDisplayAs: "Louise Haigh", party: "Labour", memberFrom: "Sheffield Heeley" },
  fields: [
    { name: "OrganisationName", value: "Vivendi SE" }, { name: "OrganisationDescription", value: "" },
    { name: "ShareholdingThreshold", value: "(i) Shareholdings: over 15% of issued share capital" },
    { name: "EndDate", value: null }, { name: "HeldOnBehalfOf", value: "Jointly with my wife" },
  ],
  ...over,
});

describe("commonsHolding", () => {
  it("reads the register's own fields", () => {
    expect(commonsHolding(commonsItem())).toEqual({
      person: { id: 4473, name: "Louise Haigh", house: "C", party: "Labour", place: "Sheffield Heeley" },
      holding: { name: "Vivendi SE", description: null, kind: "15", ended: null, on: "2026-10-19", jointly: true },
    });
  });
  it("drops an entry with no company or no member", () => {
    expect(commonsHolding(commonsItem({ fields: [] }))).toBeNull();
    expect(commonsHolding(commonsItem({ member: null }))).toBeNull();
  });
});

describe("lordsHoldings", () => {
  const registered = [
    { name: "Category 1: Remunerated employment etc.", interests: [{ interest: "Adviser, Acme", createdWhen: "2020-01-01T00:00:00" }] },
    { name: "Category 2: Shareholdings etc. (b)", interests: [
      { interest: "Standard Chartered plc (banking)", lastAmendedWhen: "2026-04-05T00:00:00" },
      { interest: "Old Co (interest ceased 1 April 2026)", createdWhen: "2019-02-03T10:00:00" },
      { interest: "Removed Co", deletedWhen: "2026-01-01T00:00:00" },
    ] },
    { name: "Category 2: Shareholdings etc. (d)", interests: [{ interest: "Capitaland Bond", createdWhen: "2021-06-01T00:00:00" }] },
    { name: "Nil", interests: [{ interest: "No registrable interests" }] },
  ];
  it("keeps only the share categories, skips deleted lines and carries the sub-letter", () => {
    const rows = lordsHoldings(registered);
    expect(rows.map((r) => [r.name, r.kind, r.ended])).toEqual([["Standard Chartered plc", "b", null], ["Old Co", "b", "2026-04-01"], ["Capitaland Bond", "d", null]]);
    expect(rows[0].on).toBe("2026-04-05");
    expect(lordsHoldings(null)).toEqual([]);
  });
});

describe("buildFile and summarise", () => {
  const commons = [commonsHolding(commonsItem()), commonsHolding(commonsItem({ id: 2, fields: [{ name: "OrganisationName", value: "Barclays plc" }, { name: "EndDate", value: "2026-08-11" }] }))];
  const lords = [{ person: { id: 631, name: "Baroness Adams", house: "L", party: "Labour", place: "Life peer" }, items: [{ name: "Barclays", description: null, kind: "b", ended: null, on: "2026-04-05" }] }];
  const file = buildFile({ commons, lords, fetchedAt: "2026-12-10T00:00:00Z", members: { C: 650, L: 811 } });
  it("lists each person once and sorts the holdings by company", () => {
    expect(file.people.map((p) => p[0])).toEqual(["Louise Haigh", "Baroness Adams"]);
    expect(file.holdings.map((h) => h[1])).toEqual(["Barclays", "Barclays plc", "Vivendi SE"]);
    expect(file.holdings.every((h) => h.length === file.holdingColumns.length)).toBe(true);
    expect(file.people.every((p) => p.length === file.peopleColumns.length)).toBe(true);
  });
  it("records how many members there are, for the page to set the counts against", () => {
    expect(file.members).toEqual({ C: 650, L: 811 });
  });
  it("counts current holdings and joins one company's spellings", () => {
    expect(summarise(file)).toEqual({ entries: 3, current: 2, commonsMembers: 1, lordsMembers: 1, companies: 2 });
  });
});
