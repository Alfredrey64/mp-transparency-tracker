// What kind of donor each is, from the type the two registers themselves record: nothing is guessed from a name.
// No imports, so the daily scripts use exactly the same rules as the pages.

export const DONOR_TYPES = {
  person: "Individual people",
  company: "Companies",
  union: "Trade unions",
  association: "Clubs and associations",
  other: "Other organisations",
};

// The registers' own words, lower-cased (they differ in capitals and in "Registered Party" against "Registered Political Party").
const BY_STATUS = {
  individual: "person",
  company: "company",
  "limited liability partnership": "company",
  "building society": "company",
  "trade union": "union",
  "unincorporated association": "association",
  trust: "other",
  "friendly society": "other",
  "registered party": "other",
  "registered political party": "other",
  "impermissible donor": "other",
  "public fund": "public",
  other: "other",
};

// null for a word neither register has used before. The daily check fails on one.
export const typeOfStatus = (status) => BY_STATUS[String(status ?? "").trim().toLowerCase()] ?? null;

// The type most records give a donor, or null if they are evenly split. `statuses`: every status recorded for them.
export function mainType(statuses) {
  const counts = new Map();
  for (const type of (statuses ?? []).map(typeOfStatus).filter(Boolean)) counts.set(type, (counts.get(type) ?? 0) + 1);
  const [first, second] = [...counts].sort((a, b) => b[1] - a[1]);
  if (!first || (second && second[1] === first[1])) return null;
  return first[0];
}

// Party donations by donor type, biggest first. Public money is not from a donor, so it is left out.
export function byDonorType(rows) {
  const totals = new Map();
  let all = 0;
  for (const row of rows ?? []) {
    const type = typeOfStatus(row.donor_status) ?? "other";
    const value = Number(row.value) || 0;
    if (type === "public" || value <= 0) continue;
    totals.set(type, (totals.get(type) ?? 0) + value);
    all += value;
  }
  return [...totals].map(([type, total]) => ({ type, label: DONOR_TYPES[type], total, share: total / all })).sort((a, b) => b.total - a.total);
}
