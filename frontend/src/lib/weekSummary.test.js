import { describe, it, expect } from "vitest";
import { latestWeek, pickVotes, pickBills, weekHeading, mondayOf } from "./weekSummary";

const row = (id, day, title, aye = 300, no = 100) => ({ DivisionId: id, Date: `${day}T18:00:00`, Title: title, AyeCount: aye, NoCount: no });

describe("the front page's week", () => {
  it("takes the Monday to Sunday of the newest vote", () => {
    expect(mondayOf("2026-12-16")).toBe("2026-12-14");
    expect(mondayOf("2026-12-20")).toBe("2026-12-14");
    const week = latestWeek([row(3, "2026-12-16", "C"), row(2, "2026-12-14", "B"), row(1, "2026-12-11", "A")]);
    expect(week).toMatchObject({ from: "2026-12-14", to: "2026-12-16" });
    expect(week.divisions.map((d) => d.id)).toEqual([3, 2]);
  });
  it("puts whole bills and motions first and takes one vote per bill", () => {
    const votes = pickVotes(latestWeek([
      row(1, "2026-12-16", "Water Bill Report Stage: New Clause 1"),
      row(2, "2026-12-16", "Water Bill: Third Reading"),
      row(3, "2026-12-16", "Water Bill Report Stage: Amendment 6"),
      row(4, "2026-12-16", "Opposition day: Defence spending", 90, 280),
    ]).divisions);
    expect(votes.map((v) => v.id).sort()).toEqual([2, 4]);
  });
  it("shows the bills that got furthest among those that moved", () => {
    const bill = (short_title, current_stage, is_act = false) => ({ short_title, current_stage, is_act, last_updated: "2026-12-15" });
    const got = pickBills([bill("Early", "2nd reading"), bill("Law", "Royal Assent", true), bill("Late", "3rd reading"), { ...bill("Old", "3rd reading"), last_updated: "2026-11-01" }], "2026-12-14", 3);
    expect(got.map((b) => b.short_title)).toEqual(["Law", "Late", "Early"]);
  });
  it("says so when MPs have not voted for more than a week", () => {
    const week = { from: "2026-12-14", to: "2026-12-16" };
    expect(weekHeading(week, "2026-12-18")).toEqual({ title: "This week in Parliament", sub: "14 to 16 December" });
    expect(weekHeading(week, "2026-12-28")).toEqual({ title: "Parliament’s last voting week", sub: "14 to 16 December. MPs have not voted since" });
    expect(weekHeading({ from: "2026-11-30", to: "2026-12-02" }, "2026-12-03").sub).toBe("30 November to 2 December");
  });
});
