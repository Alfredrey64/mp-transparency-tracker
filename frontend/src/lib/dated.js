// Whether something drawn by hand for one Budget can still be shown as it is. Pure, so it can be tested without waiting for the next Budget.

// `shown` is the day of the Budget or forecast it was drawn for, `ends` the last day its figures are the current ones (a tax year's end, say), `latest` the newest
// Budget or statement the daily refresh has found (data/latestBudget.json). Dates are "YYYY-MM-DD".
// The Budget the hand-made pictures of one (on How the Budget works, and the money-flow diagram) were last drawn for. Move it on when they are redrawn.
export const BUDGET_SHOWN = "2026-10-28";

export function datedState({ shown, ends = null, latest = null, today }) {
  return { newer: latest?.date > shown ? latest : null, ended: Boolean(ends) && today > ends };
}
