import { describe, it, expect } from "vitest";
import { sectorOf, sectorsIn, SECTORS, NO_SECTOR } from "./sectors";
import { committeeColour } from "./committeeColour";

describe("subject groups", () => {
  it("sorts real titles from the calendar into the group a reader would expect", () => {
    expect(sectorOf({ title: "Health and Social Care (including Topical Questions)" }).key).toBe("health");
    expect(sectorOf({ title: "Armed Forces Bill" }).key).toBe("defence");
    expect(sectorOf({ title: "Finance Bill" }).key).toBe("economy");
    expect(sectorOf({ title: "Railway infrastructure in the South West" }).key).toBe("transport");
    expect(sectorOf({ title: "Government support for upland farming" }).key).toBe("environment");
    expect(sectorOf({ title: "Home Office (including Topical Questions)" }).key).toBe("justice");
    expect(sectorOf({ title: "Northern Ireland" }).key).toBe("nations");
    expect(sectorOf({ title: "Highlighting technical education in secondary schools" }).key).toBe("learning");
  });

  it("reads the inquiry of a committee when its name alone does not say", () => {
    expect(sectorOf({ title: "Liaison Committee", about: "Health and care workforce" }).key).toBe("health");
  });

  it("leaves a title that fits nothing unsorted, and ignores housekeeping words", () => {
    expect(sectorOf({ title: "Prime Minister's Questions" })).toBe(NO_SECTOR);
    expect(sectorOf({ title: "Third Delegated Legislation Committee" })).toBe(NO_SECTOR);
    expect(sectorOf({ title: "Backbench Business Committee", about: "Proposals for backbench debates" })).toBe(NO_SECTOR);
    expect(sectorOf({})).toBe(NO_SECTOR);
    expect(sectorOf({ title: 42 })).toBe(NO_SECTOR);
  });

  it("uses the same colours as the committee reports", () => {
    const colours = new Set(SECTORS.map((s) => s.colour));
    for (const name of ["Treasury Committee", "Health and Social Care Committee", "Transport Committee", "Defence Committee", "Justice Committee", "Education Committee", "Scottish Affairs Committee", "Environmental Audit Committee"]) {
      expect(colours.has(committeeColour(name))).toBe(true);
    }
  });

  it("counts the groups that appear, in a steady order", () => {
    const rows = sectorsIn([{ title: "Health Bill" }, { title: "Finance Bill" }, { title: "Health Committee" }, { title: "Prime Minister's Questions" }]);
    expect(rows.map((r) => `${r.key}:${r.n}`)).toEqual(["health:2", "economy:1", "other:1"]);
  });
});

// Real titles from Parliament, each of which was once sorted wrongly or not at all. Add any new mistake here.
describe("real titles", () => {
  const CASES = {
    economy: ["Hospitality (Value Added Tax) Bill", "Non-Domestic Rating (Retail, Hospitality and Leisure) Bill", "Domestic Energy (Value Added Tax) Bill", "Co-operative Capital Bill", "Electronic Commerce Agreement"],
    learning: ["Artificial Intelligence (Consent and Misuse) Bill", "Safety of Nurseries (CCTV) Bill", "Pressure on school SEND budgets.", "University international student sponsor licences", "School Accountability", "Student Finance (Review) Bill", "4G and 5G licences and mobile service quality", "Multi-Academy Trusts (Governance) Bill"],
    justice: ["Child-like Sexual Abuse Dolls (Offences) Bill", "Members of Parliament (Prohibition of Second Jobs) (Motion) Bill", "Removal of Peerages Bill", "Anonymity of Suspects Bill"],
    environment: ["Chalk Streams (UNESCO Natural World Heritage Site) Bill", "Chalk Streams (Sewerage Investment) Bill", "Heritage Trees Bill", "Dangerous Dogs Act 1991 (Amendment) Bill", "Wet Wipes (Labelling, Sale and Marketing) Bill"],
    transport: ["Rural Public Transport Bill", "Highways (Financing) Bill", "E-Scooters (Safety and Sale) Bill", "Short-term Let Accommodation Bill"],
    health: ["Registration of Stillbirths (England and Wales) Bill", "Terminally Ill Adults (End of Life) Bill", "Management of Basildon University Hospital"],
    defence: ["Genocide Determination Bill", "British Sovereignty Protection (Chagos Islands) Bill"],
  };
  for (const [key, titles] of Object.entries(CASES)) {
    it.each(titles)(`sorts "%s" as ${key}`, (title) => {
      expect(sectorOf({ title }).key).toBe(key);
    });
  }
});
