import { describe, it, expect } from "vitest";
import { industryOf, industryBreakdown, OTHER, FUNDS, INDUSTRY_COLOURS } from "./companyIndustry";
import { expand } from "./holdingsView";

const of = (name, description = "", key = "") => industryOf(name, description, key).industry;

describe("industryOf", () => {
  it("reads the member's own description first", () => {
    expect(of("HSBC Holdings plc", "banking")).toBe("Finance & Banking");
    expect(of("Shell plc", "oil and gas")).toBe("Energy & Oil/Gas");
    expect(of("AstraZeneca plc", "pharmaceuticals")).toBe("Pharma & Healthcare");
    expect(of("Murray Income Trust", "UK investment company")).toBe(FUNDS);
    expect(of("Hetz Ventures III", "venture capital")).toBe(FUNDS);
    expect(of("Persimmon plc", "construction")).toBe("Construction & Property");
  });

  it("lets the first word of a long description say what the company is", () => {
    expect(of("Compagnie de Saint-Gobain SA", "designs, manufactures and distributes materials and solutions for construction, mobility, healthcare")).toBe("Chemicals & Manufacturing");
    expect(of("Currys plc", "electrical retailer")).toBe("Retail & Wholesale");
    expect(of("Home Depot", "online home improvement needs supplier")).toBe("Retail & Wholesale");
    expect(of("Supermarket Income Reit Plc", "grocery property")).toBe("Construction & Property");
    expect(of("Radar Leisure Tech Ltd", "student social media")).toBe("Tech & Telecoms");
  });

  it("settles the sensitive industries wherever their word falls", () => {
    expect(of("Some Betting Ltd", "online gambling")).toBe("Gambling");
    expect(of("British American Tobacco", "tobacco")).toBe("Tobacco");
    expect(of("Safran SA", "aerospace and defence")).toBe("Defence & Arms");
    expect(of("Diageo plc", "drinks", "diageo")).toBe("Alcohol");
  });

  it("places the companies whose descriptions the first rules missed, without over-reaching", () => {
    expect(of("Babylon Bars Ltd", "Hospitality", "babylon bars")).toBe("Hospitality, Arts & Sport");
    expect(of("Balfour Beatty plc", "infrastructure group", "balfour beatty")).toBe("Construction & Property");
    expect(of("Amsair Aircraft Ltd", "aircraft chartering", "amsair aircraft")).toBe("Transport & Logistics");
    expect(of("Battenhall Limited", "public relations", "battenhall")).toBe("Business & Professional Services");
    expect(of("Pantheon Infrastructure Inv Tst", "infrastructure assets", "pantheon")).toBe(OTHER);
    expect(of("Unum", "aircraft seating", "unum")).toBe(OTHER);
    expect(of("Suffolk Ventures Limited", "marketing and rental income associated with property", "suffolk ventures")).toBe("Construction & Property");
  });

  it("falls back to the name, then to a known company, and otherwise guesses nothing", () => {
    expect(of("ANZ Banking Group Ltd", "")).toBe("Finance & Banking");
    expect(of("Alphabet Inc", "", "alphabet")).toBe("Tech & Telecoms");
    expect(of("Amsprop Ltd", "intermediate holding company", "amsprop")).toBe(OTHER);
    expect(of("Berkshire Hathaway", "holding company", "berkshire hathaway")).toBe("Finance & Banking");
    expect(of("Piercontent Limited", "dormant")).toBe(OTHER);
    expect(of("Nisa Global Foundation", "women led grant-making international charity")).toBe(OTHER);
    expect(industryOf("X", "", "x").why).toBeNull();
  });

  it("uses the donations pages' colours, and one of its own for funds", () => {
    expect(INDUSTRY_COLOURS["Finance & Banking"]).toBe("#425073");
    expect(INDUSTRY_COLOURS[FUNDS]).toMatch(/^#/);
    expect(INDUSTRY_COLOURS[OTHER]).toBeTruthy();
  });
});

describe("industryBreakdown", () => {
  const file = {
    people: [["A", "C", "Labour", "Here", 1], ["B", "L", "Crossbench", "", 2]],
    holdings: [
      [0, "Barclays plc", "banking", "15", null, null, 0],
      [1, "Barclays plc", "banking", "b", null, null, 0],
      [1, "Lloyds plc", "banking", "b", null, null, 0],
      [0, "Old Bank", "banking", "15", "2020-01-01", null, 0],
      [0, "Mystery Ltd", "dormant", "15", null, null, 0],
    ],
  };
  const out = industryBreakdown(expand(file));
  it("counts current companies and holdings once each, with the unsorted ones last", () => {
    expect(out.map((e) => e.name)).toEqual(["Finance & Banking", OTHER]);
    expect(out[0]).toMatchObject({ companies: 2, holdings: 3, mps: 1, peers: 1 });
    expect(out[1]).toMatchObject({ companies: 1, holdings: 1, mps: 1, peers: 0 });
  });
});

describe("a description that names a tenant", () => {
  it("does not take the tenant's trade", () => {
    expect(industryOf("Alto Investments and Property Limited", "Owner of the offices of Alto Energy Limited").industry).not.toBe("Energy & Oil/Gas");
    expect(industryOf("Alto Energy Limited", "Heatpump experts").industry).toBe("Energy & Oil/Gas");
  });
});
