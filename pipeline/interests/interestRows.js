// Turns a register entry into the row the site saves, taking the donor and the amount from Parliament's own fields.
// (They used to be guessed from the one-line summary, which for a payment reads "Payment received on 3 May 2026 - £500",
// so the date was saved as the donor.)

import { isDonorName } from "../../frontend/src/lib/donorNameRules.js";

export const field = (item, name) => item?.fields?.find((f) => f.name === name)?.value ?? null;

const text = (value) => {
  const s = typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "";
  return isDonorName(s) ? s : null;
};

// The older reading of the summary line, kept for an entry with no fields.
function fromSummary(summary) {
  const match = String(summary ?? "").match(/^(.*?)\s*-\s*£\s*([\d,]+(?:\.\d{1,2})?)/);
  return match ? { donor: text(match[1]), value: parseFloat(match[2].replace(/,/g, "")) } : { donor: null, value: null };
}

export function entryValue(item) {
  const value = field(item, "Value");
  if (value !== null && value !== "" && !Number.isNaN(Number(value))) return Number(value);
  return fromSummary(item.summary).value;
}

// Who the money came from. A payment for work carries no name of its own: it is on the job it belongs to (parent).
// Where an agency or chambers passed it on, whoever really paid is named instead.
export function entryDonor(item, parent) {
  const named = text(field(item, "DonorName")) ?? text(field(item, "UltimatePayerName")) ?? text(field(item, "PayerName")) ?? text(field(parent, "PayerName"));
  return named ?? fromSummary(item.summary).donor;
}

export function entryRow(item, politicianId, parent) {
  const value = entryValue(item);
  return {
    parliament_interest_id: item.id,
    politician_id: politicianId,
    category: item.category?.name ?? null,
    summary: item.summary ?? null,
    donor_name: value === null ? null : entryDonor(item, parent),
    value_amount: value,
    date_registered: item.registrationDate ?? item.publishedDate ?? null,
    source_url: `https://interests-api.parliament.uk/api/v1/Interests/${item.id}`,
  };
}

// The rows for one entry. A visit abroad lists everyone who paid towards it, each with their own sum, so it is one row for
// each of them: the first under the entry's own number, any others under numbers of their own (below zero, so they cannot
// clash with a real entry).
export function entryRows(item, politicianId, parent) {
  const base = entryRow(item, politicianId, parent);
  const donors = item.fields?.find((f) => f.name === "Donors")?.values ?? [];
  if (!donors.length) return [base];
  return donors.map((donor, n) => {
    const get = (name) => donor.find((f) => f.name === name)?.value ?? null;
    const value = get("Value") !== null && get("Value") !== "" && !Number.isNaN(Number(get("Value"))) ? Number(get("Value")) : null;
    return {
      ...base,
      parliament_interest_id: n === 0 ? item.id : extraRowId(item.id, n + 1),
      source_url: n === 0 ? base.source_url : `${base.source_url}#donor-${n + 1}`,
      donor_name: value === null ? null : text(get("Name")),
      value_amount: value,
    };
  });
}
export const extraRowId = (entryId, n) => -(entryId * 100 + n);

// Every name in one entry, with what the register says about it, for working out which spellings are one donor.
export function donorRecords(item) {
  const out = [];
  const add = (name, individual, companyNumber) => text(name) && out.push({ name: text(name), individual, companyNumber });
  add(field(item, "DonorName"), field(item, "DonorStatus") === "Individual", field(item, "DonorCompanyIdentifier"));
  add(field(item, "PayerName"), false, null);
  add(field(item, "UltimatePayerName"), false, null);
  for (const donor of item.fields?.find((f) => f.name === "Donors")?.values ?? []) add(donor.find((f) => f.name === "Name")?.value, false, null);
  return out;
}

// The rows to delete: a second copy of an entry, left with no entry number by an early version of the collector.
export function spareCopies(rows) {
  const numbered = new Set(rows.filter((r) => r.parliament_interest_id != null).map((r) => r.source_url));
  return rows.filter((r) => r.parliament_interest_id == null && r.source_url && numbered.has(r.source_url)).map((r) => r.id);
}

// Saved rows whose donor is really a payment's date line.
export const namesToMend = (rows) => rows.filter((r) => r.value_amount != null && r.donor_name && !isDonorName(r.donor_name) && r.parliament_interest_id != null);
