import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { expand, byCompany, visibleRows } from "./holdingsView";
import { industryOf, INDUSTRY_COLOURS, OTHER, FUNDS } from "./companyIndustry";
import { sectorToBillCategory } from "./sectorBillMapping";
import { BILL_CATEGORIES } from "./bills";

// These read the SAVED files, so a refresh that brings in something the rules cannot place, or breaks a file the flags depend on, turns the build red and says what to look at.
const read = (name) => JSON.parse(fs.readFileSync(new URL(`../data/${name}`, import.meta.url), "utf8"));
const view = expand(read("shareholdings.json"));
const groups = byCompany(visibleRows(view, { ended: false }), view.people);

// Companies that are genuinely not an industry (a political party's company), reviewed by hand. Anything else held by three or more members must be placed.
const REVIEWED_UNPLACED = new Set(["reform uk party"]);

describe("the industry labels on the Shares page, against the saved register", () => {
  it("places at least 80% of companies, so a broken rule or a changed register layout is noticed", () => {
    const other = groups.filter((g) => industryOf(g.name, g.description, g.key).industry === OTHER);
    expect(groups.length).toBeGreaterThan(500);
    expect(other.length / groups.length, `${other.length} of ${groups.length} companies are unplaced`).toBeLessThan(0.2);
  });

  it("leaves no company held by three or more members unplaced unless it has been reviewed", () => {
    const loose = groups.filter((g) => g.holders >= 3 && !REVIEWED_UNPLACED.has(g.key) && industryOf(g.name, g.description, g.key).industry === OTHER);
    expect(loose.map((g) => `${g.name} (${g.holders} holders): ${g.description ?? "no description"}`), "add a word to companyIndustry.js, or list the company in REVIEWED_UNPLACED").toEqual([]);
  });

  it("only ever gives a label that has a colour", () => {
    for (const g of groups) expect(INDUSTRY_COLOURS[industryOf(g.name, g.description, g.key).industry], g.name).toBeTruthy();
  });
});

describe("the link from an industry to a bill's policy area, which the vote flags use", () => {
  const categories = new Set(BILL_CATEGORIES.map((c) => c.label));
  // Industries with no one policy area, left unmapped on purpose so that no overlap is claimed.
  const UNMAPPED = new Set([OTHER, FUNDS, "Business & Professional Services"]);

  it("maps every industry to a real policy area, or is listed as deliberately unmapped", () => {
    for (const industry of Object.keys(INDUSTRY_COLOURS)) {
      const area = sectorToBillCategory(industry);
      if (UNMAPPED.has(industry)) expect(area, `${industry} must stay unmapped`).toBeNull();
      else expect(categories.has(area), `${industry} maps to "${area}", which is not a bill policy area`).toBe(true);
    }
  });
});

describe("the saved record of each peer's votes", () => {
  const file = read("lordsPeerVotes.json");
  const votes = read("lordsVotes.json");
  it("has one character per division for every peer, and only c, n or a dot", () => {
    const n = file.ids.length;
    expect(n).toBeGreaterThan(20);
    for (const [peer, s] of Object.entries(file.v)) {
      expect(s.length, `peer ${peer}`).toBe(n);
      expect(s, `peer ${peer}`).toMatch(/^[cn.]+$/);
    }
  });
  it("covers the same divisions as the Lords votes page, in the same order", () => {
    const known = new Set((votes.list ?? []).map((d) => d.id));
    const shared = file.ids.filter((id) => known.has(id)).length;
    expect(shared, "every division in the peer votes must be in lordsVotes.json").toBe(file.ids.length);
    expect(file.ids, "same order as lordsVotes.json").toEqual((votes.list ?? []).map((d) => d.id).filter((id) => file.ids.includes(id)));
  });
});
