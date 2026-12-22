import { describe, it, expect } from "vitest";
import { progressOf, PATHS } from "./proposals";
import { PROPOSALS, PLAN, CHECKED } from "../data/proposals";
import { GOVERNMENTS } from "../data/governments";
import { SECTORS } from "./sectors";

const senate = PROPOSALS.find((p) => p.id === "senate");
const since = PLAN.announced;
const bill = (over) => ({ short_title: "Senate of the Nations and Regions Bill", sponsoring_department: "Cabinet Office", current_stage: "2nd reading", current_house: "Commons", last_updated: "2027-03-01", source_url: "https://bills.parliament.uk/x", is_act: false, ...over });

describe("how far a proposal has got", () => {
  it("is only announced until a record says more", () => {
    expect(progressOf(senate, { since })).toMatchObject({ at: 0, note: "" });
  });
  it("moves on for a government bill, and on again when it is law", () => {
    expect(progressOf(senate, { since, bills: [bill()] })).toMatchObject({ at: 2, note: "Senate of the Nations and Regions Bill: 2nd reading, Commons" });
    expect(progressOf(senate, { since, bills: [bill(), bill({ is_act: true, short_title: "Senate Act 2028" })] }).at).toBe(3);
  });
  it("is not moved by a backbencher’s bill, a bill from before the announcement, or one that was defeated", () => {
    const not = [bill({ sponsoring_department: null }), bill({ short_title: "House of Lords (Elected Senate) Bill", last_updated: "2023-11-01" }), bill({ is_defeated: true }), bill({ short_title: "House of Lords (Hereditary Peers) Act 2026", is_act: true })];
    expect(progressOf(senate, { since, bills: not }).at).toBe(0);
  });
  it("counts a consultation opened since the announcement", () => {
    const consultation = { title: "A Senate of the Nations and Regions", url: "https://www.gov.uk/c", published: "2027-01-10" };
    expect(progressOf(senate, { since, consultations: [consultation] })).toMatchObject({ at: 1, link: "https://www.gov.uk/c" });
    expect(progressOf(senate, { since, consultations: [{ ...consultation, published: "2026-01-10" }] }).at).toBe(0);
  });
  it("says so once a promised start is in the past, and never claims it happened", () => {
    const rail = PROPOSALS.find((p) => p.id === "rail");
    expect(progressOf(rail, { since, today: new Date("2027-12-01") }).overdue).toBe(false);
    expect(progressOf(rail, { since, today: new Date("2028-01-02") })).toMatchObject({ overdue: true, at: 0 });
  });
});

describe("the list itself", () => {
  it("is filled in properly", () => {
    expect(CHECKED).toMatch(/^\d{1,2} [A-Z][a-z]+ \d{4}$/);
    expect(GOVERNMENTS.map((g) => g.id)).toContain(PLAN.government);
    expect(new Set(PROPOSALS.map((p) => p.id)).size).toBe(PROPOSALS.length);
    for (const p of PROPOSALS) {
      expect(PATHS[p.path], p.id).toBeTruthy();
      expect(SECTORS.map((s) => s.key), p.id).toContain(p.sector);
      expect(p.title && p.what && p.when && p.page && p.pageName, p.id).toBeTruthy();
      if (p.path === "law") expect(p.bill, p.id).toBeInstanceOf(RegExp);
    }
  });
});
