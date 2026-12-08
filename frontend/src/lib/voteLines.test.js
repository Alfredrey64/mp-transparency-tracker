import { describe, it, expect } from "vitest";
import { commonsLine, lordsLine, voteSize, outcome } from "./voteLines";
import { backwards } from "./lineDirection";
import { COMMONS_LINES, LORDS_LINES } from "../data/voteHeadlines";
import { VOTE_PLEDGES } from "../data/votePledges";
import { PARTY_MANIFESTOS } from "../data/partyManifestos";

describe("a vote in plain words", () => {
  it("uses the written line for a vote that has one", () => {
    expect(commonsLine({ division_id: 2499, title: "Finance Bill Committee: Clause 3 stand part" })).toMatchObject({ line: "Add 2p in the pound to tax on rent and savings income from April 2027", vague: false });
  });
  it("still says something plain about a vote nobody has written yet, and marks what it cannot know", () => {
    expect(commonsLine({ division_id: 1, title: "Health Bill: Report Stage: New Clause 7" })).toMatchObject({ line: "Add a new section to the Health Bill", vague: true });
    expect(commonsLine({ division_id: 1, title: "Armed Forces Bill: Motion to disagree with Lords Amendment 2" }).line).toBe("Reject a change the Lords made to the Armed Forces Bill");
    expect(commonsLine({ division_id: 1, title: "Water Bill: Second Reading" })).toMatchObject({ line: "Let the Water Bill go ahead", vague: false });
  });
  it("reads the Lords' note when there is nothing better", () => {
    expect(lordsLine({ id: 1, note: "Lord X moved that this House regrets that the Rules remove visits." }).line).toBe("Record regret that the Rules remove visits");
    expect(lordsLine({ id: 1, note: "Lord X moved amendment 2, to leave out clause 9. The House divided:" }).line).toBe("Take section 9 out of the bill");
    expect(lordsLine({ id: 1, note: "Lord X moved Motion A1." })).toBeNull();
  });
  it("will not show a line that reads the wrong way round", () => {
    expect(backwards("Water Bill: Second Reading", "Block the water bill")).toBe(true);
    expect(backwards("Water Bill: Reasoned Amendment to Second Reading", "Back the water bill")).toBe(true);
    expect(backwards("Water Bill: Reasoned Amendment to Second Reading", "Block the water bill")).toBe(false);
    expect(commonsLine({ division_id: 2519, title: "European Partnership Bill: Reasoned Amendment to Second Reading" }).line).toBe("Stop the European Partnership Bill going ahead");
  });
  it("sorts decisions by size", () => {
    expect(voteSize("Finance Bill: Second Reading")).toBe("main");
    expect(voteSize("Budget Resolution No. 76: Rates of alcohol duty")).toBe("main");
    expect(voteSize("Finance Bill Committee: Amendment 8")).toBe("detail");
    expect(voteSize("Railways Bill: Carry-over extension (Motion)")).toBe("procedure");
    expect(voteSize("Closure motion")).toBe("procedure");
  });
  it("gives the result from the official totals", () => {
    expect(outcome(288, 146)).toBe("Passed 288 to 146");
    expect(outcome(270, 286)).toBe("Defeated 270 to 286");
    expect(outcome(undefined, 3)).toBe("");
  });
});

describe("the written lines", () => {
  const all = [...Object.values(COMMONS_LINES), ...Object.values(LORDS_LINES)];
  it("are short, start with a capital and use no procedure words", () => {
    for (const [by, line] of all) {
      expect(by).toBeTruthy();
      expect(line.length, line).toBeLessThanOrEqual(170);
      expect(line).toMatch(/^[A-Z]/);
      expect(line, line).not.toMatch(/\b(clause|stand part|reasoned amendment|second reading|third reading|new schedule|lobby|division)\b/i);
      expect(line).not.toMatch(/\.$/);
    }
  });
});

describe("votes linked to promises", () => {
  it("point at votes that have a written line, for parties that exist, with a page", () => {
    const keys = PARTY_MANIFESTOS.map((p) => p.key);
    for (const [party, pledges] of Object.entries(VOTE_PLEDGES)) {
      expect(keys).toContain(party);
      for (const p of pledges) {
        expect(p.page).toBeGreaterThan(0);
        for (const [id, way] of Object.entries(p.votes)) {
          expect(COMMONS_LINES[id], `${party} ${p.promise} ${id}`).toBeTruthy();
          expect(["for", "against"]).toContain(way);
        }
      }
    }
  });
});
