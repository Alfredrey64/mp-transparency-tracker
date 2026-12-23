import { describe, expect, it } from "vitest";
import { flowNodes, OTHER_PARTIES, partyFlow, standsOut } from "./partyFlow";

const gift = (party_name, donor_name, donor_status, value) => ({ party_name, donor_name, donor_status, value, donation_type: "Cash" });
const rows = [
  gift("Red", "Ann Example", "Individual", 600), gift("Red", "Workers Union", "Trade Union", 200), gift("Blue", "Widgets Ltd", "Company", 190),
  gift("Blue", "Ann Example", "Individual", 5), gift("Tiny", "Bob Example", "Individual", 5), gift("Red", "Public money", "Public Fund", 999),
];

describe("who gave to which party", () => {
  const flow = partyFlow(rows);
  it("adds up each side to the same total, leaving public money out", () => {
    expect(flow.total).toBe(1000);
    for (const side of [flow.types, flow.parties, flow.links]) expect(side.reduce((n, x) => n + x.total, 0)).toBe(1000);
  });
  it("gathers the small parties into one", () => {
    expect(flow.parties.map((p) => p.key)).toEqual(["Red", "Blue", OTHER_PARTIES]);
  });
  it("names the biggest donors behind a ribbon, and everyone they gave to", () => {
    expect(flow.donors({ type: "person", party: "Red" })).toEqual({ count: 1, top: [{ key: expect.any(String), name: "Ann Example", total: 600, parties: ["Red"] }] });
    expect(flow.donors({ type: "person" }).top[0]).toEqual({ key: expect.any(String), name: "Ann Example", total: 605, parties: ["Red", "Blue"] });
  });
  it("gives everything one donor gave, to every party, for the box about them", () => {
    const [ann] = flow.donors({ type: "person" }).top;
    const all = flow.donor(ann.key);
    expect(all.total).toBe(605);
    expect(all.parties).toEqual([["Red", 600], ["Blue", 5]]);
    expect(all.facts.count).toBeGreaterThanOrEqual(2);
    expect(flow.donor("nobody")).toBeNull();
  });
  it("shares each node out among its ribbons without overlap or gap", () => {
    const { types, ribbons } = flowNodes(flow, { solid: 100, slot: 20, gap: 4 });
    for (const t of types) {
      const mine = ribbons.filter((r) => r.type === t.key);
      expect(mine[0].y0).toBeCloseTo(t.y);
      mine.slice(1).forEach((r, i) => expect(r.y0).toBeCloseTo(mine[i].y0 + (mine[i].total / flow.total) * 100));
    }
  });
});

describe("standsOut", () => {
  it("says only what the register's figures support", () => {
    const rows = [
      { donor_name: "Big Club", donor_status: "Unincorporated Association", value: 300, party_name: "A" },
      { donor_name: "Big Club", donor_status: "Unincorporated Association", value: 100, party_name: "A" },
      { donor_name: "Small Club", donor_status: "Unincorporated Association", value: 100, party_name: "B" },
    ];
    const flow = partyFlow(rows);
    const big = flow.donor(flow.donors({ type: flow.types[0].key }).top[0].key);
    expect(standsOut(big, (p) => `the ${p}s`, (v) => `£${v}`)).toEqual([
      "The largest of 2 clubs and associations that gave in these 12 months.",
      "Its gifts are 80% of all the money from clubs and associations.",
      "It gave 2 times, about £200 a time on average.",
      "All of it went to the As.",
    ]);
  });
});
