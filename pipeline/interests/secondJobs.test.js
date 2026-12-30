import { describe, it, expect } from "vitest";
import { receivedOn, buildSecondJobs, windowTo, payersOf, withPayers, ADHOC, ONGOING } from "./secondJobs.js";

describe("second jobs", () => {
  it("reads the day a payment was received", () => {
    expect(receivedOn("Payment received on 13 May 2026 - £555.72")).toBe("2026-05-13");
    expect(receivedOn("Payment received on 3 December 2025 - £5,000.00")).toBe("2025-12-03");
    expect(receivedOn("Solicitor - Thompsons")).toBeNull();
  });
  const mps = [
    { id: 1, name: "A One", party: "Labour", constituency: "X", thumbnail_url: "https://members-api.parliament.uk/api/Members/4212/Thumbnail" },
    { id: 2, name: "B Two", party: "Labour" },
    { id: 3, name: "C Three", party: "Labour (Co-op)" },
    { id: 4, name: "D Four", party: "Conservative" },
  ];
  const w = { from: "2025-12-06", to: "2026-12-06" };
  const rows = [
    { politician_id: 1, category: ADHOC, summary: "Payment received on 13 May 2026 - £1,000.00", value_amount: 1000 },
    { politician_id: 1, category: ADHOC, summary: "Payment received on 14 May 2026 - £500.00", value_amount: 500 },
    { politician_id: 2, category: ADHOC, summary: "Payment received on 1 January 2024 - £9,000.00", value_amount: 9000 }, // too old
    { politician_id: 3, category: ONGOING, summary: "Agreement - £997.00", value_amount: 997 },
    { politician_id: 99, category: ADHOC, summary: "Payment received on 13 May 2026 - £7.00", value_amount: 7 }, // not a sitting MP
    { politician_id: 4, category: "Employment and earnings", summary: "Member of a council - X", value_amount: null },
  ];
  it("sums payments in the window for sitting MPs and counts ongoing jobs without adding them up", () => {
    const out = buildSecondJobs(mps, rows, w);
    expect(out.adHoc).toMatchObject({ mps: 1, payments: 2, total: 1500, median: 1500 });
    expect(out.ongoing.mps).toBe(1);
    expect(out.anyOutside).toBe(2);
    expect(out.top).toEqual([expect.objectContaining({ id: 1, total: 1500, payments: 2 })]);
    expect(out.members).toEqual([
      expect.objectContaining({ id: 1, face: "4212", total: 1500, payments: 2, ongoing: false }),
      expect.objectContaining({ id: 3, total: 0, payments: 0, ongoing: true }),
    ]);
  });
  it("tallies parties with three or more MPs", () => {
    const out = buildSecondJobs(mps, rows, w);
    expect(out.byParty).toEqual([expect.objectContaining({ party: "Labour", mps: 3, withOutside: 2, total: 1500 })]);
  });
  const entry = (id, parent, fields) => [id, { id, parentInterestId: parent, fields: Object.entries(fields).map(([name, value]) => ({ name, value })) }];
  const register = new Map([
    entry(10, null, { PayerName: "Some Agency,", PayerNatureOfBusiness: "Speaker agency", JobTitle: "Speaking engagement" }),
    entry(11, 10, { Value: "200.00", ReceivedDate: "2026-05-13", IsUltimatePayerDifferent: true, UltimatePayerName: "Big Bank", HoursWorked: "2.00" }),
    entry(12, 10, { Value: "300.00", ReceivedDate: "2026-06-01", IsUltimatePayerDifferent: true, UltimatePayerName: "Big Bank" }),
    entry(20, null, { PayerName: "Confidential", JobTitle: "Barrister" }),
    entry(21, 20, { Value: "900.00", ReceivedDate: "2026-07-01", PaymentDescription: "" }),
  ]);
  it("lists who paid, under whoever ultimately paid, and leaves a confidential name out", () => {
    expect(payersOf([11, 12, 21], register)).toEqual([
      { name: null, via: null, work: "Barrister", business: null, total: 900, payments: [{ on: "2026-07-01", amount: 900, hours: null, note: null }] },
      { name: "Big Bank", via: "Some Agency", work: "Speaking engagement", business: null, total: 500, payments: [{ on: "2026-06-01", amount: 300, hours: null, note: null }, { on: "2026-05-13", amount: 200, hours: 2, note: null }] },
    ]);
  });
  it("refuses to list payments when one cannot be read", () => { expect(() => payersOf([11, 99], register)).toThrow(/99/); });
  it("swaps each top MP's payment numbers for the payers", () => {
    const out = withPayers({ top: [{ id: 1, ids: [21] }] }, register);
    expect(out.top[0]).toMatchObject({ id: 1, payers: [{ total: 900 }] });
    expect(out.top[0].ids).toBeUndefined();
  });
  it("window is the 12 months to the day", () => { expect(windowTo("2026-12-06")).toEqual(w); });
});
