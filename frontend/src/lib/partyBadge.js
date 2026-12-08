// The short line on each of an MP's votes: with their party, against it, or neither. "Party" means how most of the party's MPs voted, and,
// where a manifesto promise covers the vote (data/votePledges.js), the promise itself.
import { VOTE_PLEDGES } from "../data/votePledges";
import { NO_PARTY_LINE } from "../data/freeVotes";
import { partyKeyOf } from "./partyKey";

const NO_PARTY = ["independent", "speaker"];

// Null when there is nothing honest to say: no party, or the figure was not loaded.
export function voteBadge(vote, partyName) {
  const name = String(partyName ?? "").toLowerCase();
  if (!name || NO_PARTY.includes(name)) return null;
  const key = partyKeyOf(name);
  const id = String(vote.division_id);

  // A whole party can go against its own promise, so this comes before the comparison with its MPs.
  const broke = (VOTE_PLEDGES[key] ?? []).some((p) => id in p.votes && vote.voted_aye !== (p.votes[id] === "for"));
  if (broke) return { tone: "against", text: "Voted against party promise" };

  if (id in NO_PARTY_LINE) {
    const only = NO_PARTY_LINE[id];
    if (!only) return { tone: "none", text: "Free vote: no party side" };
    if (only.includes(key)) return { tone: "none", text: "No clear party side" };
  }
  if (vote.voted_with_party_majority === true) return { tone: "with", text: "Voted in line with party" };
  if (vote.voted_with_party_majority === false) return { tone: "against", text: "Voted against party" };
  if (vote.voted_with_party_majority === null) return { tone: "none", text: "No clear party side" };
  return null;
}
