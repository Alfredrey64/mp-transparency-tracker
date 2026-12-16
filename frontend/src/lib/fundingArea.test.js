import { describe, it, expect } from "vitest";
import { areaFundingCards, bandDFor, healthBoardName } from "./fundingArea";

const tax = { year: 2026, rows: [["Adur", "SD", [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 2000], "E07000223"], ["Bath", "UA", [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1800], "E06000022"], ["Leeds", "MD", [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2200], "E08000035"]] };

describe("bandDFor", () => {
  it("finds the bill by council code and compares it with the middle council", () => {
    const b = bandDFor(tax, "E07000223");
    expect(b).toMatchObject({ name: "Adur", last: 2000, before: 12, middle: 2000, year: 2026 });
  });
  it("gives nothing for a council outside England", () => {
    expect(bandDFor(tax, "S12000033")).toBeNull();
  });
});

describe("healthBoardName", () => {
  it("uses the local health board in Wales and Scotland only", () => {
    expect(healthBoardName({ country: "Wales", nhs_ha: "Cardiff and Vale University Health Board" })).toBe("Cardiff and Vale University Health Board");
    expect(healthBoardName({ country: "Scotland", nhs_ha: "Lothian" })).toBe("NHS Lothian");
    expect(healthBoardName({ country: "Northern Ireland", nhs_ha: "Health & Social Care Board" })).toBeNull();
    expect(healthBoardName({ country: "England", nhs_ha: "London" })).toBeNull();
  });
});

describe("areaFundingCards", () => {
  const police = { force: "Sussex Police", kind: "commissioner", person: { name: "A. Person" } };
  it("gives an English postcode its council, NHS board, police, schools and roads", () => {
    const cards = areaFundingCards({ r: { country: "England", admin_district: "Adur", admin_county: "West Sussex", icb: "NHS Sussex Integrated Care Board", codes: { admin_district: "E07000223" } }, police, mayor: null, tax });
    expect(cards.map((c) => c.key)).toEqual(["council", "nhs", "police", "schools", "roads"]);
    expect(cards[0].name).toBe("Adur and West Sussex");
    expect(cards[0].fig.value).toBe("£2,000");
    expect(cards[1].name).toBe("NHS Sussex Integrated Care Board");
    expect(cards[2].text).toContain("A. Person");
  });
  it("sends a Scottish postcode to the Scottish Government and gives no English council tax figure", () => {
    const cards = areaFundingCards({ r: { country: "Scotland", admin_district: "Aberdeen City", admin_county: null, nhs_ha: "Grampian", codes: { admin_district: "S12000033" } }, police: { force: "Police Scotland", kind: "scotland" }, mayor: null, tax });
    expect(cards.find((c) => c.key === "nhs").name).toBe("NHS Grampian");
    expect(cards.find((c) => c.key === "police").text).not.toContain("Home Office grant plus");
    expect(cards[0].fig).toBeUndefined();
    expect(cards.find((c) => c.key === "gov").name).toBe("The Scottish Government");
  });
});
