import { describe, it, expect } from "vitest";
import { chainFrom, howHeld, tidyName, controlChanges } from "./companyChain";
import register from "../data/companyRegister.json";
import { PUBLISHERS } from "../data/outletCompanies";
import { SOURCES } from "./newsFeeds";

describe("the chain of companies behind an outlet", () => {
  it("puts capitals right without losing initials", () => {
    expect(tidyName("GUARDIAN NEWS & MEDIA (HOLDINGS) LIMITED")).toBe("Guardian News & Media (Holdings) Limited");
    expect(tidyName("News Corp Uk & Ireland Limited")).toBe("News Corp UK & Ireland Limited");
    expect(tidyName("DAILY MAIL AND GENERAL TRUST P L C")).toContain("Daily Mail and General Trust");
  });

  it("says what a holding amounts to", () => {
    expect(howHeld({ shares: "75", votes: "75", board: true })).toBe("75% or more of the shares and votes, can appoint or remove directors");
    expect(howHeld({ shares: "25", votes: "75" })).toBe("a quarter to a half of the shares, 75% or more of the votes");
  });

  it("follows a company named without its number, and does not go round in circles", () => {
    const companies = { 1: { name: "A LIMITED", controllers: [{ name: "B Ltd", shares: "75" }] }, 2: { name: "B LIMITED", controllers: [{ name: "A Limited", number: "1" }] } };
    expect(chainFrom(companies, "1").map((c) => c.name)).toEqual(["A Limited", "B Limited"]);
  });

  it("only joins a card to the one above when that one names it", () => {
    const companies = { 1: { name: "A", controllers: [{ name: "B", number: "2" }, { name: "C", number: "3" }] }, 2: { name: "B", controllers: [] }, 3: { name: "C", controllers: [] } };
    expect(chainFrom(companies, "1").map((c) => c.joined)).toEqual([false, true, false]);
  });

  it("has a saved company for every publisher listed, each for a real outlet", () => {
    const keys = new Set(SOURCES.map((s) => s.key));
    for (const [outlet, number] of Object.entries(PUBLISHERS)) {
      expect(keys.has(outlet), outlet).toBe(true);
      expect(chainFrom(register.companies, number).length, outlet).toBeGreaterThan(0);
    }
  });
});

describe("noticing a change of control", () => {
  const companies = { 1: { name: "PAPER LTD", controllers: [{ name: "Holdings Limited", number: "2", shares: "75" }] }, 2: { name: "HOLDINGS LIMITED", controllers: [{ name: "Ms New Owner", shares: "75" }] } };

  it("says nothing while the register names who it named when last checked", () => {
    expect(controlChanges({ paper: "1" }, companies, { paper: ["Holdings Ltd", "Ms New Owner"] })).toEqual([]);
  });

  it("says who has arrived and who has gone, anywhere up the chain", () => {
    const [found] = controlChanges({ paper: "1" }, companies, { paper: ["Holdings Limited", "Mr Old Owner"] });
    expect(found.problem).toContain("now names Ms New Owner");
    expect(found.problem).toContain("no longer names Mr Old Owner");
  });
});
