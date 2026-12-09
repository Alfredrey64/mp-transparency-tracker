import { describe, it, expect } from "vitest";
import { sectorToBillCategory } from "./sectorBillMapping.js";
import { sectorToCommittee, COMMITTEES_NAMED } from "./sectorCommitteeMapping.js";
import { SECTOR_COLORS } from "./donorSectors.js";
import { BILL_CATEGORIES } from "./bills.js";
import donorSectors from "../data/donorSectors.json";

// These two files decide which of an MP's votes and committees are set beside a donor's industry, so a sector that points at a category or committee that does not exist
// shows nothing, and a wrong pairing implies a link that is not there.
const SECTORS = Object.keys(SECTOR_COLORS).filter((s) => s !== "Other / Uncategorised");
const categories = new Set(BILL_CATEGORIES.map((c) => c.label));

describe("industry to bill subject and committee", () => {
  it("only points at bill subjects that exist", () => {
    for (const s of SECTORS) { const c = sectorToBillCategory(s); if (c) expect(categories.has(c), `${s} -> ${c}`).toBe(true); }
  });
  it("leaves out the mixed or unknown industries on purpose", () => {
    for (const s of ["Business & Professional Services", "Other / Uncategorised"]) {
      expect(sectorToBillCategory(s)).toBeNull();
      expect(sectorToCommittee(s)).toBeNull();
    }
  });
  it("gives every other industry a bill subject and a committee", () => {
    for (const s of SECTORS.filter((x) => x !== "Business & Professional Services")) {
      expect(sectorToBillCategory(s), s).toBeTruthy();
      expect(sectorToCommittee(s), s).toBeTruthy();
    }
  });
  it("names each committee the way Parliament does", () => {
    for (const n of COMMITTEES_NAMED) expect(n).toMatch(/Committee/);
    expect(sectorToCommittee("Energy & Oil/Gas")).toBe("Energy Security and Net Zero Committee");
  });
  it("has a colour, so a label, for every industry the saved donor file uses", () => {
    const used = new Set(Object.values(donorSectors).map((t) => t.sector).filter(Boolean));
    for (const s of used) expect(SECTOR_COLORS[s], s).toBeTruthy();
  });
});
