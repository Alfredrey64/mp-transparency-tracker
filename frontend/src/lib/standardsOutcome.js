// The badge on each Standards & Sanctions card. A checked entry in data/standardsReportDetails.json says what the outcome was; it is never guessed from its wording.
// A report that has only the automatic summary (Parliament's own "We recommend ..." sentences) is read narrowly, and gets no badge when that is not clear.

export const OUTCOMES = {
  suspension: "Suspension",
  apology: "Apology",
  "pass-revoked": "Pass revoked",
  censured: "Censured",
  "no-action": "No further action",
  "no-sanction-possible": "Breach, no sanction possible",
  "no-breach": "No breach found",
};

// What each outcome means for the person, for someone who does not know the standards system. The recall rule is the Recall of MPs Act 2015.
const MEANS = {
  suspension: "A suspension bars an MP from the Commons for a set time. At 10 sitting days or more, voters can start a recall petition: if one in ten sign it, the seat goes to a by-election.",
  apology: "The MP has to say sorry to the Commons, in person or in writing. They keep their seat and are not barred.",
  "pass-revoked": "Former MPs can hold a pass into Parliament's buildings. Taking it away is a penalty for someone who is no longer an MP.",
  censured: "A formal statement that what they did was wrong. It does not bar them from the Commons.",
  "no-action": "The Committee looked into it and decided that no penalty was needed.",
  "no-sanction-possible": "A rule was broken, but the person had left the Commons, so there was no penalty the Committee could apply.",
  "no-breach": "The Committee found that no rule was broken.",
};

// The meaning of an outcome, with "paid advocacy" explained where the story uses the words.
export function outcomeMeans(key, story = "") {
  const jargon = /paid advocacy/i.test(story) ? " \"Paid advocacy\" means pushing in Parliament for someone who is paying you, which is banned." : "";
  return MEANS[key] ? `${MEANS[key]}${jargon}` : null;
}

export const AFTER = {
  resigned: "then resigned",
  recalled: "then recalled",
  "stood-down": "then stood down",
};

function fromWording(sanction) {
  const s = sanction.toLowerCase();
  if (/pass (should )?be revoked/.test(s)) return "pass-revoked";
  if (/\bbe suspended from the service of the house\b/.test(s)) return "suspension";
  if (/\b(should|to) (make an apology|apologise)\b/.test(s)) return "apology";
  if (/\brecommend(ed)? no further action\b/.test(s)) return "no-action";
  return null;
}

// { key, after, label, checked } or null.
export function outcomeFor(detail) {
  if (!detail) return null;
  const key = detail.outcome ?? fromWording(detail.sanction ?? "");
  if (!OUTCOMES[key]) return null;
  const after = AFTER[detail.after] ? detail.after : null;
  return { key, after, label: after ? `${OUTCOMES[key]}, ${AFTER[after]}` : OUTCOMES[key], checked: Boolean(detail.outcome) };
}
