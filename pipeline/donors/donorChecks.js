// Compares the saved rows with Parliament's register, for the daily check. Pure, so it can be tested.

import { entryRows } from "../interests/interestRows.js";

// Entries published while the run was going are not a fault.
export const MOST_MISSING = 15;

// saved: rows from the table. register: every entry in the published register. mps: Map(Parliament member id -> politician row id).
export function donorProblems(saved, register, mps) {
  const problems = [];
  const byId = new Map(register.map((item) => [item.id, item]));
  const copies = new Map();
  for (const row of saved) if (row.source_url) copies.set(row.source_url, (copies.get(row.source_url) ?? 0) + 1);
  const twice = [...copies.values()].filter((n) => n > 1).length;
  if (twice) problems.push(`${twice} register entries are saved more than once`);

  const savedById = new Map(saved.filter((r) => r.parliament_interest_id != null).map((r) => [r.parliament_interest_id, r]));
  const missing = register.filter((item) => mps.has(item.member?.id) && !savedById.has(item.id));
  if (missing.length > MOST_MISSING) problems.push(`${missing.length} register entries are not saved, for example ${missing.slice(0, 3).map((m) => m.id).join(", ")}`);

  const wrong = [];
  for (const item of register) {
    const first = savedById.get(item.id);
    if (!first) continue;
    for (const want of entryRows(item, first.politician_id, byId.get(item.parentInterestId))) {
      const row = savedById.get(want.parliament_interest_id);
      if (!row) wrong.push(`${item.id}: no row for the £${want.value_amount} from "${want.donor_name}"`);
      else if (Math.abs((want.value_amount ?? 0) - (row.value_amount ?? 0)) > 0.005) wrong.push(`${item.id}: £${row.value_amount} saved, £${want.value_amount} in the register`);
      // The payer's name can be on a job that has left the published register; the collector reads it by number, this check does not.
      else if (item.parentInterestId && !byId.has(item.parentInterestId)) continue;
      else if (want.donor_name !== row.donor_name) wrong.push(`${item.id}: "${row.donor_name}" saved, "${want.donor_name}" in the register`);
    }
  }
  if (wrong.length) problems.push(`${wrong.length} entries differ from the register: ${wrong.slice(0, 5).join("; ")}`);

  const dated = saved.filter((r) => r.value_amount != null && /^(payment (received|expected)|agreement\b)/i.test(r.donor_name ?? "")).length;
  if (dated) problems.push(`${dated} rows still name a payment's date as the donor`);
  return problems;
}
