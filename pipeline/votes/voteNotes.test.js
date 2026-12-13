import { describe, it, expect } from "vitest";
import { commonsAmendment, lordsAmendment, plainStatement, proposer } from "./voteNotes.js";

describe("which amendment a vote was on", () => {
  it("reads Commons titles", () => {
    expect(commonsAmendment("Finance Bill Committee: New Clause 24")).toEqual({ bill: "Finance Bill", number: "NC24" });
    expect(commonsAmendment("Sporting Events Bill [Lords] Report: Amendment 8")).toEqual({ bill: "Sporting Events Bill", number: "8" });
  });
  it("leaves votes on the other House's amendments and other kinds of vote alone", () => {
    expect(commonsAmendment("Armed Forces Bill: Motion to disagree with Lords Amendment 2")).toBeNull();
    expect(commonsAmendment("Finance Bill: Reasoned Amendment to Second Reading")).toBeNull();
    expect(commonsAmendment("Finance Bill: Second Reading")).toBeNull();
  });
  it("reads the Lords note", () => {
    expect(lordsAmendment("Courts and Tribunals Bill", "Lord Wolfson of Tredegar moved amendment 40, to leave out clause 16. The House divided:")).toEqual({ bill: "Courts and Tribunals Bill", number: "40" });
    expect(lordsAmendment("Nature Restoration Levy Regulations 2026", "Lord X moved that this House regrets the Regulations.")).toBeNull();
  });
});

describe("a statement in plain words", () => {
  it("starts with what the change would do", () => {
    expect(plainStatement("<p>This new clause requires the Secretary of State to make a statement.</p>")).toBe("Require the Secretary of State to make a statement");
    expect(plainStatement("This amendment would extend the scheme to shared chargers. It also caps the fee. Ministers said no.")).toBe("Extend the scheme to shared chargers; it also caps the fee");
  });
  it("drops the list of other amendments before the verb", () => {
    expect(plainStatement("This amendment, and others in the name of Lord Addington, would remove the requirement.")).toBe("Remove the requirement");
  });
  it("keeps the official sentence when the verb is not one it knows", () => {
    expect(plainStatement("This amendment is about farms.")).toBe("This amendment is about farms");
  });
  it("says nothing for statements that tell a reader nothing", () => {
    expect(plainStatement("This amendment is consequential on amendment 12.")).toBe("");
    expect(plainStatement("")).toBe("");
  });
});

describe("who proposed it", () => {
  it("names the lead sponsor's party", () => {
    expect(proposer([{ party: "Labour", isLead: false, house: "Commons" }, { party: "Liberal Democrat", isLead: true, house: "Commons" }])).toBe("A Liberal Democrat MP");
    expect(proposer([{ party: "Crossbench", isLead: true, house: "Lords" }])).toBe("A peer with no party");
    expect(proposer([])).toBe("");
  });
});
