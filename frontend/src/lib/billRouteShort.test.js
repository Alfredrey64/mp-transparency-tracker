import { describe, expect, it } from "vitest";
import { routeOf } from "./billRouteShort";

const s = (house, stage, ...dates) => ({ house, stage, dates });

describe("how far a bill has got", () => {
  it("counts from the House it started in", () => {
    const stages = [s("Lords", "1st reading", "2026-05-01"), s("Lords", "2nd reading", "2026-06-01")];
    expect(routeOf(stages, { current_house: "Lords", current_stage: "Committee stage" }, "2026-07-01")).toEqual({ houses: ["Lords", "Commons"], reached: 3 });
    expect(routeOf(stages, { current_house: "Commons", current_stage: "2nd reading" }, "2026-07-01").reached).toBe(7);
  });
  it("does not count a day still to come, and knows the end of the road", () => {
    const stages = [s("Commons", "1st reading", "2026-05-01"), s("Commons", "Report stage", "2027-01-01")];
    expect(routeOf(stages, { current_house: "Commons", current_stage: "1st reading" }, "2026-07-01").reached).toBe(1);
    expect(routeOf(stages, { current_house: "Lords", current_stage: "Consideration of Commons amendments and / or reasons" }, "2026-07-01").reached).toBe(10);
    expect(routeOf(stages, { current_house: "Unassigned", current_stage: "Royal Assent" }, "2026-07-01").reached).toBe(11);
  });
});
