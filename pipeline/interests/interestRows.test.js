import { describe, it, expect } from "vitest";
import { entryRow, entryDonor, spareCopies, namesToMend, donorRecords } from "./interestRows.js";
import { donorProblems } from "../donors/donorChecks.js";
import { memberInterests } from "./interestsApi.js";

const fields = (o) => Object.entries(o).map(([name, value]) => ({ name, value }));
const entry = (id, summary, f = {}, extra = {}) => ({ id, summary, category: { name: "x" }, registrationDate: "2026-05-01", member: { id: 7 }, fields: fields(f), ...extra });

describe("a register entry", () => {
  it("takes the donor and amount from Parliament's fields", () => {
    const row = entryRow(entry(1, "Compass - Together for a Good Society Ltd - £1,312.88", { DonorName: "Compass - Together for a Good Society Ltd", Value: "1312.88" }), 5);
    expect(row).toMatchObject({ donor_name: "Compass - Together for a Good Society Ltd", value_amount: 1312.88, politician_id: 5, parliament_interest_id: 1 });
  });
  it("names a payment's payer from the job it belongs to, never the date", () => {
    const job = entry(2, "Adviser - Man Capital LLP", { PayerName: "Man Capital LLP" });
    const payment = entry(3, "Payment received on 01 November 2026 - £500.00", { Value: "500.00" }, { parentInterestId: 2 });
    expect(entryRow(payment, 5, job).donor_name).toBe("Man Capital LLP");
    expect(entryRow(payment, 5).donor_name).toBeNull();
  });
  it("names whoever really paid when an agency passed it on, unless that is confidential", () => {
    const agency = entry(2, "Speaking", { PayerName: "Chartwell Speakers" });
    expect(entryDonor(entry(3, "", { UltimatePayerName: "J.P. Morgan" }), agency)).toBe("J.P. Morgan");
    expect(entryDonor(entry(4, "", { UltimatePayerName: "confidential" }), agency)).toBe("Chartwell Speakers");
  });
  it("gives no donor to an entry with no amount", () => {
    expect(entryRow(entry(5, "Director - Acme", { PayerName: "Acme" }), 5).donor_name).toBeNull();
  });
  it("records what the register says about each name", () => {
    expect(donorRecords(entry(6, "", { DonorName: "Acme Ltd", DonorStatus: "Company", DonorCompanyIdentifier: "123456" }))).toEqual([{ name: "Acme Ltd", individual: false, companyNumber: "123456" }]);
  });
});

describe("putting saved rows right", () => {
  const rows = [
    { id: 1, parliament_interest_id: 10, source_url: "u10", donor_name: "A", value_amount: 5 },
    { id: 2, parliament_interest_id: null, source_url: "u10", donor_name: "A", value_amount: 5 },
    { id: 3, parliament_interest_id: null, source_url: "u11", donor_name: "B", value_amount: 5 },
    { id: 4, parliament_interest_id: 12, source_url: "u12", donor_name: "Payment received on 1 May 2026", value_amount: 5 },
  ];
  it("removes only a spare copy of an entry that is also saved properly", () => expect(spareCopies(rows)).toEqual([2]));
  it("finds the rows naming a date", () => expect(namesToMend(rows).map((r) => r.id)).toEqual([4]));
});

describe("the daily check", () => {
  const register = [entry(10, "A - £5.00", { DonorName: "A", Value: "5.00" })];
  const mps = new Map([[7, 1]]);
  const good = { id: 1, parliament_interest_id: 10, politician_id: 1, donor_name: "A", value_amount: 5, source_url: "u" };
  it("passes when they match", () => expect(donorProblems([good], register, mps)).toEqual([]));
  it("does not fault a payer read from a job no longer published", () => {
    const payment = entry(10, "Payment received on 1 May 2026 - £5.00", { Value: "5.00" }, { parentInterestId: 99 });
    expect(donorProblems([{ ...good, donor_name: "Acme" }], [payment], mps)).toEqual([]);
  });
  it("reports a wrong amount, a wrong donor and a second copy", () => {
    expect(donorProblems([{ ...good, value_amount: 6 }], register, mps)[0]).toContain("£6 saved");
    expect(donorProblems([{ ...good, donor_name: "B" }], register, mps)[0]).toContain('"B" saved');
    expect(donorProblems([good, { ...good, id: 2, parliament_interest_id: null }], register, mps)[0]).toContain("more than once");
  });
});

describe("the register's pages", () => {
  it("reads every page, because it returns 20 entries at most", async () => {
    const asked = [];
    const fetcher = async (url) => {
      asked.push(url);
      const skip = Number(new URL(url).searchParams.get("Skip"));
      return { ok: true, json: async () => ({ totalResults: 45, items: Array.from({ length: Math.min(20, 45 - skip) }, (_, i) => ({ id: skip + i })) }) };
    };
    expect(await memberInterests(7, fetcher)).toHaveLength(45);
    expect(asked).toHaveLength(3);
  });
});
