import { describe, it, expect } from "vitest";
import { shardFor, isDirectorship, splitEnded, LORDS_SECTIONS } from "./lordsInterests";

describe("lords interests helpers", () => {
  it("uses the same sixteen files as the pipeline", () => {
    expect(shardFor(4251)).toBe("11");
    expect(shardFor("17")).toBe("01");
    expect(shardFor(16)).toBe("00");
  });

  it("tags only entries that begin with a director role", () => {
    expect(isDirectorship("Director, Oakworth Services Limited (consultancy)")).toBe(true);
    expect(isDirectorship("Non-executive Director, Tekcapital plc (investment group)")).toBe(true);
    expect(isDirectorship("Director and sole owner, Marchmount Executive Services Limited")).toBe(true);
    expect(isDirectorship("Independent Director of Foo Holdings Ltd")).toBe(true);
    expect(isDirectorship("Chairman and Director, Gemcorp Capital Management (Middle East) Ltd")).toBe(true);
    expect(isDirectorship("Senior Independent Non-executive Director, RTW Biotech Opportunities Ltd")).toBe(true);
    expect(isDirectorship("Government Lead Non-executive Director (appointed by the Prime Minister)")).toBe(true);
    expect(isDirectorship("Professor of Government and Director of Centre for Legislative Studies, University of Hull")).toBe(false);
    expect(isDirectorship("Chief Executive and National Campaign Director, Conservative & Unionist Party")).toBe(false);
    expect(isDirectorship("Adviser, Families Set Free")).toBe(false);
    expect(isDirectorship("Director of Public Prosecutions, 2008-2013")).toBe(false);
    expect(isDirectorship("Member, Advisory Board, Thales UK")).toBe(false);
    expect(isDirectorship("Former director of a charity")).toBe(false);
    expect(isDirectorship(undefined)).toBe(false);
  });

  it("splits ended entries off", () => {
    const { current, ended } = splitEnded([["a", ""], ["b", "2026-01-01"], ["c", "unknown"]], 1);
    expect(current.map((e) => e[0])).toEqual(["a"]);
    expect(ended.map((e) => e[0])).toEqual(["b", "c"]);
  });

  it("lists the six categories shown beside the shares, once each", () => {
    expect(new Set(LORDS_SECTIONS.map((s) => s.key)).size).toBe(6);
    expect(LORDS_SECTIONS.map((s) => s.key)).not.toContain("shares");
  });
});
