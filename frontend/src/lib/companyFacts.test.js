import { describe, it, expect } from "vitest";
import { companyFacts } from "./companyFacts";

const today = new Date("2026-12-30T12:00:00Z");

describe("companyFacts", () => {
  it("says how old a company is, its kind, its accounts and its former name", () => {
    const facts = companyFacts({ made: "2016-03-18", type: "ltd", accounts: ["micro-entity", "2026-03-31"], was: [["OLD NAME LTD", "2019-05-01"]] }, today);
    expect(facts.map((f) => f.label)).toEqual(["Registered", "Kind of company", "Latest accounts filed as", "Used to be called"]);
    expect(facts[0].note).toBe("10 years old.");
    expect(facts[2].note).toBe("The smallest size of company. For the year to 31 March 2026.");
  });
  it("counts a birthday only once it has passed", () => {
    expect(companyFacts({ made: "2025-12-31" }, today)[0].note).toBe("Less than a year old.");
  });
  it("leaves out what it does not know", () => {
    expect(companyFacts({ made: "2016-03-18", type: "something-new", accounts: ["other", "2026-01-01"] }, today)).toHaveLength(1);
    expect(companyFacts(undefined)).toEqual([]);
  });
});
