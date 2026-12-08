// The written plain line for a bill (data/billLines.js), worded for where the bill has got to. Null for a bill with no line, or whose
// official title has changed since the line was written. The row needs bill_id, long_title, current_stage, is_act and is_defeated.
import { billEnd } from "./billStatus";
import { BILL_LINES } from "../data/billLines";
import { fingerprint } from "./billText";

const LEAD = { act: "A law to", defeated: "A bill, now defeated, to", withdrawn: "A bill, now withdrawn, to", fell: "A bill, which ran out of time, to" };

export function billLine(bill) {
  const hit = BILL_LINES[bill?.bill_id];
  if (!hit || hit[0] !== fingerprint(bill.long_title)) return null;
  const lead = LEAD[billEnd(bill)] ?? "Would";
  return `${lead} ${hit[1]}.`;
}
