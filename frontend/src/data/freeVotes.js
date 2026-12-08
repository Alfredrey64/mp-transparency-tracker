// Commons votes with no party side to be for or against, so nobody is marked as voting against their party on them. Parliament does not
// publish whips' instructions: add a vote here only when it was plainly a free vote, or the party was visibly split.
// divisionId: null for every party, or the party keys (lib/partyBadge.js) it applies to.
export const NO_PARTY_LINE = {
  2427: null, // assisted dying: motion to end the debate, 11 September 2026
  2428: null, // assisted dying: second reading, 11 September 2026
  2505: ["labour"], // Heathrow third runway: ten minute rule motion
};
