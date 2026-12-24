import { describe, it, expect } from "vitest";
import { inForce, pounds, monthYear } from "./taxNow";
import { STATISTICS_TERMS } from "../data/glossaryTerms";

const def = (name) => STATISTICS_TERMS.find((t) => t.term === name).def;

describe("figures quoted in the jargon buster", () => {
  it("takes the figure in force on the day, not one announced for later", () => {
    expect(inForce("vat.electricity", "2026-12-01").value).toBe(0);
    expect(inForce("vat.electricity", "2027-08-01").value).toBe(5);
    expect(pounds(12570)).toBe("£12,570");
    expect(monthYear("2021-04-06")).toBe("April 2021");
  });

  it("writes each rate and allowance from the tax figures", () => {
    expect(def("Personal Allowance")).toContain(pounds(inForce("incomeTax.allowance").value));
    expect(def("Basic Rate")).toContain(`${inForce("incomeTax.basic").value}%`);
    expect(def("Capital Gains Tax")).toContain(pounds(inForce("cgt.aea").value));
    expect(def("Corporation Tax")).toContain(`${inForce("corp.main").value}%`);
    expect(def("Nil-Rate Band")).toContain(pounds(inForce("iht.nrb").value));
    expect(def("Insurance Premium Tax")).toContain(`${inForce("ipt.standard").value}%`);
    expect(def("VAT (Value Added Tax)")).toContain(`${inForce("vat.standard").value}%`);
    expect(def("Marginal Tax Rate")).toContain(pounds(inForce("incomeTax.topStarts").value));
  });
});
