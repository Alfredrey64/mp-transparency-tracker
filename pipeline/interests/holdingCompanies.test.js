import { describe, it, expect } from "vitest";
import { searchName, sameCompany, companiesHeld, dueCompanies } from "./holdingCompanies.js";

const item = (title, extra) => ({ title, company_status: "active", company_number: title, date_of_creation: "2015-01-01", ...extra });

describe("searchName", () => {
  it("only takes a company's legal name", () => {
    expect(searchName("Alto Energy Limited")).toBe("Alto Energy Limited");
    expect(searchName("100MPH Events Limited (dormant)")).toBe("100MPH Events Limited");
    expect(searchName("Barclays")).toBeNull();
    expect(searchName("Tesla Inc")).toBeNull();
    expect(searchName("100 per cent ownership with partner of Leadership in Mind Ltd")).toBeNull();
  });
});

describe("sameCompany", () => {
  it("takes the one company of that name and legal form", () => {
    expect(sameCompany("Alto Energy Ltd", [item("ALTO ENERGY LIMITED"), item("ALTO ENERGY SOLUTIONS LIMITED"), item("ALTO ENERGY PLC")]).title).toBe("ALTO ENERGY LIMITED");
  });
  it("takes none when it cannot be sure which", () => {
    expect(sameCompany("Alto Energy Ltd", [item("ALTO ENERGY LIMITED"), item("ALTO ENERGY LTD")])).toBeNull();
    expect(sameCompany("Alto Energy Ltd", [item("ALTO ENERGY LIMITED", { date_of_creation: "2025-01-01" })], "2020-05-01")).toBeNull();
    expect(sameCompany("Alto Energy Ltd", [item("ALTO ENERGIES LIMITED")])).toBeNull();
  });
});

describe("companiesHeld and dueCompanies", () => {
  const file = { holdingColumns: ["person", "company", "description", "kind", "ended", "on", "jointly"], holdings: [[0, "Alto Energy Limited", "", "15", "", "2024-08-02", 0], [1, "Alto Energy Ltd", "", "15", "", "2020-01-01", 0], [2, "Barclays", "", "70", "", "", 0]] };
  it("lists each once, with the earliest date it was declared", () => {
    expect(companiesHeld(file)).toEqual([{ key: "alto energy", name: "Alto Energy Limited", declared: "2020-01-01" }]);
  });
  it("asks about new ones first, then the oldest", () => {
    const held = [{ key: "a" }, { key: "b" }, { key: "c" }];
    expect(dueCompanies(held, { a: { seen: "2026-01-01" }, b: { seen: "2026-12-20" } }, "2026-12-24", 5).map((c) => c.key)).toEqual(["c", "a"]);
  });
});
