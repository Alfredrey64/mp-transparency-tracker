import { describe, it, expect } from "vitest";
import { alreadyInPartyRecords, entryCaveats, entryIdOf, inTotals, latestTwelveMonths, oneRowPerEntry, partyFamily, rateWords, totalOf, totalsByKind } from "./moneyKinds";
import { groupDonors } from "./donorSearch";
import { uniqueEntries, listedDonations, registerFacts } from "./registerRows";

const DONATION = "Donations and other support (including loans) for activities as an MP";
const VISIT = "Visits outside the UK";
const ADHOC = "Employment and earnings - Ad hoc payments";
const REGULAR = "Employment and earnings - Ongoing paid employment";
const url = (id, n) => `https://interests-api.parliament.uk/api/v1/Interests/${id}${n ? `#donor-${n}` : ""}`;

describe("what goes into a total", () => {
  const rows = [
    { category: DONATION, value_amount: 1000 },
    { category: VISIT, value_amount: 2000 },
    { category: ADHOC, value_amount: 300 },
    { category: REGULAR, value_amount: 5000 },
    { category: "Shareholdings", value_amount: 7 },
    { category: DONATION, value_amount: null },
  ];
  it("adds donations, gifts, visits and one-off pay, and never a rate of pay", () => {
    expect(totalOf(rows)).toBe(3300);
    expect(totalsByKind(rows).map((k) => [k.kind, k.total])).toEqual([["visit", 2000], ["donation", 1000], ["pay", 300]]);
    expect(inTotals({ category: REGULAR, value_amount: 5000 })).toBe(false);
  });
});

describe("reading an entry", () => {
  const facts = { per: { 7: "M" }, expected: [8], donated: [8], viaParty: [] };
  it("says how often a regular payment is paid", () => {
    expect(rateWords({ category: REGULAR, source_url: url(7) }, facts)).toBe(" a month");
    expect(rateWords({ category: REGULAR, source_url: url(9) }, facts)).toBe(" each time (a regular payment)");
    expect(rateWords({ category: ADHOC, source_url: url(7) }, facts)).toBe("");
  });
  it("says what changes how an amount should be read", () => {
    expect(entryCaveats({ source_url: url(8) }, facts)).toEqual(["expected, not yet received", "passed on to someone else, not kept"]);
  });
  it("counts a visit with two funders as one entry but keeps both sums", () => {
    const rows = [{ category: VISIT, value_amount: 100, source_url: url(5) }, { category: VISIT, value_amount: 200, source_url: url(5, 2) }];
    expect(entryIdOf(rows[1])).toBe(5);
    expect(oneRowPerEntry(rows)).toHaveLength(1);
    expect(uniqueEntries(rows)).toHaveLength(2);
    expect(totalOf(uniqueEntries(rows))).toBe(300);
  });
});

describe("records the registers have withdrawn", () => {
  it("are left out", () => {
    const [id] = registerFacts.withdrawn;
    if (id) expect(uniqueEntries([{ source_url: url(id) }])).toEqual([]);
    const [donation] = registerFacts.withdrawnDonations;
    if (donation) expect(listedDonations([{ id: donation }, { id: "kept" }])).toEqual([{ id: "kept" }]);
  });
});

describe("money recorded in both registers", () => {
  const facts = { viaParty: [1, 2, 3] };
  const how = { facts, sameDonor: (a, b) => a === b, partyOf: (r) => r.party };
  const mine = (id, value, date, party = "Conservative") => ({ category: DONATION, value_amount: value, date_registered: date, donor_name: "H Craven", party, source_url: url(id) });
  const theirs = (value, date, party_name = "Conservative and Unionist Party") => ({ value, accepted_date: date, donor_name: "H Craven", party_name });

  it("is found by donor, sum, party and date, each record used once", () => {
    const rows = [mine(1, 5000, "2026-04-14"), mine(2, 5000, "2026-04-14")];
    expect(alreadyInPartyRecords(rows, [theirs(5000, "2026-04-14")], how).size).toBe(1);
    expect(alreadyInPartyRecords(rows, [theirs(5000, "2026-04-14"), theirs(5000, "2026-04-01")], how).size).toBe(2);
  });
  it("is not found for another party, another sum, a distant date or support given straight to the MP", () => {
    const rows = [mine(1, 5000, "2026-04-14")];
    expect(alreadyInPartyRecords(rows, [theirs(5000, "2026-04-14", "Labour Party")], how).size).toBe(0);
    expect(alreadyInPartyRecords(rows, [theirs(4000, "2026-04-14")], how).size).toBe(0);
    expect(alreadyInPartyRecords(rows, [theirs(5000, "2025-09-01")], how).size).toBe(0);
    expect(alreadyInPartyRecords([mine(99, 5000, "2026-04-14")], [theirs(5000, "2026-04-14")], how).size).toBe(0);
  });
  it("matches the two registers' names for a party", () => {
    expect(partyFamily("Labour (Co-op)")).toBe(partyFamily("Co-operative Party"));
    expect(partyFamily("Social Democratic and Labour Party")).toBe("sdlp");
    expect(partyFamily("Independent")).toBeNull();
  });
  it("is counted once in the donor trace", () => {
    const id = registerFacts.viaParty[0];
    const [result] = groupDonors(
      [{ ...mine(id, 5000, "2026-04-14"), politicians: { id: 1, party: "Conservative" } }],
      [{ ...theirs(5000, "2026-04-12"), id: "a" }]
    );
    expect(result).toMatchObject({ mpTotal: 5000, partyTotal: 5000, bothTotal: 5000, grandTotal: 5000 });
  });
});

describe("the twelve months of party donations", () => {
  it("end at the latest donation on record", () => {
    const rows = [{ accepted_date: "2025-09-29T00:00:00" }, { accepted_date: "2025-09-30" }, { accepted_date: "2026-09-29" }, { accepted_date: null }];
    const year = latestTwelveMonths(rows);
    expect(year.to).toBe("2026-09-29");
    expect(year.rows).toEqual([rows[1], rows[2]]);
    expect(latestTwelveMonths([])).toEqual({ rows: [], to: null });
  });
});
