// Where a vote meets something a member has declared. For one member, what they declare on the register (shares, paid work, donations, gifts and trips, property and a few
// other entries) is placed in an industry, each industry is mapped to the policy area of bills it most closely touches (lib/sectorBillMapping.js), and a vote on a bill in that
// area is flagged. This shows an overlap and nothing more: it does not say the member voted because of it, or that anything improper happened. Members declare interests so
// that the public can see them, and most vote with their party whatever they own.
//
// Care taken so a flag is never overstated:
//  - an industry is only used where it is known: from the donor/company tags (Companies House codes or hand-checked lists) or from the register's own words about the company
//    (lib/companyIndustry.js). An entry that cannot be placed raises no flag.
//  - industries whose reach is too broad to point at one policy area (retail, general manufacturing, business services) never raise a flag.
//  - only votes on a bill that Parliament's records tie to a government department are flagged (the same rule the donor panel uses): a private member's bill is often a free vote.
//  - what is shown is the member's own register wording, so a reader can judge for themselves.
//  - the register holds today's entries, so a flag says "declares", never "declared when they voted".

import { getDonorSector } from "./donorSectors";
import { industryOf as guessIndustry, OTHER, FUNDS } from "./companyIndustry";
import { sectorToBillCategory } from "./sectorBillMapping";

// Industries too broad to say which bills they touch.
const TOO_BROAD = new Set(["Retail & Wholesale", "Chemicals & Manufacturing", "Business & Professional Services", OTHER]);

// The policy area of bills (a label from lib/bills.js) an industry touches, or null.
export function areaOfIndustry(industry) {
  if (!industry || TOO_BROAD.has(industry)) return null;
  if (industry === FUNDS) return "Economy & Finance";
  return sectorToBillCategory(industry);
}

const ORG = /\b(ltd|limited|plc|llp|lp|inc|corp|corporation|group|holdings|partners|partnership|council|trust|association|union|foundation|society|company|fund|bank|university|college|hospital|nhs|club|football|league)\b/i;

// A line with no payer of its own is only read if it names a role in an organisation (director, chair, partner, adviser...), and never if it is a one-off payment for a speech,
// broadcast, column or book: those say little about which industry a member has a stake in, and a stray word in them ("interest", "financial") is easily misread.
const A_ROLE = /\b(director|chair(?:man|woman|person)?|partner|owner|proprietor|founder|consultant|advis[eo]r|board member|member of the board|trustee|governor|president|vice[- ]president|employee|employed|head of|practising|shareholder|treasurer|trading as)\b/i;
const ONE_OFF = /\b(speaking engagement|speech(?:es)?|lecture[rs]?|broadcast\w*|columnist|royalt\w+|moderator|panel|conference|appearances?|participant|honorarium|arbitration)\b/i;
const readableLine = (text) => A_ROLE.test(text) && !ONE_OFF.test(text);

// A qualification no longer practised is not a stake in anything, and sitting on MPs' own pension board is a House duty, not a finance interest. Such a clause is set aside before a line is read.
const NOT_A_STAKE = /\b(?:non[- ]?practi[sc]ing|not (?:currently )?(?:in )?practi[sc](?:ing|e))\b|\bParliamentary Contributory Pension (?:Fund|Scheme)\b|\bPCPF\b/i;
// A whole line is set aside when it says there is nothing current in it: a company marked dormant, a role the member says they have resigned, or money still owed from a job that ended.
const NOTHING_CURRENT = /\((?:currently )?dormant\b|[–-]\s*dormant\s*\)|\bcurrently inactive\b|\bI (?:have )?resigned as\b|\b(?:owing|owed) from (?:a |my )?previous (?:role|employment|position)\b/i;
const stakeText = (value) => (NOTHING_CURRENT.test(String(value ?? "")) ? "" : String(value ?? "").split(";").filter((clause) => !NOT_A_STAKE.test(clause)).join(";").trim());

// Words that name something other than the business of the payer: a food bank or baby bank is a charity, not a bank, and "research assistance" is help with a member's own
// work, not a sign that whoever gives it is in education.
const NOT_THE_BUSINESS = /\b(?:food|baby|clothes|clothing|nappy|diaper|toy|blood|seed|bike|book|furniture|period)\s+banks?\b|\bresearch (?:assistance|support|assistant)\b/gi;

// Where a payer, donor or company sits: its tag from the donor lists first, then the register's own words about it. A person's name is never guessed at.
function industryFor(name, text) {
  const tag = name ? getDonorSector(name) : null;
  if (tag && tag.sector && tag.sector !== OTHER) return tag.sector;
  if (name && !ORG.test(name) && !text) return null;
  const clean = (v) => (v == null ? v : v.replace(NOT_THE_BUSINESS, " "));
  const guess = guessIndustry(clean(name ?? text ?? ""), clean(text ?? ""), "");
  return guess.industry === OTHER ? null : guess.industry;
}

// The register category a financial_interests row belongs to, as the kind of flag it can raise.
const KINDS = [
  [/^Shareholdings/i, null], // the shareholdings come from data/shareholdings.json instead
  [/^Employment and earnings/i, "work"],
  [/^Donations and other support/i, "donation"],
  [/^Gifts/i, "gift"],
  [/^Visits outside the UK/i, "gift"],
  [/^Land and property/i, "property"],
  [/^Miscellaneous/i, "other"],
];
export const KIND_WORDS = {
  shares: "Shares in",
  work: "Paid work or a role with",
  donation: "A donation from",
  gift: "A gift, hospitality or trip from",
  property: "Land or property",
  other: "Another register entry",
};

// What a member declares, grouped by the policy area of bills it touches: Map(area -> [{ kind, source, industry, line }]), each reason once.
// holdings: [{ company, description, key }] (current shares); interests: financial_interests rows ({ category, donor_name, summary }).
export function memberAreas({ holdings = [], interests = [] }) {
  const areas = new Map();
  const seen = new Set();
  const add = (kind, source, industry, line) => {
    const area = areaOfIndustry(industry);
    if (!area) return;
    const id = `${area}|${kind}|${String(source).toLowerCase()}`;
    if (seen.has(id)) return;
    seen.add(id);
    if (!areas.has(area)) areas.set(area, []);
    areas.get(area).push({ kind, source, industry, line });
  };
  for (const h of holdings) add("shares", h.company, guessIndustry(h.company, h.description, h.key).industry, `${KIND_WORDS.shares} ${h.company}`);
  for (const row of interests) {
    if (row.ended) continue; // the register says it is over
    const kind = KINDS.find(([re]) => re.test(row.category ?? ""))?.[1];
    if (!kind) continue;
    if (kind === "property") {
      const text = String(row.summary ?? "").trim();
      add("property", text || "Land or property", "Construction & Property", text ? `${KIND_WORDS.property}: ${text}` : KIND_WORDS.property);
      continue;
    }
    if (kind === "other") {
      const text = stakeText(row.summary);
      const industry = text && readableLine(text) ? industryFor(null, text) : null;
      if (industry) add("other", text, industry, text);
      continue;
    }
    const name = row.donor_name;
    if (!name) {
      // A line with no separate payer (a peer's register entry, or an MP's role): the register's own words are what is read.
      const text = stakeText(row.summary);
      const industry = text && readableLine(text) ? industryFor(null, text) : null;
      if (industry) add(kind, text, industry, text);
      continue;
    }
    add(kind, name, industryFor(name, ""), `${KIND_WORDS[kind]} ${name}`);
  }
  return areas;
}

// Reasons for a vote on a bill in `area`, or [].
export const reasonsFor = (areas, area) => (area && areas?.get(area)) || [];

// A peer's register file (data/lordsInterests) as the same two inputs an MP's entries give memberAreas: current shares, and the paid-work, property, sponsorship and other lines that
// have not ended. Gifts and trips are left out: who paid for a trip says little about which bills it touches, and the register gives a peer's line no payer of its own.
export function peerInputs(entry) {
  if (!entry) return { holdings: [], interests: [] };
  const live = (list) => (list ?? []).filter((e) => !e[1]);
  const holdings = live(entry.shares?.map(([name, description, kind, ended]) => [name, ended, description, kind])).map(([company, , description]) => ({ company, description: description ?? "", key: "" }));
  const lines = (list, category) => live(list).map((e) => ({ category, donor_name: null, summary: e[0] }));
  return {
    holdings,
    interests: [
      ...lines(entry.employment, "Employment and earnings"),
      ...lines(entry.property, "Land and property (within or outside the UK)"),
      ...lines(entry.sponsorship, "Donations and other support (including loans) for activities as an MP"),
      ...lines(entry.misc, "Miscellaneous"),
    ],
  };
}
