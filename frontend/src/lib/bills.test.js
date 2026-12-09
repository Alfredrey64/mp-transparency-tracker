import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import { categoriseBill, isGovernmentBill, matchBillForVote, BILL_CATEGORIES } from "./bills.js";

describe("categoriseBill", () => {
  it("maps a known sponsoring department to its category", () => {
    expect(categoriseBill({ sponsoring_department: "Department of Health and Social Care" }).label).toBe("Health");
    expect(categoriseBill({ sponsoring_department: "HM Treasury" }).label).toBe("Economy & Finance");
  });

  it("follows the departments' current names", () => {
    expect(categoriseBill({ sponsoring_department: "Department for Business, Innovation, Science and Trade" }).label).toBe("Economy & Finance");
    expect(categoriseBill({ sponsoring_department: "Department for Digital, Culture, Media and Sport" }).label).toBe("Culture & Media");
    expect(categoriseBill({ sponsoring_department: "Department for Science, Innovation and Technology" }).label).toBe("Science & Tech");
  });

  it("matches case-insensitively", () => {
    expect(categoriseBill({ sponsoring_department: "department of health and social care" }).label).toBe("Health");
  });

  it("falls back to General for an unmapped or missing department", () => {
    expect(categoriseBill({ sponsoring_department: "Some Unrecognised Department" }).label).toBe("General");
    expect(categoriseBill({}).label).toBe("General");
  });

  it("every declared category has a distinct label and color", () => {
    const labels = BILL_CATEGORIES.map((c) => c.label);
    const colors = BILL_CATEGORIES.map((c) => c.color);
    expect(new Set(labels).size).toBe(labels.length);
    expect(new Set(colors).size).toBe(colors.length);
  });
});

describe("matchBillForVote", () => {
  const bills = [
    { id: 1, short_title: "Finance Bill" },
    { id: 2, short_title: "Health Bill" },
  ];

  it("matches a division title that starts with the bill's short title", () => {
    expect(matchBillForVote("Finance Bill: Third Reading", bills)?.id).toBe(1);
  });

  it("does not match a title that merely contains the short title elsewhere", () => {
    expect(matchBillForVote("New Finance Bill: Third Reading", bills)).toBeNull();
  });

  it("returns null when no bill's short title prefixes the vote title", () => {
    expect(matchBillForVote("Unrelated Motion", bills)).toBeNull();
  });
});

describe("every bill checked by hand", () => {
  const reviewed = Object.entries(JSON.parse(readFileSync("scripts/reviewed-bills.json", "utf8")));

  it("is still sorted as it was checked, from its title alone", () => {
    const moved = reviewed.filter(([title, label]) => categoriseBill({ short_title: `${title} Bill` }).label !== label)
      .map(([title, label]) => `${title}: ${categoriseBill({ short_title: title }).label}, checked as ${label}`);
    expect(moved).toEqual([]);
  });

  it("uses only subjects the pages can draw", () => {
    const known = [...BILL_CATEGORIES.map((c) => c.label), "General"];
    expect(reviewed.filter(([, label]) => !known.includes(label))).toEqual([]);
    const icons = readFileSync("src/components/VotingRecords.jsx", "utf8");
    for (const label of known) expect(icons, label).toMatch(new RegExp(`["{ ]${label.replace(/&/g, "&")}"?: Icon`));
  });
});

describe("a bill through its life", () => {
  it("keeps one subject when it is renamed an Act, numbered or sent to the Lords", () => {
    for (const title of ["Royal Albert Hall Bill [HL]", "Royal Albert Hall Act 2027", "Royal Albert Hall Bill (No. 2)"]) {
      expect(categoriseBill({ short_title: title }).label, title).toBe("Culture & Media");
    }
  });
  it("goes by what it is about when the department that brings it deals with something else", () => {
    expect(categoriseBill({ short_title: "Representation of the People Bill", sponsoring_department: "Ministry of Housing, Communities and Local Government" }).label).toBe("Politics & Government");
  });
  it("is left General when nothing in it says", () => {
    expect(categoriseBill({ short_title: "Fireworks Bill" }).label).toBe("General");
  });
  it("counts as a government bill only with a department", () => {
    expect(isGovernmentBill({ sponsoring_department: "HM Treasury" })).toBe(true);
    expect(isGovernmentBill({ sponsoring_department: null })).toBe(false);
  });
});
