import { describe, it, expect } from "vitest";
import { holdingAbout } from "./holdingAbout";
import saved from "../data/holdingCompanies.json";
import codes from "../data/sicCodes.json";

describe("holdingAbout", () => {
  it("gives the register's words and the company's filing, each with its source", () => {
    const parts = holdingAbout({ said: "heatpump experts.", record: { made: "2018-03-01", codes: ["43220"] } }, { 43220: "Plumbing, heat and air-conditioning installation" });
    expect(parts.map((p) => p.text)).toEqual([
      "The entry on the register describes it as “Heatpump experts”.",
      "A company on the Companies House register since March 2018. The business it has on file: plumbing, heat and air-conditioning installation.",
    ]);
    expect(parts.every((p) => p.from)).toBe(true);
  });
  it("says nothing when no source does", () => {
    expect(holdingAbout({ said: "  ", record: { seen: "2026-12-24" } })).toEqual([]);
  });
  it("has the words for every business code on file", () => {
    for (const [key, r] of Object.entries(saved.companies)) for (const code of r.codes ?? []) expect(codes[code] ?? (code === "99999" || code === "74990"), `${key} ${code}`).toBeTruthy();
  });
});
