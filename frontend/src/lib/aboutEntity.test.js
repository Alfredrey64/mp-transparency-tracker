import { describe, expect, it } from "vitest";
import { aboutEntity, howLabelled, isGovernmentBody } from "./aboutEntity";

describe("howLabelled", () => {
  it("says where an industry came from, in words a reader can check", () => {
    expect(howLabelled({ source: "companies-house-crn", companyName: "ACME LTD", companyNumber: "01234567" })).toContain("number 01234567");
    expect(howLabelled({ source: "checked-by-hand" })).toMatch(/checked by hand/i);
    expect(howLabelled({ source: "register-description", described: "Media production" })).toContain("Media production");
    expect(howLabelled(null)).toBeNull();
  });
});

describe("aboutEntity", () => {
  it("gives a donor on file its industry, the way it was decided and a Companies House link", () => {
    const a = aboutEntity("Co-operative Group Ltd");
    expect(a.industry).toBe("Retail & Wholesale");
    expect(a.label).toBeTruthy();
    expect(a.links.some((l) => l.href.includes("company-information.service.gov.uk") || l.href.includes("wikipedia.org"))).toBe(true);
  });

  it("uses a hand-written profile, with its source, for the people who have one", () => {
    const a = aboutEntity("Christopher Harborne");
    expect(a.blurb).toMatch(/aviation/);
    expect(a.links[0].href).toMatch(/^https:\/\/en\.wikipedia\.org/);
  });

  it("places a held company by what the register says it does", () => {
    const a = aboutEntity("Unilever plc", { kind: "company", description: "multinational consumer goods company" });
    expect(a.industry).not.toBeNull();
    expect(a.label).toMatch(/register says|name/);
  });

  it("shows no industry, rather than a guess, for a name it knows nothing about", () => {
    const a = aboutEntity("Zzyzx Unknown Holdings", { kind: "company" });
    expect(a.industry).toBeNull();
    expect(a.unplaced).toBe(true);
    expect(a.blurb).toBeNull();
  });

  it("says a government body is not a business", () => {
    expect(isGovernmentBody("Defence and Home Affairs Division, Prime Minister's Office, Republic of Mauritius")).toBe(true);
    expect(isGovernmentBody("Mauritius Telecom Ltd")).toBe(false);
    const a = aboutEntity("Defence and Home Affairs Division, Prime Minister's Office, Republic of Mauritius");
    expect(a.government).toBe(true);
    expect(a.industry).toBeNull();
  });
});
