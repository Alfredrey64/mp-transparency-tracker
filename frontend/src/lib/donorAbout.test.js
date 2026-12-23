import { describe, expect, it } from "vitest";
import { donorAbout } from "./donorAbout";
import records from "../data/companyRecords.json";
import codes from "../data/sicCodes.json";

const data = { records, codes };

describe("donorAbout", () => {
  it("says what a company has on file at Companies House", () => {
    const a = donorAbout({ name: "J C Bamford Excavators Ltd", status: "Company", number: "561597" }, data);
    expect(a.text).toBe("A company on the Companies House register since February 1956. The business it has on file: manufacture of earthmoving equipment.");
    expect(a.from).toContain("Companies House");
    expect(donorAbout({ name: "X", status: "Company", number: "SC570493" }, data).text).toContain("dormant");
    expect(donorAbout({ name: "X", status: "Company", number: "16359847" }, data).text).toContain("strike it off");
  });
  it("has the words for every business code on file", () => {
    for (const [number, r] of Object.entries(records)) for (const code of r.codes ?? []) expect(codes[code], `${number} ${code}`).toBeTruthy();
  });
  it("reads a council group from its name, and otherwise only says what the register's type means", () => {
    expect(donorAbout({ name: "Lambeth Labour Group", status: "Unincorporated Association" }).text).toBe("The Labour group on Lambeth council: the party's elected councillors there, organised as one body. It is giving money to the party they belong to.");
    expect(donorAbout({ name: "Richmond Upon Thames Lib Dem Council Group" }).text).toBe("The Liberal Democrat group on Richmond Upon Thames council: the party's elected councillors there, organised as one body. It is giving money to the party they belong to.");
    expect(donorAbout({ name: "Wandsworth Conservative Councillors" }).text).toBe("The Conservative group on Wandsworth council: the party's elected councillors there, organised as one body. It is giving money to the party they belong to.");
    expect(donorAbout({ name: "Ann Example", status: "Individual" }).text).toContain("does not guess");
    expect(donorAbout({ name: "Ann Example", status: null })).toBeNull();
  });
});
