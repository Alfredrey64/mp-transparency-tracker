// The written plain line for a bill (data/billLines.js), worded for where the bill has got to. Null for a bill with no line, or whose
// official title has changed since the line was written. The row needs bill_id, long_title, is_act and is_defeated.
import { BILL_LINES } from "../data/billLines";
import { fingerprint } from "./billText";

export function billLine(bill) {
  const hit = BILL_LINES[bill?.bill_id];
  if (!hit || hit[0] !== fingerprint(bill.long_title)) return null;
  const lead = bill.is_act ? "A law to" : bill.is_defeated ? "A bill, now defeated, to" : "Would";
  return `${lead} ${hit[1]}.`;
}
