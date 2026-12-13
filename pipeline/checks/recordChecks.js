// recordChecks.js
//
// Compares what is saved (and so what the site shows) with what Parliament's own records say today. Each function answers with one plain line per thing that is wrong.

import { billRow } from "../bills/billRows.js";
import { voteRows } from "../votes/voteRows.js";
import { REMOVED } from "../../frontend/src/lib/billStatus.js";

const BILL_FIELDS = ["short_title", "long_title", "current_stage", "current_house", "is_act", "is_defeated", "next_sitting_date"];
// Parliament goes on editing a record during the day. One changed since the fetch is tomorrow's business, not an error.
const SETTLED_MS = 6 * 60 * 60 * 1000;

const same = (a, b) => (a ?? null) === (b ?? null);

// saved: the bill's row. official: Parliament's record, or null if it has none.
export function billProblems(saved, official, { session, now = new Date() }) {
  const name = `Bill ${saved.bill_id} (${saved.short_title})`;
  if (!official) return saved.current_stage === REMOVED ? [] : [`${name}: Parliament no longer has it, but the site still lists it`];
  if (official.lastUpdate && now - new Date(`${official.lastUpdate.slice(0, 19)}Z`) < SETTLED_MS) return [];
  const want = billRow(official, { session, today: now.toISOString().slice(0, 10) });
  return BILL_FIELDS.filter((f) => !same(saved[f], want[f]))
    .map((f) => (f === "long_title" ? `${name}: its official description has changed` : `${name}: ${f} is "${saved[f] ?? ""}" here but "${want[f] ?? ""}" in Parliament's record`));
}

const VOTE_FIELDS = [["voted_aye", "side"], ["voted_with_party_majority", "with or against the party"], ["aye_count", "For total"], ["no_count", "Against total"], ["title", "title"], ["date", "date"]];

// saved: every saved row for the division. memberIdToPolitician: the MPs tracked.
export function voteProblems(division, saved, memberIdToPolitician) {
  const name = `Division ${division.DivisionId}`;
  const { rows, problem } = voteRows(division, memberIdToPolitician);
  if (problem) return [`${name}: Parliament's record cannot be checked because ${problem}`];
  // A row left behind for someone no longer an MP is not shown anywhere, so only the MPs tracked are compared.
  const tracked = new Set([...memberIdToPolitician.values()].map((p) => p.id));
  const have = new Map(saved.filter((r) => tracked.has(r.politician_id)).map((r) => [r.politician_id, r]));
  const out = [];
  let missing = 0;
  const wrong = new Map();
  for (const want of rows) {
    const got = have.get(want.politician_id);
    have.delete(want.politician_id);
    if (!got) { missing++; continue; }
    for (const [field, label] of VOTE_FIELDS) if (!same(got[field], want[field])) wrong.set(label, (wrong.get(label) ?? 0) + 1);
  }
  if (missing) out.push(`${name}: ${missing} MP vote(s) in Parliament's record are not saved`);
  for (const [label, n] of wrong) out.push(`${name}: the ${label} is wrong on ${n} saved vote(s)`);
  if (have.size) out.push(`${name}: ${have.size} saved vote(s) are not in Parliament's record`);
  return out;
}
