// The result behind a tick on the career chart, from the results this site already holds: 2010 to 2019 in electionHistory.json, the latest vote in each of
// today's seats in constituencies.json (so a by-election, or the next general election, appears without anything being changed here), and every by-election since
// 2010 in byElectionResults.json. The older general election results' candidate names are in data/electionNames/<year>.json, in the same order as their votes.
import { seatKey } from "./constituency";
import { plainName } from "./plainName";

export const HISTORY_YEARS = [2010, 2015, 2017, 2019];
const DATES = { 2010: "2010-05-06", 2015: "2015-05-07", 2017: "2017-06-08", 2019: "2019-12-12" };

export const isoDay = (t) => new Date(t).toISOString().slice(0, 10);
const plain = (name) => String(name ?? "").toLowerCase().replace(/\(co-?op\)|and co-?operative|co-?operative/g, "").replace(/\bparty\b/g, "").replace(/[^a-z]/g, "");

// The party they belonged to on a day, from the record's party spells.
export function partyOn(spells, day) {
  return (spells ?? []).find(([, start, end]) => start && start <= day && (!end || day <= end))?.[0] ?? null;
}

// The party whose colour the chart uses at a moment: the spell covering it, else the last one begun before it, else the first.
export function partyAt(spells, t) {
  const day = isoDay(t);
  const dated = (spells ?? []).filter(([, start]) => start);
  return partyOn(dated, day) ?? dated.filter(([, start]) => start <= day).pop()?.[0] ?? dated[0]?.[0] ?? null;
}

// { rows: [{ party, name, colour, votes, share }], majority, majorityPct, turnout, source } or null if this vote is not held here.
// `won` and `party` guard against a seat of the same name being a different contest: a win is only shown if their party came first.
export function resultFor({ seat, day, won, party }, { history, current, names, byElections }) {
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
        rows: row.c.map(([name, share, votes], i) => ({ party: name, name: names?.[year]?.[key]?.[i] ?? null, colour: history.parties?.[name] ? `#${history.parties[name]}` : null, votes, share })),
        majority: row.m, majorityPct: row.p, turnout: row.t, source: "Democracy Club",
      };
    }
  }
  const by = !found && byElections?.[`${day}|${key}`];
  if (by) {
    found = {
      rows: by.rows.map(([name, theirParty, colour, votes]) => ({ party: theirParty, name, colour: colour ? `#${colour}` : null, votes, share: (votes / by.total) * 100 })),
      majority: by.majority, majorityPct: (by.majority / by.total) * 100, turnout: by.turnout, source: "UK Parliament",
    };
  }
  if (!found) return null;
  // Parliament lists the Speaker as an independent at the polls
  const theirs = plain(party) === "speaker" ? ["speaker", "independent"] : [plain(party)];
  if (won && party && !theirs.includes(plain(found.rows[0].party))) return null;
  return found;
}

const hex = (c) => String(c ?? "").replace("#", "").toLowerCase();

// Is a candidate someone who has sat as an MP? Only then is there an official photograph. Namesakes are the risk, so a name is not enough: they must also have held
// this seat, or be of the same party, and only one such person may fit. `members` is [{ id, name, party, colour, seat }].
export function memberFor({ name, party, colour, seat }, members) {
  const wanted = plainName(name);
  if (!wanted) return null;
  const named = members.filter((m) => plainName(m.name) === wanted);
  const only = (list) => { const ids = [...new Set(list.map((m) => m.id))]; return ids.length === 1 ? ids[0] : null; };
  const held = only(named.filter((m) => m.seat === seatKey(seat)));
  if (held) return held;
  return only(named.filter((m) => plain(m.party) === plain(party) || (colour && hex(m.colour) === hex(colour) && hex(colour) !== "909090")));
}
