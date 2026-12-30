// What is kept from a Companies House profile, and which numbers need asking about today. No fetching here.
import { companyNumberOf } from "./sectorTagging.js";
import { current } from "../news/companyRegister.js";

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

// Who runs a company and who controls it, as its public register shows them. Names and roles only: the register's dates of birth, nationalities and addresses are not kept.
const RUNS = { director: "Director", "corporate-director": "Director", "nominee-director": "Director", "llp-member": "Member", "llp-designated-member": "Designated member", "corporate-llp-member": "Member", "corporate-llp-designated-member": "Designated member" };
const MOST_PEOPLE = 8;

// "McDONALD" and "SMITH-JONES" as a person writes them
const nameCase = (word) => word.toLowerCase().replace(/(^|[\s'’-])\p{L}/gu, (c) => c.toUpperCase()).replace(/\bMc\p{L}/gu, (c) => `Mc${c[2].toUpperCase()}`);
// the register writes "SURNAME, Forename Middle, Title"; a company that is itself a director has no comma and is left as written
export function officerName(raw) {
  const [family, given] = String(raw ?? "").split(",").map((part) => part.trim());
  return given ? `${given} ${nameCase(family)}` : family;
}

export function companyPeople(officers, control, today) {
  const serving = (officers?.items ?? []).filter((o) => RUNS[o.officer_role] && !o.resigned_on && o.name);
  const out = { seen: today };
  if (serving.length) out.officers = serving.slice(0, MOST_PEOPLE).map((o) => [officerName(o.name), RUNS[o.officer_role]]);
  if (serving.length > MOST_PEOPLE) out.more = serving.length - MOST_PEOPLE;
  const controllers = current(control?.items).map(({ number, ...rest }) => rest);
  if (controllers.length) out.control = controllers;
  return out;
}
