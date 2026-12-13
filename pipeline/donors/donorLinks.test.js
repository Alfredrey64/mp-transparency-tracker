import { describe, it, expect } from "vitest";
import { buildDonorLinks, alike } from "./donorLinks.js";

const co = (name, companyNumber) => ({ name, companyNumber });
const person = (name) => ({ name, individual: true });

describe("links from the registers themselves", () => {
  it("joins spellings sharing a company number when they look like one body", () => {
    const links = buildDonorLinks([co("Silverstone Circuits Ltd", "00882843"), co("Silverstone Circuits Ltd", "882843"), co("Silverstone", "882843")]);
    expect(links.silverstone).toBe("silverstone circuits");
  });
  it("does not trust a number alone, since the register sometimes holds the wrong one", () => {
    expect(buildDonorLinks([co("Adam Smith", "09657651"), co("Providencia Investments Ltd", "09657651")])).toEqual({});
    expect(alike("liberals and democrats for nature and climate change", "social change nest")).toBe(false);
    expect(alike("lner", "london north eastern railway")).toBe(true);
  });
  it("points a person's full name at first name and surname", () => {
    expect(buildDonorLinks([person("Michael Anthony Ashcroft")])["michael anthony ashcroft"]).toBe("michael ashcroft");
  });
  it("keeps two people with different middle initials apart", () => {
    const links = buildDonorLinks([person("Hilary A Stone"), person("Hilary J Stone")]);
    expect(links["hilary a stone"]).toBe("hilary a stone");
    expect(links["hilary j stone"]).toBe("hilary j stone");
  });
});
