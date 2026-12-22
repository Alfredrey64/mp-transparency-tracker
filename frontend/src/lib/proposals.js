// Where a proposal has got to, from the records alone: a government bill in Parliament, an Act, or a consultation. Nothing here is typed by hand, and a stage is only
// claimed when a record says so.

import { isGovernmentBill } from "./bills";

export const PATHS = {
  law: ["Announced", "Consultation", "Bill in Parliament", "Law"],
  guidance: ["Announced", "Consultation", "Guidance"],
  policy: ["Announced", "Due to start"],
};

export function progressOf(proposal, { bills = [], consultations = [], since, today = new Date() }) {
  const steps = PATHS[proposal.path];
  const out = { steps, at: 0, note: "", link: null, overdue: false };
  const consultation = consultations.find((c) => proposal.consultation?.test(c.title) && c.published >= since);
  if (consultation && proposal.path !== "policy") Object.assign(out, { at: 1, note: `Consultation: ${consultation.title}`, link: consultation.url });
  else if (consultation) Object.assign(out, { note: `Being consulted on: ${consultation.title}`, link: consultation.url });
  if (proposal.path === "law") {
    const bill = bills.filter((b) => isGovernmentBill(b) && proposal.bill?.test(b.short_title ?? "") && String(b.last_updated ?? "").slice(0, 10) >= since && !b.is_defeated)
      .sort((a, b) => Number(b.is_act) - Number(a.is_act))[0];
    if (bill?.is_act) Object.assign(out, { at: 3, note: `${bill.short_title} is law`, link: bill.source_url });
    else if (bill) Object.assign(out, { at: 2, note: `${bill.short_title}: ${bill.current_stage ?? "introduced"}${bill.current_house ? `, ${bill.current_house}` : ""}`, link: bill.source_url });
  }
  out.overdue = proposal.path === "policy" && Boolean(proposal.due) && today.getUTCFullYear() > proposal.due;
  return out;
}
