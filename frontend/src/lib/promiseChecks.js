// For one MP: each promise of their party that has come to a vote, and whether their votes matched it.
import { VOTE_PLEDGES } from "../data/votePledges";

export function promiseChecks(partyKey, votes) {
  const byDivision = new Map((votes ?? []).map((v) => [String(v.division_id), v]));
  return (VOTE_PLEDGES[partyKey] ?? []).map((pledge) => {
    const cast = Object.entries(pledge.votes)
      .filter(([id]) => byDivision.has(id))
      .map(([id, way]) => ({ vote: byDivision.get(id), kept: byDivision.get(id).voted_aye === (way === "for") }));
    const kept = cast.filter((c) => c.kept).length;
    const verdict = !cast.length ? "none" : kept === cast.length ? "kept" : kept === 0 ? "against" : "mixed";
    return { promise: pledge.promise, page: pledge.page, verdict, votes: cast.map((c) => c.vote).sort((a, b) => String(b.date).localeCompare(String(a.date))) };
  });
}

export const VERDICTS = { kept: "Voted in line with the promise", against: "Voted against party promise", mixed: "Voted both ways", none: "No vote recorded" };
