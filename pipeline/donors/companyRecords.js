// What is kept from a Companies House profile, and which numbers need asking about today. No fetching here.
import { companyNumberOf } from "./sectorTagging.js";

const MONTH = 30 * 24 * 60 * 60 * 1000;
const MOST_IN_ONE_RUN = 900; // about eight minutes of polite asking; the rest wait for tomorrow

// { made, codes, status, seen } from the API's profile. A number Companies House does not know is remembered as such, so it is not asked about daily.
export function companyRecord(profile, today) {
  if (!profile) return { seen: today };
  const record = { seen: today };
  if (profile.date_of_creation) record.made = profile.date_of_creation;
  if (profile.sic_codes?.length) record.codes = profile.sic_codes;
  if (profile.company_status === "dissolved") record.status = "dissolved";
  else if (/strike-off/.test(profile.company_status_detail ?? "")) record.status = "strike-off proposed";
  return record;
}

// New numbers first, then those last read more than a month ago, oldest first.
export function dueNumbers(numbers, previous, today) {
  const all = [...new Set(numbers.map(companyNumberOf).filter(Boolean))];
  const fresh = all.filter((n) => !previous[n]);
  const stale = all
    .filter((n) => previous[n] && Date.parse(today) - Date.parse(previous[n].seen ?? "2000-01-01") > MONTH)
    .sort((a, b) => String(previous[a].seen ?? "").localeCompare(String(previous[b].seen ?? "")));
  return [...fresh, ...stale].slice(0, MOST_IN_ONE_RUN);
}
