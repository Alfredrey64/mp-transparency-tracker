// Commons votes with no party side to be for or against, so nobody is marked as voting against their party on them. Parliament does not
// publish whips' instructions: add a vote here only when the record says it was a free vote (search Hansard for "free vote" that day), or
// the party was visibly split.
// divisionId: { free: "all" or the party keys (lib/partyKey.js) given a free vote } or { split: [party keys] }.
export const NO_PARTY_LINE = {
  2427: { free: "all" }, // assisted dying: motion to end the debate, 11 September 2026
  2428: { free: "all" }, // assisted dying: second reading, "there is no party line on either side"
  2498: { free: ["conservative"] }, // restoring Parliament's buildings: "on the Opposition Benches, it is subject to a free vote"
  2505: { split: ["labour"] }, // Heathrow third runway: ten minute rule motion
  // Restoring Parliament's buildings, 8 December 2026. Clive Betts: "Government Members have been allowed a free vote on this motion". The Leader of the House, of the Conservatives:
  // an earlier debate was whipped for them, "The debate today is not".
  2521: { free: ["labour", "conservative"] },
  2522: { free: ["labour", "conservative"] },
  2523: { free: ["labour", "conservative"] },
};

// "free", "split" or null for one party in one division.
export function noPartySide(divisionId, partyKey) {
  const entry = NO_PARTY_LINE[divisionId];
  if (entry?.free && (entry.free === "all" || entry.free.includes(partyKey))) return "free";
  return entry?.split?.includes(partyKey) ? "split" : null;
}
