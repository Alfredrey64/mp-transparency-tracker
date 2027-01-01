// byElectionResults.js
//
// Reads the Members API's results for one constituency and keeps its by-elections. Pure, so it is tested without a network (see byElectionResults.test.js).
import { normaliseConstituencyName } from "./constituencyData.js";

// Older results list a candidate as "Surname, Forename"
export function candidateName(raw) {
  const [family, given] = String(raw ?? "").split(",").map((part) => part.trim());
  return given ? `${given} ${family}` : family;
}

export const byElectionsIn = (results) => (results ?? []).filter((r) => r.isGeneralElection === false);

// One result -> [key, record], or null when it does not hold a vote count for every candidate it lists.
export function byElectionRecord(result) {
  const cands = (result?.candidates ?? []).filter((c) => c.name);
  if (cands.length < 2 || !cands.every((c) => Number.isFinite(c.votes))) return null;
  const rows = [...cands].sort((a, b) => b.votes - a.votes).slice(0, 6)
    .map((c) => [candidateName(c.name), c.party?.name ?? "Independent", c.party?.backgroundColour ?? null, c.votes]);
  const total = cands.reduce((sum, c) => sum + c.votes, 0);
  const day = String(result.electionDate).slice(0, 10);
  return [`${day}|${normaliseConstituencyName(result.constituencyName)}`, {
    rows,
    total,
    majority: rows[0][3] - rows[1][3],
    turnout: result.electorate && result.turnout ? Math.round((result.turnout / result.electorate) * 1000) / 10 : null,
  }];
}
