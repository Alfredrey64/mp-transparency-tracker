import { describe, expect, it } from "vitest";
import { otherSide, treatyPlain } from "./treatyPlain";
import treaties from "../data/treaties.json";

const t = (title) => ({ id: "new", title });
const lead = "Agreement, done at London on 1 May 2027, between the Government of the United Kingdom of Great Britain and Northern Ireland and the Government of ";

describe("treatyPlain", () => {
  it("names the other country when the title does", () => {
    expect(otherSide(`${lead}the Republic of Chile concerning Air Services`)).toBe("Chile");
    expect(otherSide(`${lead}the United States of America on Air Services`)).toBe("the United States");
    expect(otherSide(`${lead}the Hellenic Republic concerning Air Services`)).toBe("Greece");
  });

  it("explains a new treaty of a common kind from its title", () => {
    expect(treatyPlain(t(`${lead}the Republic of Chile concerning Air Services`))).toBe("Lets airlines fly between the UK and Chile, on agreed terms.");
  });

  it("says nothing about a kind it does not know", () => {
    expect(treatyPlain(t("Convention on the Protection of Something New"))).toBeNull();
  });

  it("has a line for almost every treaty on file", () => {
    const without = treaties.treaties.filter((x) => !treatyPlain(x));
    expect(without.length).toBeLessThanOrEqual(treaties.treaties.length / 4);
  });
});
