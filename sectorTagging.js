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
//
// A match is not yet an industry. It is only given when the registers do not
// say the donor is something other than a business, the company is not one
// limited by guarantee (clubs, campaigns and membership bodies mostly are),
// and every industry code it files that says anything points the same way.
// Otherwise the donor is left without one, which is honest: a wrong label
// feeds the pages that set a donor's industry beside how MPs voted.

import { readName } from "./frontend/src/lib/donorNameRules.js";
import { alike } from "./donorLinks.js";
import { mainType } from "./frontend/src/lib/donorTypes.js";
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
  "unison", "gmb", "usdaw", "aslef", "cwu", "nasuwt", "neu",
  "national education union", "rmt", "fbu", "community union", "tssa",
  "bfawu", "poa", "napo", "pcs", "fda", "eis", "naht",
  "musicians union", "nautilus",
  "public and commercial services", "university and college union", "ucu",
  "national union of journalists", "unite the union",
];

// Several of these are short abbreviations ("neu", "gmb", "eis", "poa") that
// a plain substring check would also find inside an unrelated word — "neu"
// (National Education Union) is a literal substring of "Neural", which is
// exactly how a donor called "Neural Voice AI" ended up tagged as a trade
// union. Matching on a word boundary instead means the abbreviation has to
// actually appear as its own word, not just as a run of the same letters.
// "Unite" and "Prospect" are ordinary words too, so they count only as the whole name, with at most a region or branch.
const PLAIN_WORD_UNIONS = /^(unite|prospect)( the union| trade union| union)?( [a-z ]*(region|branch))?$/;
const A_BUSINESS = /\b(ltd|limited|plc|llp|group|students?|properties|developments)\b/;

export function matchesKnownUnion(name) {
  const lower = name.toLowerCase().replace(/\([^)]*\)/g, " ").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  if (A_BUSINESS.test(lower)) return false;
  if (PLAIN_WORD_UNIONS.test(lower)) return true;
  return KNOWN_UNIONS.some((u) => new RegExp(`\\b${u}\\b`).test(lower));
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
  // Some register entries call these two trade unions. Police officers may not join one, and the NFU represents farm businesses.
  { match: /^(the )?police federation( of england and wales)?$/i, sector: "Other / Uncategorised" },
  { match: /^(the )?national farmers['’]? ?union( \(nfu\))?$/i, sector: "Agriculture & Food" },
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
const SHELL_ENTITY_CODES = ["64200", "64209", "70100"];
// "Not elsewhere classified", non-trading and dormant: campaign groups and clubs often file these, and they name no industry.
const SAYS_NOTHING = ["63990", "69109", "74909", "74990", "82990", "94990", "96090", "98000", "99999"];
export const VAGUE_CODES = new Set([...SHELL_ENTITY_CODES, ...SAYS_NOTHING]);
const NO_INDUSTRY = "Other / Uncategorised";

export function sicToSector(sic) {
  if (!sic) return null;
  const code = sic.trim();
  if (VAGUE_CODES.has(code)) return NO_INDUSTRY;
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

// The one industry a company's codes point to, or null. Vague codes are passed over; the rest must all agree.
export function industryFromCodes(codes) {
  const found = new Set((codes ?? []).map((c) => String(c).trim()).filter((c) => c && !VAGUE_CODES.has(c)).map(sicToSector));
  const [only] = found;
  return found.size === 1 && only !== NO_INDUSTRY ? only : null;
}

// Companies with no shares, limited by guarantee: mostly clubs, campaigns, charities and membership bodies.
const BY_GUARANTEE = /^private-limited-guarant/;

// What the registers' own donor types allow. `statuses`: every type recorded for this donor.
//   { sector } to use as it is, { skip: why } to leave unlabelled, or null to go on and look for the company.
export function fromDeclaredType(statuses) {
  const type = mainType(statuses);
  if (type === "union") return { sector: "Trade Unions" };
  if (type === "person") return { skip: "recorded as a person" };
  if (type === "association") return { skip: "recorded as a club or association, not a business" };
  if (type === "public") return { skip: "public money, not an industry donor" };
  return null;
}

// The industry of a matched company: { sector } or { skip: why }.
export function industryOfCompany(profile) {
  if (profile?.company_status && profile.company_status !== "active") return { skip: `the company is ${profile.company_status}` };
  if (BY_GUARANTEE.test(profile?.type ?? "")) return { skip: "limited by guarantee: a club, campaign or membership body rather than a business" };
  const sector = industryFromCodes(profile?.sic_codes);
  return sector ? { sector } : { skip: "its industry codes do not point to one industry" };
}

// May a label saved earlier be kept when today's lookup failed? Only if it passes today's rules as far as they can be read from it.
export function stillAllowed(tag) {
  if (!tag?.source?.startsWith("companies-house") || tag.sector === NO_INDUSTRY) return true;
  const codes = tag.sicCodes ?? (tag.sicCode ? [tag.sicCode] : []);
  return !BY_GUARANTEE.test(tag.companyType ?? "") && industryFromCodes(codes) === tag.sector;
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

// The label for one donor, decided the same way for both registers: { tag } to save, or { skip: why }.
// Throws if Companies House cannot be asked, so a failed lookup is never mistaken for "no industry".
export async function labelDonor(name, { statuses = [], numbers = [] } = {}, find = findCompany) {
  const override = matchesManualOverride(name);
  if (override) return { tag: { sector: override.sector, source: "manual-override" } };
  const declared = fromDeclaredType(statuses);
  if (declared?.sector) return { tag: { sector: declared.sector, source: "donor-status" } };
  if (declared) return declared;
  if (matchesKnownUnion(name)) return { tag: { sector: "Trade Unions", source: "known-union-list" } };
  // With no type on record, a name that reads as a person's is not looked up: David Sainsbury is not Sainsbury's.
  if (!mainType(statuses) && looksLikeIndividual(name)) return { skip: "looks like a person" };
  const match = await find(name, numbers);
  if (!match) return { skip: "no certain Companies House match" };
  const industry = industryOfCompany(match.profile);
  if (match.profile.company_status && match.profile.company_status !== "active") return industry;
  // A company found but with no one industry is still saved, as that: the list of company donors shows it.
  const sector = industry.sector ?? NO_INDUSTRY;
  return {
    tag: {
      sector,
      source: match.byNumber ? "companies-house-crn" : "companies-house",
      companyName: match.title,
      companyNumber: match.number,
      sicCode: (match.profile.sic_codes ?? []).find((c) => sicToSector(c) === sector) ?? match.profile.sic_codes?.[0],
      sicCodes: match.profile.sic_codes,
      companyType: match.profile.type,
    },
  };
}

export async function getCompanyProfile(companyNumber, fetcher = fetchRetry) {
  const url = `https://api.company-information.service.gov.uk/company/${companyNumber}`;
  const res = await fetcher(url, { headers: { Authorization: CH_AUTH } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Companies House error: ${res.status}`);
  return res.json();
}
