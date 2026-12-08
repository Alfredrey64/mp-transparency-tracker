// What the two registers record about each donor, gathered under one name for all their spellings: the types of donor they give
// and any company registration numbers. The industry labels are decided from this.

import { donorRecords, field } from "./interestRows.js";

// interests: the register of MPs' interests. partyRows: saved party donations. keyOf: donorKeyWith(links).
// Returns name => { statuses, numbers }.
export function donorEvidenceFrom(interests, partyRows, keyOf) {
  const known = new Map();
  const add = (name, status, number) => {
    const key = name ? keyOf(name) : "";
    if (!key) return;
    const entry = known.get(key) ?? { statuses: [], numbers: new Set() };
    if (status) entry.statuses.push(status);
    if (number) entry.numbers.add(number);
    known.set(key, entry);
  };
  for (const item of interests) {
    add(field(item, "DonorName"), field(item, "DonorStatus"), null);
    for (const r of donorRecords(item)) add(r.name, null, r.companyNumber);
  }
  for (const row of partyRows) add(row.donor_name, row.donor_status, row.company_registration_number);
  return (name) => {
    const entry = known.get(keyOf(name));
    return { statuses: entry?.statuses ?? [], numbers: [...(entry?.numbers ?? [])] };
  };
}
