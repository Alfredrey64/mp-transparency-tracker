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
