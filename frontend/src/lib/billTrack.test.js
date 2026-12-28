import { describe, expect, it } from "vitest";
import { billTrack } from "./billTrack";

describe("how far a bill has got", () => {
  it("counts the stages of the House it started in first", () => {
    expect(billTrack({ short_title: "Health Bill", current_house: "Commons", current_stage: "Report stage" })).toEqual({ first: "Commons", second: "Lords", step: 3 });
    expect(billTrack({ short_title: "Highways (Financing) Bill", current_house: "Lords", current_stage: "2nd reading" }).step).toBe(6);
  });
  it("knows from the title when a bill started in the Lords", () => {
    expect(billTrack({ short_title: "Social Housing Bill [HL]", current_house: "Commons", current_stage: "Report stage" })).toEqual({ first: "Lords", second: "Commons", step: 8 });
    expect(billTrack({ short_title: "Citizenship Education Bill [HL]", current_house: "Lords", current_stage: "2nd reading" }).step).toBe(1);
  });
  it("places the end of the journey, and says nothing where it cannot tell", () => {
    expect(billTrack({ short_title: "Courts and Tribunals Bill", current_house: "Commons", current_stage: "Consideration of Lords amendments" }).step).toBe(10);
    expect(billTrack({ short_title: "A Act", is_act: true }).step).toBe(11);
    expect(billTrack({ short_title: "A Bill", current_house: "Unassigned", current_stage: "Committee stage" }).step).toBeNull();
    expect(billTrack({ short_title: "A Bill", current_house: "Commons" }).step).toBeNull();
  });
});
