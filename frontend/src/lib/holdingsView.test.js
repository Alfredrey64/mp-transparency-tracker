import { describe, it, expect } from "vitest";
import { expand, visibleRows, byCompany, byPerson, partiesIn, mostHeld, totals, companyKey, biggestPortfolios, displayName } from "./holdingsView";

// people: [name, house, party, place, id]; holdings: [person, company, description, kind, ended, on, jointly]
const file = {
  people: [["Ann MP", "C", "Labour", "Leeds", 1], ["Bob MP", "C", "Conservative", "York", 2], ["Lady Cee", "L", "Crossbench", "Life peer", 3], ["Lord Dee", "L", "Labour", "Life peer", 4]],
  holdings: [
    [0, "Barclays plc", "banking", "15", "", "2026-01-01", 0],
    [1, "Barclays", "", "70", "", "2026-01-02", 1],
    [2, "BARCLAYS PLC", "bank", "b", "", "2026-01-03", 0],
    [2, "Old Co Ltd", "", "b", "2026-03-01", "2025-01-01", 0],
    [3, "Mind Gym plc", "human capital", "b", "", "2026-02-02", 0],
    [3, "Barclays", "banking", "b", "unknown", "2026-02-03", 0],
  ],
};
const data = expand(file);

describe("expand", () => {
  it("turns saved rows back into objects with a company key", () => {
    expect(data.people[2]).toEqual({ i: 2, name: "Lady Cee", house: "L", party: "Crossbench", place: "Life peer", id: 3 });
    expect(data.rows[1]).toMatchObject({ p: 1, company: "Barclays", key: "barclays", jointly: true });
    expect(companyKey("Barclays plc")).toBe("barclays");
  });
});

describe("visibleRows", () => {
  it("hides ended holdings unless asked, and filters by House and party", () => {
    expect(visibleRows(data).length).toBe(4);
    expect(visibleRows(data, { ended: true }).length).toBe(6);
    expect(visibleRows(data, { house: "L" }).map((r) => r.company)).toEqual(["BARCLAYS PLC", "Mind Gym plc"]);
    expect(visibleRows(data, { house: "all", party: "Labour" }).map((r) => r.company)).toEqual(["Barclays plc", "Mind Gym plc"]);
  });
});

describe("byCompany", () => {
  const groups = byCompany(visibleRows(data), data.people);
  it("joins spellings of one company and counts people, not entries, by House", () => {
    expect(groups[0]).toMatchObject({ key: "barclays", holders: 3, mps: 2, peers: 1 });
    expect(groups[0].name).toBe("Barclays");
    expect(groups.map((g) => g.name)).toEqual(["Barclays", "Mind Gym plc"]);
  });
  it("takes the commonest description, and searches the name and the description", () => {
    expect(groups[0].description).toBe("bank"); // "banking" and "bank" tie, so the shorter wins
    const more = expand({ ...file, holdings: [...file.holdings, [1, "Barclays", "banking", "70", "", "", 0]] });
    expect(byCompany(visibleRows(more), more.people)[0].description).toBe("banking");
    expect(byCompany(visibleRows(data), data.people, "human").map((g) => g.key)).toEqual(["mind gym"]);
    expect(byCompany(visibleRows(data), data.people, "zzz")).toEqual([]);
  });
  it("counts a person once however many entries they have for a company", () => {
    const twice = expand({ ...file, holdings: [...file.holdings, [0, "Barclays Bank", "", "15", "", "", 0]] });
    expect(byCompany(visibleRows(twice), twice.people)[0].holders).toBe(3);
  });
});

describe("byPerson", () => {
  it("lists people with the most holdings first, and searches by name", () => {
    const all = byPerson(visibleRows(data, { ended: true }), data.people);
    expect(all[0].person.name).toBe("Lady Cee");
    expect(all[0].rows.map((r) => r.company)).toEqual(["BARCLAYS PLC", "Old Co Ltd"]);
    expect(byPerson(visibleRows(data), data.people, "dee").map((x) => x.person.name)).toEqual(["Lord Dee"]);
  });
});

describe("partiesIn, mostHeld and totals", () => {
  it("lists the parties of a House", () => {
    expect(partiesIn(data, "C")).toEqual(["Conservative", "Labour"]);
    expect(partiesIn(data, "L")).toEqual(["Crossbench", "Labour"]);
    expect(partiesIn(data, "all")).toEqual(["Conservative", "Crossbench", "Labour"]);
  });
  it("ranks only current holdings", () => {
    expect(mostHeld(data, 1)[0].key).toBe("barclays");
    expect(mostHeld(data, 5).map((g) => g.key)).toEqual(["barclays", "mind gym"]);
  });
  it("counts members and companies with a current holding", () => {
    expect(totals(data)).toEqual({ mps: 2, peers: 2, current: 4, ended: 2, companies: 2 });
  });
});

describe("diagram helpers", () => {
  const people = [{ house: "C" }, { house: "L" }, { house: "L" }];
  const mk = (p, kind, ended = "") => ({ p, kind, ended, company: "x", key: "x" });
  const view = { people, rows: [mk(0, "15"), mk(0, "70"), mk(1, "a"), mk(1, "b"), mk(1, "b"), mk(1, "b", "2025-01-01"), ...Array.from({ length: 30 }, () => mk(2, "b"))] };

  it("counts the reasons for each House, leaving out ended holdings", async () => {
    const { kindCounts } = await import("./holdingsView");
    expect(Object.fromEntries(kindCounts(view, "C"))).toEqual({ 15: 1, 70: 1 });
    expect(Object.fromEntries(kindCounts(view, "L"))).toEqual({ a: 1, b: 32 });
  });

  it("buckets how many holdings each member declares", async () => {
    const { spread } = await import("./holdingsView");
    const s = spread(view);
    expect(s.members).toBe(3);
    expect(s.longest).toBe(30);
    expect(s.buckets.find((b) => b.label === "2").C).toBe(1);
    expect(s.buckets.find((b) => b.label === "3 to 5").L).toBe(1);
    expect(s.buckets.find((b) => b.label === "More than 25").L).toBe(1);
  });

  it("gives a company the same badge colour every time", async () => {
    const { badgeHue } = await import("./holdingsView");
    expect(badgeHue("barclays")).toBe(badgeHue("barclays"));
    expect(badgeHue("barclays")).not.toBe(badgeHue("tesco"));
    expect(badgeHue("tesco")).toBeLessThan(360);
  });

  it("lists the members with the most current holdings", () => {
    const top = biggestPortfolios(expand(file), 2);
    expect(top).toHaveLength(2);
    expect(top[0].count).toBeGreaterThanOrEqual(top[1].count);
    expect(top[0].person.name).toBeTruthy();
  });

  it("gives long entries a short, plain title and keeps the member's own words", () => {
    expect(displayName("Barclays plc")).toEqual({ title: "Barclays plc", full: null });
    const portfolio = "A portfolio of mainly but not exclusively US$ denominated funds, fixed interest stocks, preference shares and equity held and managed on behalf of the member and his wife by a manager";
    expect(displayName(portfolio)).toEqual({ title: "Managed investment portfolio", full: portfolio });
    const firm = "Akyem Law and Advisory Services Limited (company owned 100 per cent by member and wife which receives payments relating to legal, regulatory, political risk and other work)";
    expect(displayName(firm).title).toBe("Akyem Law and Advisory Services Limited");
    expect(displayName(firm).full).toBe(firm);
    const odd = "From time to time Amsprop London Limited enter into transactions for Contracts for Differences in quoted companies; these companies change";
    expect(displayName(odd).title).toBe("Contracts for differences");
    expect(displayName("x ".repeat(60)).title.endsWith("\u2026")).toBe(true);
  });
});
