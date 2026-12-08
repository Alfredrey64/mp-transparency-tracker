import { plainPoints } from "./billPlain";

// What opens under a bill's one-line summary: the official long title read clause by clause in everyday words, then the official wording itself.
// A bill from Parliament's list (one with a bill_id) has a written line above it, so the official wording is always offered to check it against.
// Otherwise returns null when opening it would only repeat the summary (a title with a single clause).
export const MAX_POINTS = 6;

export function billMore(bill) {
  const longTitle = String(bill?.long_title ?? "").replace(/\s+/g, " ").trim();
  if (!longTitle) return null;
  const points = plainPoints(longTitle);
  if (points.length < 2 && !bill.bill_id) return null;
  return { points: points.slice(0, MAX_POINTS), extra: Math.max(0, points.length - MAX_POINTS), official: longTitle };
}
