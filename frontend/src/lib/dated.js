// Whether something drawn by hand for one Budget can still be shown as it is. Pure, so it can be tested without waiting for the next Budget.

// `shown` is the day of the Budget or forecast it was drawn for, `ends` the last day its figures are the current ones (a tax year's end, say), `latest` the newest
// Budget or statement the daily refresh has found (data/latestBudget.json). Dates are "YYYY-MM-DD".
// The Budget the hand-made pictures of one (on How the Budget works, and the money-flow diagram) were last drawn for. Move it on when they are redrawn.
export const BUDGET_SHOWN = "2026-10-28";

// A sentence about something still to come stops being true the day after it was due. This gives the first wording up to and including `iso`, and the second from then
// on, so a page never goes on promising a date that has passed while someone catches up on what happened (scripts/content-ledger.mjs asks them to).
export const upTo = (iso, ahead, after, today = new Date().toISOString().slice(0, 10)) => (today > iso ? after : ahead);

export function datedState({ shown, ends = null, latest = null, today }) {
  return { newer: latest?.date > shown ? latest : null, ended: Boolean(ends) && today > ends };
}
