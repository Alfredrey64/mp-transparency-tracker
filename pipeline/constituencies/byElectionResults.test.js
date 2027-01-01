import { describe, expect, it } from "vitest";
import { byElectionRecord, byElectionsIn, candidateName } from "./byElectionResults.js";

const cand = (name, votes, party = "Labour") => ({ name, votes, party: { name: party, backgroundColour: "d50000" } });

describe("by-election results", () => {
  it("puts a candidate's first name first", () => {
    expect(candidateName("Jarvis, Dan")).toBe("Dan Jarvis");
    expect(candidateName("Dan Jarvis")).toBe("Dan Jarvis");
  });
  it("keeps only the contests that were not general elections", () => {
    expect(byElectionsIn([{ isGeneralElection: true }, { isGeneralElection: false, electionId: 2 }, {}])).toEqual([{ isGeneralElection: false, electionId: 2 }]);
    expect(byElectionsIn(undefined)).toEqual([]);
  });
  it("saves a result under its day and seat, most votes first", () => {
    const [key, record] = byElectionRecord({ electionDate: "2011-03-03T00:00:00", constituencyName: "Barnsley Central", electorate: 65543, turnout: 24219, candidates: [cand("Collins, Jane", 2953, "UK Independence Party"), cand("Jarvis, Dan", 14724)] });
    expect(key).toBe("2011-03-03|barnsley central");
    expect(record.rows[0]).toEqual(["Dan Jarvis", "Labour", "d50000", 14724]);
    expect(record.majority).toBe(11771);
    expect(record.total).toBe(17677);
    expect(record.turnout).toBe(37);
  });
  it("saves nothing when a vote count is missing", () => {
    expect(byElectionRecord({ electionDate: "2011-03-03", constituencyName: "X", candidates: [cand("A, B", 5), cand("C, D", null)] })).toBeNull();
    expect(byElectionRecord({ candidates: [cand("A, B", 5)] })).toBeNull();
    expect(byElectionRecord(null)).toBeNull();
  });
});
