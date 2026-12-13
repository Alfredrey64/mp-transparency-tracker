// What the two registers record about each donor or payer, gathered under one name for all their spellings: the types of donor they
// give, any company registration numbers, and what MPs wrote about a payer's business. The industry labels are decided from this.

import { donorRecords, field } from "../interests/interestRows.js";

// interests: the register of MPs' interests. partyRows: saved party donations. keyOf: donorKeyWith(links).
// Returns name => { statuses, numbers, described }.
export function donorEvidenceFrom(interests, partyRows, keyOf) {
  const known = new Map();
  const entryFor = (name) => {
    const key = name ? keyOf(name) : "";
    if (!key) return null;
    if (!known.has(key)) known.set(key, { statuses: [], numbers: new Set(), described: new Set() });
    return known.get(key);
  };
  const add = (name, status, number, described) => {
    const entry = entryFor(name);
    if (!entry) return;
    if (status) entry.statuses.push(status);
    if (number) entry.numbers.add(number);
    if (described) entry.described.add(described.replace(/\s+/g, " ").trim());
  };
  for (const item of interests) {
    add(field(item, "DonorName"), field(item, "DonorStatus"), null);
    for (const r of donorRecords(item)) add(r.name, null, r.companyNumber);
    // A payer or a visit's funder has no donor type, only a yes or no for "a private individual".
    if (field(item, "PayerIsPrivateIndividual") === true) add(field(item, "PayerName"), "Individual");
    for (const donor of item.fields?.find((f) => f.name === "Donors")?.values ?? []) {
      if (donor.find((f) => f.name === "IsPrivateIndividual")?.value === true) add(donor.find((f) => f.name === "Name")?.value, "Individual");
    }
    add(field(item, "PayerName"), null, null, field(item, "PayerNatureOfBusiness"));
    add(field(item, "UltimatePayerName"), null, null, field(item, "UltimatePayerNatureOfBusiness"));
  }
  for (const row of partyRows) add(row.donor_name, row.donor_status, row.company_registration_number);
  return (name) => {
    const entry = known.get(keyOf(name));
    return { statuses: entry?.statuses ?? [], numbers: [...(entry?.numbers ?? [])], described: [...(entry?.described ?? [])] };
  };
}
