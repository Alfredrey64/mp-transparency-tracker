import { describe, it, expect } from "vitest";
import { splitCeased } from "./shareholdings.js";
import { sectionOf, peerInterests, shardOf, shardFiles, summariseInterests, SHARDS } from "./lordsInterests.js";

const cat = (name, ...lines) => ({ id: 1, name, interests: lines.map((l) => (typeof l === "string" ? { interest: l, createdWhen: "2020-01-01T00:00:00", lastAmendedWhen: "2026-03-04T10:00:00", deletedWhen: null } : l)) });

describe("lords register categories", () => {
  it("names the seven categories and recognises nil", () => {
    expect(sectionOf("Category 1: Remunerated employment etc.")).toBe("employment");
    expect(sectionOf("Category 2: Shareholdings etc. (b)")).toBe("shares");
    expect(sectionOf("Category 3: Land and property")).toBe("property");
    expect(sectionOf("Category 7: Miscellaneous financial interests")).toBe("misc");
    expect(sectionOf("Nil")).toBe("nil");
    expect(sectionOf("Category 9: Something new")).toBeNull();
    expect(sectionOf(undefined)).toBeNull();
  });
});

describe("one peer's register", () => {
  const registered = [
    cat("Category 1: Remunerated employment etc.", "Director, Oakworth Services Limited (consultancy)", "Member, Advisory Board, Thales UK (interest ceased 28 February 2026)", { interest: "Removed", deletedWhen: "2026-01-01T00:00:00" }),
    cat("Category 2: Shareholdings etc. (b)", "Tesco plc (retail)", "Old Co Ltd (interest ceased 1 May 2025)"),
    cat("Category 3: Land and property", "Flat in London EC2Y from which rental income is received"),
  ];

  it("keeps each entry under its category, with the ended date split off and deleted entries dropped", () => {
    const p = peerInterests(registered);
    expect(p.employment).toEqual([["Director, Oakworth Services Limited (consultancy)", "", "2026-03-04"], ["Member, Advisory Board, Thales UK", "2026-02-28", "2026-03-04"]]);
    expect(p.shares[0]).toEqual(["Tesco plc", "retail", "b", "", "2026-03-04"]);
    expect(p.shares[1][3]).toBe("2025-05-01");
    expect(p.property).toHaveLength(1);
    expect(p.nil).toBe(false);
  });

  it("records a peer who declares nothing as having declared none", () => {
    const p = peerInterests([cat("Nil", "No registrable interests")]);
    expect(p.nil).toBe(true);
    expect(p.employment).toEqual([]);
  });

  it("gives nothing for a peer with no answer, and reports a category it does not know", () => {
    expect(peerInterests([])).toBeNull();
    const unknown = new Set();
    peerInterests([cat("Category 9: New", "x")], unknown);
    expect([...unknown]).toEqual(["Category 9: New"]);
  });
});

describe("files", () => {
  it("puts each peer in one of sixteen files, in id order, so the same data gives the same text", () => {
    expect(shardOf(4251)).toBe("11");
    const a = peerInterests([cat("Category 3: Land and property", "A flat")]);
    const files = shardFiles({ 4251: a, 17: a });
    expect(files.size).toBe(SHARDS);
    expect(JSON.parse(files.get("11.json"))["4251"].property).toHaveLength(1);
    expect(JSON.parse(files.get("01.json"))["17"]).toBeTruthy();
    expect(shardFiles({ 17: a, 4251: a }).get("01.json")).toBe(files.get("01.json"));
  });

  it("counts what it holds", () => {
    const s = summariseInterests({ 1: peerInterests([cat("Category 3: Land and property", "A flat")]), 2: peerInterests([cat("Nil", "No registrable interests")]) });
    expect(s).toMatchObject({ peers: 2, declaredNone: 1, entries: 1 });
  });
});

describe("an entry that ended, with a note after the date", () => {
  it("is over when the line names one thing", () => {
    expect(splitCeased("Co-Managing Partner, A LLP (international law firm) (interest ceased 31 December 2025) (the member advised on matters (Republic of Korea))")).toEqual({
      text: "Co-Managing Partner, A LLP (international law firm) (the member advised on matters (Republic of Korea))",
      ended: "2025-12-31",
    });
  });
  it("stays current when only a client or side role in it ended", () => {
    for (const line of [
      "Director, B Ltd; clients are C (energy) (interest ceased 31 January 2026) (consultancy)",
      "Director, D Ltd (client was E (interest ceased 1 January 2026))",
      "Director, F Ltd (current client G (property) (interest ceased 31 August 2026), H Limited (utilities))",
      "Director, I Ltd (interest ceased 1 January 2026); Minister of J (advice)",
    ]) expect(splitCeased(line).ended, line).toBeNull();
  });
});
