import { describe, it, expect } from "vitest";
import { stageTerm, paceOf } from "./billStagesView";
import { findGlossaryEntry } from "../data/glossaryTerms";

describe("stageTerm", () => {
  it("spells out the numbered readings and leaves other stages as they are", () => {
    expect(stageTerm("1st reading")).toBe("First Reading");
    expect(stageTerm("2nd reading")).toBe("Second Reading");
    expect(stageTerm("3rd reading")).toBe("Third Reading");
    expect(stageTerm("Report stage")).toBe("Report stage");
    expect(stageTerm("Committee stage")).toBe("Committee stage");
  });
  it("gives a glossary entry for the stages a bill goes through most", () => {
    for (const s of ["1st reading", "2nd reading", "Committee stage", "Report stage", "3rd reading", "Royal Assent", "Programme motion", "Carry-over motion"]) {
      expect(findGlossaryEntry(stageTerm(s)), s).not.toBeNull();
    }
  });
});

describe("paceOf", () => {
  const stages = [
    { house: "Unassigned", stage: "Petition", dates: [] },
    { house: "Commons", stage: "1st reading", dates: ["2026-01-10"] },
    { house: "Commons", stage: "2nd reading", dates: ["2026-02-01"] },
    { house: "Commons", stage: "Committee stage", dates: ["2026-03-01", "2026-03-02"] },
    { house: "Commons", stage: "Report stage", dates: [] },
  ];
  it("counts the days from the first recorded day to today for a live bill", () => {
    const p = paceOf(stages, { is_act: false }, "2026-04-11");
    expect(p.start).toBe("2026-01-10");
    expect(p.days).toBe(91);
    expect(p.last).toMatchObject({ stage: "Committee stage", date: "2026-03-02" });
    expect(p.sinceLast).toBe(40);
    expect(p.finished).toBe(false);
  });
  it("counts a finished bill to its last recorded day, not to today", () => {
    const p = paceOf(stages, { is_act: true }, "2027-01-01");
    expect(p.days).toBe(51);
    expect(p.finished).toBe(true);
  });
  it("never counts a day after today as having happened: it is the next one scheduled", () => {
    const p = paceOf(stages, {}, "2026-02-15");
    expect(p.last).toMatchObject({ stage: "2nd reading", date: "2026-02-01" });
    expect(p.next).toMatchObject({ stage: "Committee stage", date: "2026-03-01" });
    expect(p.sinceLast).toBe(14);
  });
  it("counts today as a day that has sat", () => {
    const p = paceOf(stages, {}, "2026-03-01");
    expect(p.last.date).toBe("2026-03-01");
    expect(p.next.date).toBe("2026-03-02");
  });
  it("gives only the next day for a bill that has not sat yet", () => {
    const p = paceOf(stages, {}, "2026-01-01");
    expect(p).toMatchObject({ start: null, last: null, days: null });
    expect(p.next).toMatchObject({ stage: "1st reading", date: "2026-01-10" });
  });
  it("schedules nothing for a finished bill", () => {
    expect(paceOf(stages, { is_defeated: true }, "2026-02-15").next).toBeNull();
    expect(paceOf(stages, { is_defeated: true }, "2026-01-01")).toBeNull();
  });
  it("says nothing when no day is recorded", () => {
    expect(paceOf([{ house: "Commons", stage: "1st reading", dates: [] }], {}, "2026-01-01")).toBeNull();
    expect(paceOf(null, {}, "2026-01-01")).toBeNull();
  });
});

describe("amendment counts under a stage", () => {
  it("lists only the outcomes that happened, in reading order", async () => {
    const { amendmentParts } = await import("./billStagesView");
    expect(amendmentParts({ agreed: 5, rejected: 0, withdrawn: 2, notDecided: 0, pending: 1, other: 0 }).map((p) => `${p.n} ${p.label}`)).toEqual(["5 agreed", "2 withdrawn", "1 with no decision recorded"]);
  });
  it("finds nothing for a bill or stage with no counts", async () => {
    const { amendmentsFor } = await import("./billStagesView");
    expect(amendmentsFor({ bill_id: 1 }, { house: "Commons", stage: "Report stage", dates: ["2026-01-01"] })).toBeNull();
  });
});
