// The result behind a tick on the career chart, from the results this site already holds: 2010 to 2019 in electionHistory.json, and the latest vote in each of
// today's seats in constituencies.json (so a by-election, or the next general election, appears without anything being changed here).
import { seatKey } from "./constituency";

export const HISTORY_YEARS = [2010, 2015, 2017, 2019];
const DATES = { 2010: "2010-05-06", 2015: "2015-05-07", 2017: "2017-06-08", 2019: "2019-12-12" };

export const isoDay = (t) => new Date(t).toISOString().slice(0, 10);
const plain = (name) => String(name ?? "").toLowerCase().replace(/\(co-?op\)|and co-?operative|co-?operative/g, "").replace(/\bparty\b/g, "").replace(/[^a-z]/g, "");

// The party they belonged to on a day, from the record's party spells.
export function partyOn(spells, day) {
  return (spells ?? []).find(([, start, end]) => start && start <= day && (!end || day <= end))?.[0] ?? null;
}

// { rows: [{ party, name, colour, votes, share }], majority, majorityPct, turnout, source } or null if this vote is not held here.
// `won` and `party` guard against a seat of the same name being a different contest: a win is only shown if their party came first.
export function resultFor({ seat, day, won, party }, { history, current }) {
  const key = seatKey(seat);
  const latest = current?.[key]?.result;
  let found = null;
  if (latest?.date === day && latest.candidates?.length) {
    found = {
      rows: latest.candidates.map((c) => ({ party: c.party, name: c.name, colour: c.colour ? `#${c.colour}` : null, votes: c.votes, share: c.share * 100 })),
      majority: latest.majority, majorityPct: latest.majorityPct, turnout: latest.turnoutPct ?? null, source: "UK Parliament",
    };
  } else {
    const year = HISTORY_YEARS.find((y) => DATES[y] === day);
    const row = year && history?.bySeat?.[key]?.find((r) => r.y === year);
    if (row) {
      found = {
        rows: row.c.map(([name, share, votes]) => ({ party: name, name: null, colour: history.parties?.[name] ? `#${history.parties[name]}` : null, votes, share })),
        majority: row.m, majorityPct: row.p, turnout: row.t, source: "Democracy Club",
      };
    }
  }
  if (!found) return null;
  // Parliament lists the Speaker as an independent at the polls
  const theirs = plain(party) === "speaker" ? ["speaker", "independent"] : [plain(party)];
  if (won && party && !theirs.includes(plain(found.rows[0].party))) return null;
  return found;
}
