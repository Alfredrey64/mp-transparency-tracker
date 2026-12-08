// sectorTagging.js
//
// Shared Companies House lookup/matching logic used by both
// fetch-donor-sectors.js (MP-declared donors) and
// fetch-party-donor-sectors.js (donations made directly to parties).
// Kept in one place so the matching rules — and any future fix to them —
// apply identically to both.
//
// A donor is matched to a company by the company number the registers give,
// provided the names agree, and otherwise only by the same name. A name that
// merely starts the same is not enough: that once made "Channel 4" the firm
// "Channel 44" and the Carlton Club a bar company.

import { readName } from "./frontend/src/lib/donorNameRules.js";
import { alike } from "./donorLinks.js";
import { fetchRetry } from "./httpFetch.js";


const CH_KEY = process.env.COMPANIES_HOUSE_API_KEY;
const CH_AUTH = "Basic " + Buffer.from(`${CH_KEY}:`).toString("base64");

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// ---- Skip donor names that are clearly individuals, not organisations ----
const INDIVIDUAL_PREFIX = /^(mr|mrs|ms|miss|dr|sir|lord|lady|baroness|baron|rt hon|the rt hon|prof|professor|dame)\b/i;

const ORG_HINT = /\b(ltd|limited|plc|llp|group|union|association|trust|foundation|company|corp|inc|society|federation|council|committee|campaign|party|club|university|college|charity|bank|insurance|holdings|international|institute|league|alliance|network|partners|centre|center)\b/i;

export function looksLikeIndividual(name) {
  const trimmed = name.trim();
  if (INDIVIDUAL_PREFIX.test(trimmed)) return true;
  const words = trimmed.split(/\s+/);
  if (words.length === 1) return false;
  if (/^[A-Z]{2,6}$/.test(trimmed)) return false;
  if (/^the\s/i.test(trimmed)) return false;
  if (ORG_HINT.test(trimmed)) return false;
  return words.length <= 4 && !/\d/.test(trimmed);
}

// ---- Known UK trade unions — checked before Companies House ----
const KNOWN_UNIONS = [
  "unite", "unison", "gmb", "usdaw", "aslef", "cwu", "nasuwt", "neu",
  "national education union", "rmt", "fbu", "community union", "tssa",
  "prospect", "bfawu", "poa", "napo", "pcs", "fda", "eis", "naht",
  "musicians union", "nautilus", "police federation",
  "public and commercial services", "university and college union", "ucu",
  "national union of journalists", "unite the union",
];

// Several of these are short abbreviations ("neu", "gmb", "eis", "poa") that
// a plain substring check would also find inside an unrelated word — "neu"
// (National Education Union) is a literal substring of "Neural", which is
// exactly how a donor called "Neural Voice AI" ended up tagged as a trade
// union. Matching on a word boundary instead means the abbreviation has to
// actually appear as its own word, not just as a run of the same letters.
export function matchesKnownUnion(name) {
  const lower = name.toLowerCase();
  return KNOWN_UNIONS.some((u) => new RegExp(`\\b${u.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`).test(lower));
}

// ---- Manually verified overrides ----
// For well-known donors where a Companies House free-text search is prone to
// landing on the wrong entity (a foreign subsidiary, a dissolved shell with a
// coincidentally similar name, etc). Checked before any API call.
const MANUAL_OVERRIDES = [
  { match: /^the financial times$/i, sector: "Media & Publishing" },
  { match: /^channel (4|four)( television( corporation)?)?$/i, sector: "Media & Publishing" },
  { match: /^(the )?carlton club$/i, sector: "Other / Uncategorised" }, // a members' club
  { match: /^(the )?trades union congress$/i, sector: "Trade Unions" },
];

export function matchesManualOverride(name) {
  return MANUAL_OVERRIDES.find((o) => o.match.test(name.trim())) ?? null;
}

// ---- UK SIC 2007 code -> our broad sector taxonomy ----
// Codes that mean "this entity is just a holding shell or administrative
// head office" rather than describing any real business activity — e.g.
// Ecotricity Group Ltd (a renewable energy company) files under 70100
// because that's its holding entity, which would otherwise land it in
// "Legal & Professional Services" purely because 701xx also covers real
// management-consultancy codes. A company registered under one of these
// could be the parent of a business in any industry, so guessing a sector
// from the code alone would be worse than not guessing at all.
const SHELL_ENTITY_CODES = new Set(["64200", "64209", "70100"]);

export function sicToSector(sic) {
  if (!sic) return null;
  const code = sic.trim();
  if (SHELL_ENTITY_CODES.has(code)) return "Other / Uncategorised";
  const div = parseInt(code.slice(0, 2), 10);

  if (code === "25400" || code === "30400") return "Defence & Arms";
  if (code === "94200") return "Trade Unions";
  if (div === 12) return "Tobacco";
  if (div === 11 || div === 92) return "Alcohol & Gambling";
  if (div === 5 || div === 6 || div === 19 || div === 35) return "Energy & Oil/Gas";
  if (div === 7 || div === 8 || div === 9) return "Mining & Extractives";
  if ((div >= 1 && div <= 3) || div === 10) return "Agriculture & Food";
  if (div === 21 || div === 86 || div === 87) return "Pharma & Healthcare";
  if (div >= 41 && div <= 43) return "Construction & Property";
  if (div === 68) return "Construction & Property";
  if (div >= 45 && div <= 47) return "Retail & Consumer";
  if (div >= 49 && div <= 53) return "Transport & Logistics";
  if (div >= 58 && div <= 60) return "Media & Publishing";
  if (div >= 61 && div <= 63) return "Tech & Telecoms";
  if (div >= 64 && div <= 66) return "Finance & Banking";
  if (div >= 69 && div <= 75) return "Legal & Professional Services";
  if (div >= 13 && div <= 33) return "Chemicals & Manufacturing";
  return "Other / Uncategorised";
}

// ---- Companies House lookup ----
function normalise(name) {
  return name
    .toLowerCase()
    .replace(/\b(ltd|limited|plc|llp|the|company|co)\b/g, "")
    .replace(/[^a-z0-9 ]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function sameCompanyName(donorName, companyTitle) {
  const a = normalise(donorName);
  return a.length > 0 && a === normalise(companyTitle);
}

// As Companies House writes it: eight characters, "SC" and six digits for a Scottish company. null if it is not one.
export function companyNumberOf(value) {
  const match = /^([A-Z]{2})?(\d{1,8})$/.exec(String(value ?? "").toUpperCase().replace(/\s+/g, ""));
  if (!match) return null;
  return match[1] ? match[1] + match[2].padStart(6, "0") : match[2].padStart(8, "0");
}

// A lookup that fails (busy, or the key refused) throws, so it is never mistaken for "there is no such company".
export async function searchCompany(name, fetcher = fetchRetry) {
  const url = `https://api.company-information.service.gov.uk/search/companies?q=${encodeURIComponent(name)}&items_per_page=10`;
  const res = await fetcher(url, { headers: { Authorization: CH_AUTH } });
  if (!res.ok) throw new Error(`Companies House search error: ${res.status}`);
  const data = await res.json();
  const same = (data.items ?? []).filter((item) => sameCompanyName(name, item.title));
  return same.find((item) => item.company_status === "active") ?? same[0] ?? null;
}

// The company a donor is, or null. `numbers` are the company numbers the registers give for this donor: the registers
// sometimes hold a wrong one, so a number counts only if the company's name (or a former name) agrees with the donor's.
export async function findCompany(name, numbers = [], { profileOf = getCompanyProfile, search = searchCompany } = {}) {
  for (const number of [...new Set(numbers.map(companyNumberOf).filter(Boolean))]) {
    const profile = await profileOf(number);
    if (!profile) continue;
    const names = [profile.company_name, ...(profile.previous_company_names ?? []).map((n) => n.name)].filter(Boolean);
    if (names.some((other) => sameCompanyName(name, other) || alike(readName(name).full, readName(other).full))) {
      return { title: profile.company_name, number, profile, byNumber: true };
    }
  }
  const match = await search(name);
  if (!match) return null;
  const profile = await profileOf(match.company_number);
  return profile ? { title: match.title, number: match.company_number, profile, byNumber: false } : null;
}

export async function getCompanyProfile(companyNumber, fetcher = fetchRetry) {
  const url = `https://api.company-information.service.gov.uk/company/${companyNumber}`;
  const res = await fetcher(url, { headers: { Authorization: CH_AUTH } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Companies House error: ${res.status}`);
  return res.json();
}
