// How a bill ended, when it is no longer going through Parliament. The bills table has no column for "withdrawn" or "ran out of time", so fetch-bills.js writes one of these words
// where the stage would be. No imports: the data scripts read this file too.
export const WITHDRAWN = "Withdrawn";
export const FELL = "Fell"; // not passed before its session of Parliament ended, so it can go no further
export const REMOVED = "Removed"; // Parliament has deleted the record (a bill entered twice, say), so the site no longer lists it

export const stillListed = (rows) => (rows ?? []).filter((b) => b?.current_stage !== REMOVED);

// "act", "defeated", "withdrawn", "fell", or null while the bill is still going.
export function billEnd(bill) {
  if (bill?.is_act) return "act";
  if (bill?.current_stage === WITHDRAWN) return "withdrawn";
  if (bill?.current_stage === FELL) return "fell";
  return bill?.is_defeated ? "defeated" : null;
}

// For a card or a list: null while the bill is still going.
export const END_LABEL = { act: "Now law", defeated: "Defeated", withdrawn: "Withdrawn", fell: "Ran out of time" };

// The stage in words, for a line that shows only that.
export const stageText = (bill) => (bill?.current_stage === FELL ? END_LABEL.fell : (bill?.current_stage ?? null));

// A whole sentence about an ended bill, or null while it is still going.
export const END_SENTENCE = {
  act: "It has become law.",
  defeated: "It was defeated.",
  withdrawn: "It was withdrawn, so it will not become law.",
  fell: "It ran out of time when the session of Parliament ended, so it will not become law.",
};
