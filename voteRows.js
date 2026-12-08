// voteRows.js
//
// What one Commons division record says each MP did, and whether the record itself looks sound.
//
// An MP who is listed in both lobbies of the same division has abstained on purpose ("voting both ways"): Hansard prints the name twice. It is neither For nor Against, so no vote
// is saved for them and any saved one is taken out. (Until 8 December 2026 the last list read won, which showed twelve abstentions as votes Against.)

import { partyLine } from "./partyLine.js";

// A sound record, measured over 150 divisions on 8 December 2026: each member list is within 6 of the printed total, and no division has more than 2 MPs in both lobbies. Far outside
// that, the record is half published or broken, and nothing is saved or taken out on the strength of it.
export const MOST_BOTH_WAYS = 10;
export const MOST_LIST_GAP = 25;

export function readDivision(division) {
  const sides = new Map(); // parliament member id -> { aye, no, party, name }
  for (const [list, side] of [[division.Ayes, "aye"], [division.AyeTellers, "aye"], [division.Noes, "no"], [division.NoTellers, "no"]]) {
    for (const m of list ?? []) {
      const seen = sides.get(m.MemberId) ?? { aye: false, no: false };
      sides.set(m.MemberId, { ...seen, [side]: true, party: m.Party, name: m.Name });
    }
  }
  const votes = new Map();
  const bothWays = new Map();
  for (const [id, s] of sides) {
    if (s.aye && s.no) bothWays.set(id, s);
    else votes.set(id, s);
  }
  return { votes, bothWays };
}

// Why this record cannot be trusted, or null.
export function recordProblem(division, read = readDivision(division)) {
  if (read.votes.size === 0) return "it names no MPs";
  if (read.bothWays.size > MOST_BOTH_WAYS) return `${read.bothWays.size} MPs are in both lobbies`;
  for (const [list, count, side] of [[division.Ayes, division.AyeCount, "For"], [division.Noes, division.NoCount, "Against"]]) {
    if (typeof count === "number" && Math.abs((list?.length ?? 0) - count) > MOST_LIST_GAP) return `${list?.length ?? 0} names are listed ${side} but the total is ${count}`;
  }
  return null;
}

// The rows to save for the MPs we track, and the MPs whose saved row for this division must go.
export function voteRows(division, memberIdToPolitician) {
  const read = readDivision(division);
  const problem = recordProblem(division, read);
  if (problem) return { rows: [], abstained: [], problem };

  const { votes, bothWays } = read;
  const withParty = partyLine(
    division.DivisionId,
    [...votes.values()].map((s) => [s.party, s.aye]),
    [...(division.NoVoteRecorded ?? []).map((m) => m.Party), ...[...bothWays.values()].map((s) => s.party)]
  );

  const rows = [];
  for (const [memberId, s] of votes) {
    const politician = memberIdToPolitician.get(memberId);
    if (!politician) continue; // not a current MP we track
    rows.push({
      politician_id: politician.id,
      division_id: division.DivisionId,
      title: division.Title ?? null,
      date: division.Date ? division.Date.slice(0, 10) : null,
      voted_aye: s.aye,
      aye_count: division.AyeCount ?? null,
      no_count: division.NoCount ?? null,
      voted_with_party_majority: withParty(s.party, s.aye), // party as it was on the day, so a later switch changes nothing
      source_url: `https://commonsvotes-api.parliament.uk/data/division/${division.DivisionId}.json`,
    });
  }
  const abstained = [...bothWays].filter(([id]) => memberIdToPolitician.has(id)).map(([id, s]) => ({ politicianId: memberIdToPolitician.get(id).id, memberId: id, name: s.name }));
  return { rows, abstained, problem: null };
}
