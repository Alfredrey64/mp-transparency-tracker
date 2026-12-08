import { describe, expect, it } from "vitest";
import { billEnd, stillListed } from "./billStatus";
import { billItems } from "./thisWeek";
import { explainStage } from "./billExplain";
import { paceOf, currentIndex } from "./billStagesView";

const withdrawn = { bill_id: 1, short_title: "A Bill", current_stage: "Withdrawn", current_house: "Commons", last_updated: "2026-12-02" };
const fell = { ...withdrawn, current_stage: "Fell" };
const stages = [{ stage: "1st reading", house: "Commons", dates: ["2026-07-09"] }, { stage: "2nd reading", house: "Commons", dates: ["2027-01-29"] }];

describe("a bill that is no longer going", () => {
  it("is named by how it ended", () => {
    expect(billEnd(withdrawn)).toBe("withdrawn");
    expect(billEnd(fell)).toBe("fell");
    expect(billEnd({ is_act: true, current_stage: "Royal Assent" })).toBe("act");
    expect(billEnd({ is_defeated: true })).toBe("defeated");
    expect(billEnd({ current_stage: "2nd reading" })).toBeNull();
  });

  it("is dropped from lists only when Parliament has deleted it", () => {
    expect(stillListed([withdrawn, { ...withdrawn, current_stage: "Removed" }, { current_stage: null }])).toHaveLength(2);
  });

  it("is never described as being at a stage, or as having anything coming", () => {
    expect(billItems([withdrawn], "2026-12-01")[0].detail).toBe("It was withdrawn, so it will not become law.");
    expect(explainStage("Withdrawn").next).toMatch(/Nothing/);
    expect(explainStage("Fell").means).toMatch(/ran out of time/);
    expect(paceOf(stages, withdrawn, "2026-12-08").next).toBeNull();
    expect(currentIndex(stages, fell)).toBe(stages.length);
  });
});
