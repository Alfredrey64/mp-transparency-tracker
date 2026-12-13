import { describe, it, expect } from "vitest";
import { buildFacts, entriesToLookUp, factsOf, MOST_WITHDRAWN } from "./registerFacts.js";
import { entryRows } from "./interestRows.js";
import { donorProblems } from "../donors/donorChecks.js";
import { partyDonations } from "../donors/ecApi.js";

const ADHOC = "Employment and earnings - Ad hoc payments";
const REGULAR = "Employment and earnings - Ongoing paid employment";
const DONATION = "Donations and other support (including loans) for activities as an MP";
const item = (id, category, fields = {}) => ({ id, category: { name: category }, registrationDate: "2026-11-01", fields: Object.entries(fields).map(([name, value]) => ({ name, value })) });
const url = (id) => `https://interests-api.parliament.uk/api/v1/Interests/${id}`;
const row = (id, category, over = {}) => ({ politician_id: 1, category, value_amount: 100, date_registered: "2026-11-01", source_url: url(id), ...over });
const today = "2026-12-08";

const visit = {
  ...item(9, "Visits outside the UK"),
  member: { id: 50 },
  fields: [{ name: "Donors", values: [[{ name: "Name", value: "First Funder" }, { name: "Value", value: "1200.50" }], [{ name: "Name", value: "Second Funder" }, { name: "Value", value: "300" }]] }],
};

describe("a visit abroad", () => {
  it("becomes one row for each funder, with their own sum", () => {
    const rows = entryRows(visit, 7);
    expect(rows.map((r) => [r.parliament_interest_id, r.donor_name, r.value_amount])).toEqual([[9, "First Funder", 1200.5], [-902, "Second Funder", 300]]);
    expect(rows[1].source_url).toBe(`${url(9)}#donor-2`);
  });
  it("is checked funder by funder against the register", () => {
    const saved = entryRows(visit, 7);
    const mps = new Map([[50, 7]]);
    expect(donorProblems(saved, [visit], mps)).toEqual([]);
    expect(donorProblems(saved.slice(0, 1), [visit], mps)[0]).toMatch(/no row for the £300/);
    expect(donorProblems([{ ...saved[0], value_amount: null }, saved[1]], [visit], mps)[0]).toMatch(/differ from the register/);
  });
});

describe("what the register says about a payment", () => {
  it("reads how often, whether it has arrived, whether it was passed on and who received it", () => {
    expect(factsOf(item(1, REGULAR, { RegularityOfPayment: "Monthly" })).per).toBe("M");
    expect(factsOf(item(2, ADHOC, { PaymentReceived: false, IsPaymentDonated: true }))).toMatchObject({ expected: true, donated: true });
    expect(factsOf(item(3, DONATION, { DonationSource: "(a) Support linked to an MP but received by a local party" })).viaParty).toBe(true);
  });
});

describe("records no longer published", () => {
  const register = [item(1, ADHOC)];
  const base = { register, commissionIds: ["a"], commissionFrom: "2025-01-01", savedDonations: [{ id: "a", accepted_date: "2026-01-01" }], today };

  it("marks a recent entry that has gone, but not an old one or a departed MP's", () => {
    const saved = [row(1, ADHOC), row(2, ADHOC), row(3, ADHOC, { date_registered: "2025-01-01" }), row(4, ADHOC, { politician_id: 2 })];
    expect(buildFacts({ ...base, saved }).facts.withdrawn).toEqual([2]);
  });
  it("keeps the earlier list and says so when too many go at once", () => {
    const saved = [row(1, ADHOC), ...Array.from({ length: MOST_WITHDRAWN + 1 }, (_, i) => row(100 + i, ADHOC))];
    const { facts, problems } = buildFacts({ ...base, saved, previous: { withdrawn: [5] } });
    expect(facts.withdrawn).toEqual([5]);
    expect(problems[0]).toMatch(/looks like a fault/);
  });
  it("marks a party donation the Commission no longer lists", () => {
    const savedDonations = [{ id: "a", accepted_date: "2026-01-01" }, { id: "gone", accepted_date: "2026-02-01" }];
    expect(buildFacts({ ...base, saved: [], savedDonations }).facts.withdrawnDonations).toEqual(["gone"]);
  });
  it("changes nothing about party donations when the Commission cannot be read", () => {
    const { facts, problems } = buildFacts({ ...base, saved: [], commissionIds: null, previous: { withdrawnDonations: ["x"] } });
    expect(facts.withdrawnDonations).toEqual(["x"]);
    expect(problems.join()).toMatch(/could not be read/);
  });
});

describe("the daily facts", () => {
  it("remember entries that have left the register, and look each of the others up once", () => {
    const saved = [row(1, ADHOC), row(2, REGULAR), row(3, REGULAR)];
    const previous = { per: { 2: "Y" } };
    expect(entriesToLookUp(saved, [item(1, ADHOC)], previous)).toEqual([3]);
    const { facts } = buildFacts({ register: [item(1, ADHOC)], saved, looked: [item(3, REGULAR, { RegularityOfPayment: "Quarterly" })], previous, commissionIds: [], commissionFrom: "2025-01-01", today });
    expect(facts.per).toEqual({ 2: "Y", 3: "Q" });
    expect(entriesToLookUp(saved, [item(1, ADHOC)], facts)).toEqual([]);
  });
  it("fail on a kind of entry the site does not know, and on a wage with no rate", () => {
    const { problems } = buildFacts({ register: [item(1, "A new category"), item(2, REGULAR)], saved: [], commissionIds: [], commissionFrom: "2025-01-01", today });
    expect(problems.join()).toMatch(/does not know: A new category/);
    expect(problems.join()).toMatch(/do not say how often/);
  });
});

describe("the Electoral Commission list", () => {
  const page = (n, total) => ({ ok: true, json: async () => ({ Total: total, Result: Array.from({ length: n }, (_, i) => ({ Id: i })) }) });
  it("reads every page", async () => {
    let call = 0;
    expect(await partyDonations("a", "b", async () => page(call++ === 0 ? 50 : 10, 60), 0)).toHaveLength(60);
  });
  it("throws rather than return part of the list", async () => {
    await expect(partyDonations("a", "b", async () => page(10, 60), 0)).rejects.toThrow(/stopped at 10 of 60/);
  });
});

describe("a type of donor the site does not know", () => {
  it("is reported, from either register", () => {
    const donation = { id: "A", accepted_date: "2026-01-02", donor_status: "Moonbeam Society" };
    const { problems } = buildFacts({ register: [], saved: [], savedDonations: [donation], commissionIds: ["A"], commissionFrom: "2026-01-01", today: "2026-12-08" });
    expect(problems.join(" ")).toContain("Moonbeam Society");
  });
});
