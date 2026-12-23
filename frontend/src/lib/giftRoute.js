// Where a gift to a party in Great Britain ends up, by the Electoral Commission's rules as set out on How political funding rules work. Pure, so it can be tested.

export const COUNTS_OVER = 500; // a gift of this or less is not a donation in law
export const PUBLISHED_OVER = 11180; // the year's total from one source that has to be reported

export const GIVERS = [
  { key: "voter", label: "A voter", note: "on a UK electoral register", allowed: true },
  { key: "company", label: "A UK company", note: "that does business here", allowed: true },
  { key: "union", label: "A trade union", note: "registered in the UK", allowed: true },
  { key: "abroad", label: "A company abroad", note: "not registered in the UK", allowed: false, why: "A company that is not registered in the UK is not allowed to give." },
  { key: "charity", label: "A charity", note: "", allowed: false, why: "Charity law does not let charities give to parties." },
  { key: "unknown", label: "Someone unknown", note: "no name to check", allowed: false, why: "The party cannot check who this is, so it cannot keep it." },
];

export const ENDS = {
  ignored: { title: "Outside the rules", short: "Not a donation in law" },
  back: { title: "Sent back", short: "Returned within 30 days" },
  kept: { title: "Kept", short: "Accepted, not published" },
  published: { title: "Kept and published", short: "On the public register" },
};

const pounds = (n) => `£${n.toLocaleString("en-GB")}`;

// `stop` is the last check the gift reaches (0, 1 or 2), `answers` what each check it reached said, and `say` the outcome in a sentence. `amount` is all this giver has
// given the central party this calendar year.
export function giftRoute(giverKey, amount) {
  const giver = GIVERS.find((g) => g.key === giverKey) ?? GIVERS[0];
  if (amount <= COUNTS_OVER) {
    return { stop: 0, answers: [false], end: "ignored", say: `${pounds(amount)} is not a donation in law, so there is nothing to check or record. Splitting a bigger gift into small ones to get round the checks is an offence.` };
  }
  if (!giver.allowed) {
    const where = giver.key === "unknown" ? "It goes back to whoever sent it, or their bank. If neither can be found it goes to the Electoral Commission and on to the Treasury." : "It goes back within 30 days, and the party has to report that it did.";
    return { stop: 1, answers: [true, false], end: "back", say: `${giver.why} ${where}` };
  }
  if (amount <= PUBLISHED_OVER) {
    return { stop: 2, answers: [true, true, false], end: "kept", say: `The party may keep ${pounds(amount)}. It is not published unless this giver’s gifts add up to more than ${pounds(PUBLISHED_OVER)} in the year.` };
  }
  return { stop: 2, answers: [true, true, true], end: "published", say: `The party may keep ${pounds(amount)}, and must report it. The Electoral Commission publishes the giver’s name and the amount.` };
}
