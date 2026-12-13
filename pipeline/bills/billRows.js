// billRows.js
//
// What one bill record from Parliament's Bills API becomes in the bills table. The table has no column for "withdrawn" or "ran out of time", so those are written where the
// stage would be (see frontend/src/lib/billStatus.js), and a bill in either state has nothing scheduled.

import { FELL, WITHDRAWN } from "../../frontend/src/lib/billStatus.js";

// More bills than this vanishing in one day means the API is broken, not that Parliament has deleted them, so none is marked as deleted.
export const MOST_REMOVED = 10;

// The session of Parliament now sitting: the newest one any bill belongs to.
export const currentSession = (bills) => Math.max(0, ...(bills ?? []).flatMap((b) => b.includedSessionIds ?? [])) || null;

export function nextSittingDate(stage, today) {
  const days = (stage?.stageSittings ?? []).map((s) => String(s.date ?? "").slice(0, 10)).filter((d) => d >= today);
  return days.sort()[0] ?? null;
}

export function howItStopped(bill, session) {
  if (bill.isAct) return null;
  if (bill.billWithdrawn) return WITHDRAWN;
  // A bill that was not carried into the session now sitting can go no further.
  if (session && !bill.isDefeated && bill.includedSessionIds?.length && !bill.includedSessionIds.includes(session)) return FELL;
  return null;
}

export function billRow(bill, { session, today }) {
  const sponsor = bill.sponsors?.[0];
  const stopped = howItStopped(bill, session);
  const over = stopped || bill.isAct || bill.isDefeated;
  return {
    bill_id: bill.billId,
    short_title: bill.shortTitle ?? null,
    long_title: bill.longTitle ?? null,
    summary: bill.summary ?? null,
    current_stage: stopped ?? bill.currentStage?.description ?? null,
    current_house: bill.currentHouse ?? null,
    is_act: bill.isAct ?? false,
    is_defeated: bill.isDefeated ?? false,
    sponsor_name: sponsor?.member?.name ?? null,
    sponsor_party: sponsor?.member?.party ?? null,
    sponsor_member_id: sponsor?.member?.memberId ?? null,
    sponsoring_department: sponsor?.organisation?.name ?? null,
    next_sitting_date: over ? null : nextSittingDate(bill.currentStage, today),
    last_updated: bill.lastUpdate ?? null,
    source_url: `https://bills.parliament.uk/bills/${bill.billId}`,
  };
}
