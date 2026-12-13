// sectorTagging.js
//
// The rules that give a donor or payer an industry, and the Companies House
// lookups behind them, used by fetch-donor-sectors.js for both money registers.
//
// A donor is matched to a company by the company number the registers give,
// provided the names agree, and otherwise only by the same name, and then only
// if the donor's name says it is a company or the register does. A name that
// merely starts the same is not enough: that once made "Channel 4" the firm
// "Channel 44" and the Carlton Club a bar company.
//
// Three things can give a company an industry: one checked by hand against a
// published account of the business, what an MP wrote about a payer's business
// in the register, and the codes the company files at Companies House.
//
// A match is not yet an industry. It is only given when the registers do not
// say the donor is something other than a business, the company is not one
// limited by guarantee (clubs, campaigns and membership bodies mostly are),
// and every industry code it files that says anything points the same way.
// Otherwise the donor is left without one, which is honest: a wrong label
// feeds the pages that set a donor's industry beside how MPs voted.

import { readName } from "../../frontend/src/lib/donorNameRules.js";
import { alike } from "./donorLinks.js";
import { mainType } from "../../frontend/src/lib/donorTypes.js";
import { industryFromDescriptions, namedAsBody } from "./businessDescriptions.js";
import { checkedByHand } from "./donorIndustriesChecked.js";
import { fetchRetry } from "../shared/httpFetch.js";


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
  { match: /^(the )?(national farmers['’]? ?union|nfu)( (cymru|scotland|\(nfu\)))?$/i, sector: "Agriculture & Food" },
  // The register's company number for each of these is a subsidiary that does something else (property, a bond).
  { match: /^s4c$/i, sector: "Media & Publishing" },
  { match: /^(the )?jockey club$/i, sector: "Hospitality, Arts & Sport" },
];

export function matchesManualOverride(name) {
  return MANUAL_OVERRIDES.find((o) => o.match.test(name.trim())) ?? null;
}

// ---- UK SIC 2007 code -> our broad industries ----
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
const SAYS_NOTHING = ["63990", "69109", "74909", "74990", "82990", "93290", "94990", "96090", "98000", "99999"];
export const VAGUE_CODES = new Set([...SHELL_ENTITY_CODES, ...SAYS_NOTHING]);
const NO_INDUSTRY = "Other / Uncategorised";

// Single codes that do not belong with the rest of their division.
const BY_CODE = {
  "68202": "Hospitality, Arts & Sport", // conference and exhibition centres
  "09100": "Energy & Oil/Gas", // support work for oil and gas extraction, not mining
  "11070": "Agriculture & Food", // soft drinks
  "25400": "Defence & Arms",
  "30400": "Defence & Arms",
  "46210": "Agriculture & Food", // wholesale of grain, plants, live animals and hides
  "46220": "Agriculture & Food",
  "46230": "Agriculture & Food",
  "46240": "Agriculture & Food",
  "46350": "Tobacco", // wholesale of tobacco
  "46342": "Alcohol", // wholesale of alcoholic drinks
  "46460": "Pharma & Healthcare", // wholesale of medicines
  "46711": "Energy & Oil/Gas", // wholesale of petroleum
  "46719": "Energy & Oil/Gas",
  "58210": "Tech & Telecoms", // publishing software and games
  "58290": "Tech & Telecoms",
  "63910": "Media & Publishing", // news agencies
  "64201": "Agriculture & Food", // holding companies of farming, manufacturing, building and trading groups are not finance firms
  "64202": "Chemicals & Manufacturing",
  "64203": "Construction & Property",
  "64204": "Retail & Wholesale",
  "69101": "Legal Services",
  "69102": "Legal Services",
  "72110": "Pharma & Healthcare", // biotechnology research
  "94200": "Trade Unions",
};

// Whole divisions (the first two digits). Divisions left out name no industry: public administration, membership bodies, households and the like.
const BY_DIVISION = [
  ["Agriculture & Food", 1, 2, 3, 10],
  ["Energy & Oil/Gas", 5, 6, 19, 35],
  ["Mining & Extractives", 7, 8, 9],
  ["Alcohol", 11],
  ["Tobacco", 12],
  ["Chemicals & Manufacturing", 13, 14, 15, 16, 17, 18, 20, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33],
  ["Pharma & Healthcare", 21, 86, 87, 88],
  ["Water & Waste", 36, 37, 38, 39],
  ["Construction & Property", 41, 42, 43, 68],
  ["Retail & Wholesale", 45, 46, 47],
  ["Transport & Logistics", 49, 50, 51, 52, 53],
  ["Hospitality, Arts & Sport", 55, 56, 79, 90, 91, 93],
  ["Media & Publishing", 58, 59, 60],
  ["Tech & Telecoms", 61, 62, 63],
  ["Finance & Banking", 64, 65, 66],
  ["Business & Professional Services", 69, 70, 71, 72, 73, 74, 75, 77, 78, 80, 81, 82],
  ["Education", 85],
  ["Gambling", 92],
];
const DIVISION_SECTOR = new Map(BY_DIVISION.flatMap(([sector, ...divisions]) => divisions.map((d) => [d, sector])));
export const INDUSTRIES = [...new Set([...BY_DIVISION.map(([sector]) => sector), ...Object.values(BY_CODE)])];

export function sicToSector(sic) {
  if (!sic) return null;
  const code = String(sic).trim();
  if (VAGUE_CODES.has(code)) return NO_INDUSTRY;
  return BY_CODE[code] ?? DIVISION_SECTOR.get(parseInt(code.slice(0, 2), 10)) ?? NO_INDUSTRY;
}

// The one industry a company's codes point to, or null. Vague codes are passed over; the rest must all agree.
export function industryFromCodes(codes) {
  const found = new Set((codes ?? []).map((c) => String(c).trim()).filter((c) => c && !VAGUE_CODES.has(c)).map(sicToSector));
  const [only] = found;
  return found.size === 1 && only !== NO_INDUSTRY ? only : null;
}

// Companies with no shares, limited by guarantee: mostly clubs, campaigns, charities and membership bodies.
const BY_GUARANTEE = /^private-limited-guarant/;

// A party's club, hall or the company that owns its premises is part of the party's world, not an industry, whatever codes it files
// (they file bars, lettings and finance).
const PARTY_PREMISES = /\b(liberal|labour|conservative|constitutional|unionist|socialist)\b.*\b(club|hall|premises|institute|rooms)\b|\b(club|hall|premises|institute)\b.*\b(liberal|labour|conservative)\b/i;
export const isPartyPremises = (name) => PARTY_PREMISES.test(name ?? "");
const NAMED_AS_COMPANY = /\b(ltd|limited|plc|llp|p\.l\.c)\b/i;

// A company whose own name says one thing while its codes say another has probably filed the wrong code, or is not what either says.
// Nothing is shown for it. (An "institute" filing as property is a hall or club building.)
const NAME_SAYS = [
  [/\b(property|properties|developments|estates|homes|builders|construction)\b/i, "Construction & Property"],
  [/\b(solicitors|legal(?! (and|&) general))\b/i, "Legal Services"],
  [/\b(transport|haulage)\b/i, "Transport & Logistics"],
  [/\binstitute\b/i, null],
];
export const nameContradicts = (name, sector) => !/\b(care|nursing)\b/i.test(name ?? "") && NAME_SAYS.some(([words, says]) => words.test(name ?? "") && sector !== says);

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

// The industry of a matched company: { sector } or { skip: why }. A company found only by its name must still be trading, since a closed
// one of the same name may be somebody else. One found by the number the registers give is certainly the donor, closed since or not.
export function industryOfCompany(profile, { byNumber = false } = {}) {
  if (!byNumber && profile?.company_status && profile.company_status !== "active") return { skip: `the company is ${profile.company_status}` };
  if (BY_GUARANTEE.test(profile?.type ?? "")) return { skip: "limited by guarantee: a club, campaign or membership body rather than a business" };
  const sector = industryFromCodes(profile?.sic_codes);
  return sector ? { sector } : { skip: "its industry codes do not point to one industry" };
}

// May a label saved earlier be kept when today's lookup failed? Only if it passes today's rules as far as they can be read from it.
export function stillAllowed(tag) {
  const fromWords = tag?.source === "register-description";
  if ((!fromWords && !tag?.source?.startsWith("companies-house")) || tag.sector === NO_INDUSTRY) return true;
  if (isPartyPremises(tag.companyName) || nameContradicts(tag.companyName, tag.sector)) return false;
  if (fromWords) return !BY_GUARANTEE.test(tag.companyType ?? "") && industryFromDescriptions([tag.described])?.sector === tag.sector;
  const codes = tag.sicCodes ?? (tag.sicCode ? [tag.sicCode] : []);
  return !BY_GUARANTEE.test(tag.companyType ?? "") && industryFromCodes(codes) === tag.sector;
}

// ---- Companies House lookup ----
function normalise(name) {
  return name
    .toLowerCase()
    .replace(/&/g, " and ")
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
  // A partnership (LLP) is not the limited company that shares its name.
  const partnership = /\bllp\b/i;
  const same = (data.items ?? []).filter((item) => sameCompanyName(name, item.title) && partnership.test(name) === partnership.test(item.title));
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
// `described`: what MPs wrote in the register about a payer's business. Throws if Companies House cannot be asked, so a failed lookup
// is never mistaken for "no industry".
export async function labelDonor(name, { statuses = [], numbers = [], described = [] } = {}, find = findCompany) {
  const override = matchesManualOverride(name);
  if (override) return { tag: { sector: override.sector, source: "manual-override" } };
  const checked = checkedByHand(name, numbers);
  if (checked) {
    // With its company number the donor still appears in the list of company donors.
    const company = checked.number ? { companyNumber: checked.number, companyName: checked.name } : {};
    return { tag: { sector: checked.sector, source: "checked-by-hand", evidence: checked.evidence, ...company } };
  }
  const declared = fromDeclaredType(statuses);
  if (declared?.sector) return { tag: { sector: declared.sector, source: "donor-status" } };
  if (declared) return declared;
  if (matchesKnownUnion(name)) return { tag: { sector: "Trade Unions", source: "known-union-list" } };
  // With no type on record, a name that reads as a person's is not looked up: David Sainsbury is not Sainsbury's.
  if (!mainType(statuses) && !described.length && looksLikeIndividual(name)) return { skip: "looks like a person" };
  const stated = namedAsBody(name) ? null : industryFromDescriptions(described);
  const fromRegister = stated ? { tag: { sector: stated.sector, source: "register-description", described: stated.text } } : null;
  // The MP's own words and no company to compare them with is enough; a name that reads as a person's is not looked up either way.
  if (!mainType(statuses) && looksLikeIndividual(name)) return fromRegister ?? { skip: "looks like a person" };
  // A match by name alone needs the name itself to say it is a company, or the register to say so and give no number that points
  // elsewhere. "EFL" is not the manufacturer of that name, nor "Ascot" the property company.
  // A single word with nothing else to go on ("Richardsons") could be any of several firms.
  const named = NAMED_AS_COMPANY.test(name) || (mainType(statuses) === "company" && !numbers.length && /\S\s+\S/.test(name.trim()));
  const found = named || numbers.length ? await find(name, numbers) : null;
  const match = found && (found.byNumber || named) ? found : null;
  if (!match) return fromRegister ?? { skip: "no certain Companies House match" };
  const industry = industryOfCompany(match.profile, match);
  const closed = match.profile.company_status && match.profile.company_status !== "active";
  if (closed && !match.byNumber) return fromRegister ?? industry;
  // Two accounts of the same business that disagree: neither is shown.
  const disagree = stated && industry.sector && industry.sector !== stated.sector;
  const premises = isPartyPremises(name) || isPartyPremises(match.title);
  const guarantee = BY_GUARANTEE.test(match.profile.type ?? "");
  const candidate = industry.sector ?? stated?.sector ?? NO_INDUSTRY;
  const sector = disagree || premises || guarantee || nameContradicts(match.title, candidate) ? NO_INDUSTRY : candidate;
  const fromWords = !industry.sector && sector === stated?.sector;
  // A company found but with no one industry is still saved, as that: the list of company donors shows it.
  return {
    tag: {
      sector,
      source: fromWords ? "register-description" : match.byNumber ? "companies-house-crn" : "companies-house",
      companyName: match.title,
      companyNumber: match.number,
      sicCode: (match.profile.sic_codes ?? []).find((c) => sicToSector(c) === sector) ?? match.profile.sic_codes?.[0],
      sicCodes: match.profile.sic_codes,
      companyType: match.profile.type,
      ...(fromWords ? { described: stated.text } : {}),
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
