import { describe, it, expect } from "vitest";
import { errorNote, sayFailures } from "../e2e/sayFailures.mjs";

const said = (failures, env) => { const lines = []; sayFailures(failures, env, (l) => lines.push(l)); return lines; };

describe("what a failing audit says", () => {
  it("prints each finding, and on GitHub one note holding them all", () => {
    expect(said(["a", "b"], {})).toEqual(["a", "b"]);
    expect(said(["a", "b"], { GITHUB_ACTIONS: "true" })).toEqual(["a", "b", "::error::a%0Ab"]);
    expect(said([], { GITHUB_ACTIONS: "true" })).toEqual([]);
  });
  it("keeps the note on one line, whatever a finding holds", () => {
    expect(errorNote(["90% wide\r\nsecond"])).toBe("::error::90%25 wide%0D%0Asecond");
  });
  it("says how many it left out", () => {
    const note = errorNote(Array.from({ length: 45 }, (_, i) => `n${i}`));
    expect(note).toContain("n39%0Aand 5 more");
    expect(note).not.toContain("n40");
  });
});
