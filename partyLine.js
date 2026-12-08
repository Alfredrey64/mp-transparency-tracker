// Which way each party went in a Commons division, for "voted with or against their party". Whips' instructions are never published, so a
// party only has a side when its MPs turned out and plainly agreed.
import { NO_PARTY_LINE } from "./frontend/src/data/freeVotes.js";
import { partyKeyOf } from "./frontend/src/lib/partyKey.js";

const AGREED = 0.8; // below this share the party was split, and nobody is marked as going against it
// Below this share of the party voting, it was staying away: the few who did vote were not following anyone. (Labour abstained on the
// early release motion of 7 July 2026, and 11 of its MPs voted for it.)
const TURNED_OUT = 0.25;
const NO_PARTY = ["independent", "speaker"];

// votes: [[party at the time of the vote, voted aye]], as the division record gives them (Co-op MPs are listed as Labour); away: the
// party of each MP with no vote recorded. Returns a function giving true (with), false (against) or null (no side) for one MP's vote.
export function partyLine(divisionId, votes, away = []) {
  const tallies = new Map();
  for (const [party, aye] of votes) {
    if (!party) continue;
    const t = tallies.get(party) ?? { aye: 0, no: 0 };
    aye ? t.aye++ : t.no++;
    tallies.set(party, t);
  }
  const missed = new Map();
  for (const party of away) missed.set(party, (missed.get(party) ?? 0) + 1);
  const only = NO_PARTY_LINE[divisionId];

  return (party, votedAye) => {
    if (!party || NO_PARTY.includes(party.toLowerCase())) return null;
    if (divisionId in NO_PARTY_LINE && (!only || only.includes(partyKeyOf(party)))) return null;
    const t = tallies.get(party);
    const total = t ? t.aye + t.no : 0;
    if (total < 2 || total / (total + (missed.get(party) ?? 0)) < TURNED_OUT) return null;
    if (Math.max(t.aye, t.no) / total < AGREED) return null;
    return votedAye === t.aye > t.no;
  };
}
