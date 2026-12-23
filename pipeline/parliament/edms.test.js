import { describe, it, expect } from "vitest";
import { shapeMotion, signerIds, buildEdms, median, windowTo, motionSay, shownTexts } from "./edms.js";

const raw = (o = {}) => ({ Id: 10, UIN: 5, Title: " Coalfields ", DateTabled: "2026-12-04T00:00:00", SponsorsCount: 7, MemberId: 1, PrimarySponsor: { MnisId: 1 }, AmendmentToMotionId: null, ...o });

describe("early day motions", () => {
  it("keeps motions and leaves out amendments", () => {
    expect(shapeMotion(raw())).toEqual({ id: 10, uin: 5, title: "Coalfields", date: "2026-12-04", signers: 7, by: 1, say: null, text: null });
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

describe("what a motion asks, in one line", () => {
  const say = (MotionText, extra = {}) => motionSay({ MotionText, ...extra });

  it("takes the part that asks for something", () => {
    expect(say("That this House notes a problem; and calls on the Government to fix it.")).toBe("Asks the government to fix it.");
    expect(say("That this House is concerned; and therefore urges all councils to act.")).toBe("Asks all councils to act.");
    expect(say("That this House regrets this; and calls for an inquiry.")).toBe("Calls for an inquiry.");
  });

  it("introduces a motion that asks for nothing by its first part", () => {
    expect(say("That this House congratulates the club on its centenary; and wishes it well.")).toBe("Congratulates the club on its centenary.");
  });

  it("says plainly when a motion is there to cancel a law made by ministers", () => {
    expect(say("That an humble Address be presented to His Majesty, praying that the Order be annulled.", { StatutoryInstrumentTitle: "Example Order 2026" })).toBe("Asks for a law made by ministers to be cancelled: Example Order 2026.");
    expect(say("That the Statement of Changes in Immigration Rules (HC 1), be disapproved.")).toContain("immigration rules to be rejected");
  });

  it("shortens a very long ask and returns nothing for no wording", () => {
    const long = say(`That this House calls on the Government to ${"do one more thing, ".repeat(30)}`);
    expect(long.length).toBeLessThanOrEqual(231);
    expect(long.endsWith("…")).toBe(true);
    expect(say("")).toBeNull();
  });

  it("keeps the full wording only for the motions the site shows", () => {
    const file = { members: { 1: { latest: [{ id: 5 }] } } };
    expect(shownTexts([{ id: 5, title: "A", text: "x" }, { id: 6, title: "B", text: "y" }], file)).toEqual({ 5: { title: "A", text: "x" } });
  });
});
