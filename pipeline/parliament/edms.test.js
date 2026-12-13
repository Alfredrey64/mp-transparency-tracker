import { describe, it, expect } from "vitest";
import { shapeMotion, signerIds, buildEdms, median, windowTo } from "./edms.js";

const raw = (o = {}) => ({ Id: 10, UIN: 5, Title: " Coalfields ", DateTabled: "2026-12-04T00:00:00", SponsorsCount: 7, MemberId: 1, PrimarySponsor: { MnisId: 1 }, AmendmentToMotionId: null, ...o });

describe("early day motions", () => {
  it("keeps motions and leaves out amendments", () => {
    expect(shapeMotion(raw())).toEqual({ id: 10, uin: 5, title: "Coalfields", date: "2026-12-04", signers: 7, by: 1 });
    expect(shapeMotion(raw({ AmendmentToMotionId: 3 }))).toBeNull();
    expect(shapeMotion(raw({ Title: "" }))).toBeNull();
  });
  it("lists signers and drops withdrawn names", () => {
    expect(signerIds({ Sponsors: [{ MemberId: 1 }, { MemberId: 2, IsWithdrawn: true }, { MemberId: 3, IsWithdrawn: false }] })).toEqual([1, 3]);
    expect(signerIds({})).toBeNull();
  });
  it("counts signed and tabled for sitting MPs only, with zeros included", () => {
    const motions = [shapeMotion(raw()), shapeMotion(raw({ Id: 11, DateTabled: "2026-12-05T00:00:00", MemberId: 2, PrimarySponsor: { MnisId: 2 } }))];
    const signed = new Map([[10, [1, 2, 2, 9]], [11, [2, 3]]]);
    const out = buildEdms(motions, signed, [1, 2, 3, 4], { from: "2025-12-06", to: "2026-12-06" });
    expect(out.motions).toBe(2);
    expect(out.members[1]).toMatchObject({ signed: 1, tabled: 1 });
    expect(out.members[2]).toMatchObject({ signed: 2, tabled: 1 });
    expect(out.members[4]).toEqual({ signed: 0, tabled: 0, latest: [] });
    expect(out.members[9]).toBeUndefined();
    expect(out.median).toBe(1);
  });
  it("skips a motion whose signers could not be read rather than counting it as empty", () => {
    const out = buildEdms([shapeMotion(raw())], new Map(), [1], { from: "a", to: "b" });
    expect(out.members[1].tabled).toBe(0);
  });
  it("median and window", () => {
    expect(median([1, 5, 3])).toBe(3);
    expect(windowTo("2026-12-06")).toEqual({ from: "2025-12-06", to: "2026-12-06" });
  });
});
