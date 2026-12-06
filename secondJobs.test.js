import { describe, it, expect } from "vitest";
import { receivedOn, buildSecondJobs, windowTo, ADHOC, ONGOING } from "./secondJobs.js";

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
  it("window is the 12 months to the day", () => { expect(windowTo("2026-12-06")).toEqual(w); });
});
