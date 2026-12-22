import { describe, it, expect } from "vitest";
import { plainPurpose, billStem, pickBill, committeeRecord, dueNames } from "./committeeAbout.js";

describe("plainPurpose", () => {
  it("keeps the statement and drops a paragraph that is only a headline link", () => {
    const html = '<p>The Committee considers statutory instruments.</p>\r\n<p><strong><a href="x">Scrutiny during the pandemic</a></strong></p>';
    expect(plainPurpose(html)).toBe("The Committee considers statutory instruments.");
  });
  it("stops at the end of a sentence", () => {
    expect(plainPurpose("<p>One short sentence. Another one that runs on for far longer than there is room for.</p>", 40)).toBe("One short sentence.");
  });
  it("leaves off an invitation to follow the committee", () => expect(plainPurpose("<p>It examines the Treasury. Follow us on social media: X.</p>")).toBe("It examines the Treasury."));
  it("returns nothing when there is nothing", () => expect(plainPurpose(null)).toBe(null));
});

describe("billStem", () => {
  it("finds the bill a committee was for", () => {
    expect(billStem("Middle Level Bill Committee")).toBe("Middle Level Bill");
    expect(billStem("Animal Welfare (Sentience) Bill [HL]")).toBe("Animal Welfare (Sentience) Bill");
    expect(billStem("British Sign Language Bill")).toBe("British Sign Language Bill");
    expect(billStem("Sentencing (Pre-consolidation Amendments) Bill [HL] Special Public Bill Committee")).toBe("Sentencing (Pre-consolidation Amendments) Bill");
  });
  it("leaves drafts, sub-committees and ordinary committees alone", () => {
    expect(billStem("Draft Bribery Bill (Joint Committee)")).toBe(null);
    expect(billStem("Finance Bill Sub-Committee")).toBe(null);
    expect(billStem("Treasury Committee")).toBe(null);
  });
});

describe("pickBill", () => {
  const act = { billId: 1, shortTitle: "Middle Level Act 2018" };
  it("matches a bill that has since become an Act", () => expect(pickBill("Middle Level Bill", [act])).toBe(act));
  it("says nothing when two bills share the name", () => expect(pickBill("Finance Bill", [{ shortTitle: "Finance Bill" }, { shortTitle: "Finance Act 2019" }])).toBe(null));
});

describe("committeeRecord", () => {
  it("keeps what the pop-up shows", () => {
    const r = committeeRecord({ id: 392, house: "Lords", category: { name: "Select" }, committeeTypes: [{ name: "x" }], startDate: "2018-06-04T00:00:00", endDate: "2018-07-12T00:00:00" }, { purpose: null }, { billId: 1928, shortTitle: "Middle Level Act 2018", billTypeId: 6, longTitle: "A Bill to amend." }, "2026-12-22");
    expect(r).toMatchObject({ id: 392, from: "2018-06-04", to: "2018-07-12", purpose: null, bill: { id: 1928, type: 6, long: "A Bill to amend." } });
  });
});

describe("dueNames", () => {
  it("reads new names, and old ones again after three months", () => {
    const previous = { a: { checked: "2026-12-01" }, b: { checked: "2026-08-01" } };
    expect(dueNames(["a", "b", "c"], previous, "2026-12-22")).toEqual(["c", "b"]);
  });
});
