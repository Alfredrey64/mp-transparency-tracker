import { describe, it, expect } from "vitest";
import { explainPost, explainParty, committeeKind } from "./rolePlain";

describe("explainPost", () => {
  it("uses the office notes for government and opposition posts", () => expect(explainPost("Chancellor of the Exchequer", "gov").what).toMatch(/Budget/));
  it("knows the posts that are neither", () => {
    expect(explainPost("Deputy Speaker (Lords)", "other").what).toMatch(/House of Lords/);
    expect(explainPost("Deputy Chairman of Committees (Lords)", "other").what).toMatch(/chair/);
    expect(explainPost("Party Chair, Labour Party", "other").what).toMatch(/run the party/);
  });
});

describe("committeeKind", () => {
  it("describes each kind of committee", () => {
    expect(committeeKind("British Sign Language Bill", { types: ["(HC) Public bill committee"] })).toMatch(/line by line/);
    expect(committeeKind("Middle Level Bill Committee", { types: [], category: "Select", bill: { type: 6 } })).toMatch(/private bill/);
    expect(committeeKind("EU Energy and Environment Sub-Committee", { types: [], parent: "European Union Committee" })).toMatch(/European Union Committee/);
    expect(committeeKind("Human Rights (Joint Committee)", { types: [], category: "Select", house: "Joint" })).toMatch(/both/);
  });
  it("still says something with no record", () => expect(committeeKind("Unknown", undefined)).toMatch(/committee/i));
});

describe("explainParty", () => {
  it("does not call the crossbenches a party", () => expect(explainParty("Crossbench")).toMatch(/no party/));
});
