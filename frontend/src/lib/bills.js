// A real hex value, deliberately not COLORS.inkSoft — that token resolves to
// a CSS var() for dark-mode theming, and several places (like the filter
// pills) build alpha-suffixed colors ("${color}40") which only works on an
// actual hex string. A var() with a suffix glued on is invalid CSS and gets
// silently dropped, which is why "General" used to render with no border or
// tint at all.
const GENERAL_COLOR = "#6B7280";

// What a bill is about. A government bill's department says a good deal, but most bills before Parliament are brought by individual MPs and peers
// and have none, so the title is read too. Every bill checked by hand is listed in scripts/reviewed-bills.json: a test holds the sorter to that
// list, and the weekly content check names any bill that is not on it yet. A title that says nothing clear is left "General".
export const BILL_CATEGORIES = [
  { match: ["health and social care"], label: "Health", color: "#B5533C" },
  { match: ["defence"], label: "Defence", color: "#3A6EA5" },
  // The business department has been renamed more than once, and the culture department gains and loses "Digital": both names of each are matched.
  { match: ["treasury", "business and trade", "business, innovation"], label: "Economy & Finance", color: "#8A7A3D" },
  { match: ["transport"], label: "Transport", color: "#4C7A6B" },
  { match: ["science, innovation", "technology"], label: "Science & Tech", color: "#5B4E8A" },
  { match: ["justice", "home office", "home department"], label: "Justice & Home Affairs", color: "#7A4B4B" },
  { match: ["energy security", "net zero", "environment, food"], label: "Environment & Energy", color: "#2F6F4E" },
  { match: ["education"], label: "Education", color: "#C08A2E" },
  { match: ["work and pensions"], label: "Work & Pensions", color: "#6B5B95" },
  { match: ["housing, communities", "levelling up"], label: "Housing & Communities", color: "#A0522D" },
  { match: ["foreign, commonwealth"], label: "Foreign Affairs", color: "#2E6F6F" },
  { match: ["culture, media"], label: "Culture & Media", color: "#B0508A" },
  { match: [], label: "Politics & Government", color: "#46608C" },
];

const GENERAL = { label: "General", color: GENERAL_COLOR };
const byLabel = (label) => BILL_CATEGORIES.find((c) => c.label === label) ?? GENERAL;

// Words in a title that settle the matter whichever department brings the bill: the Representation of the People Bill comes from the housing
// department but is about elections, and a bill on VAT for hospices is about tax.
const SETTLED = [
  ["Economy & Finance", /\b(value added tax|vat|insurance premium tax|tax reliefs?|taxation|non-domestic rating|visitor levy|supply and appropriation)\b/i],
  ["Politics & Government", /\b(members of parliament|house of (lords|commons)|peerages?|elections?|electoral|representation of the people|referendum|lobbying|statutory instruments|freedom of information)\b/i],
];

// Read in this order, so a narrower subject is found before a broader word: "animal welfare" is about animals, not benefits.
const TITLE_RULES = [
  ["Work & Pensions", /\b(social security|benefits reform|universal credit|state pension)\b/i],
  ["Education", /\b(schools?|education|pupils?|teach(er|ing)\w*|academ(y|ies)|academy trusts?|nurser(y|ies)|student)\b/i],
  ["Health", /\b(health|nhs|hospitals?|hospices?|medical|medicines?|cancers?|dementia|vaccin\w*|abortions?|stillbirths?|terminally ill|assisted dying|born alive|patients?|mental capacity|disease|organ donation|tobacco|vap(es?|ing)|contracepti\w*|fertility|palliative|radiotherapy|brain injury|autism|macular|alcohol|ambulances?|screening)\b/i],
  ["Defence", /\b(armed forces|military|veterans?|submarines?|defence|nuclear weapons)\b/i],
  ["Justice & Home Affairs", /\b(police|policing|prisons?|prisoners?|sentenc\w*|courts?|tribunals?|crimes?|criminal|prostitution|pardon|abuse|assaults?|immigration|asylum|borders?|domestic abuse|sexual|controlled drugs|human rights|powers? of attorney|litigation|freedom of (speech|expression)|marriage|cohabitation|bailiffs?|suspects?|victims?|troubles|youth justice|rule of law|knife|stalking|terror\w*|modern slavery|national security)\b/i],
  ["Environment & Energy", /\b(climate|environment\w*|energy|electricity works|water|sewerage|flood\w*|chalk streams?|trees?|nature\S*|wildlife|animals?|dogs?|pets?|hares?|hunting|greyhounds?|fur|meat|abattoir|food|farm\w*|agricultur\w*|fishing|fisheries|waste|pollution|microplastics?|wet wipes|glue traps|emissions|solar|ponds?|net zero|air quality|woodlands?)\b/i],
  ["Transport", /\b(rail\w*|air (traffic|travel)|aircraft|waterways?|high speed|highways?|roads?|bus(es)?|aviation|airports?|runway|vehicles?|e-?scooters?|transport|street works|driving|driverless|cycl\w*|ferr(y|ies))\b/i],
  ["Housing & Communities", /\b(housing|homes?|leasehold\w*|commonhold|cladding|building safety|tenants?|renters?|planning|green belt|short-term (lets?|leases?)|caravan|car parks?|compulsory purchase|developer|local government|councils?|burial|boat dwellers|high streets?|allotments?|amenity land)\b/i],
  ["Foreign Affairs", /\b(foreign|international|developing countries|afghan\w*|european (union|partnership)|chagos|gaza|israel\w*|palestin\w*|ukraine|russia|china|hong kong|genocide|overseas|treaty)\b/i],
  ["Science & Tech", /\b(artificial|online|digital|data|cyber|software|internet|social media|telecommunications|technology|research and invention|advanced research)\b/i],
  ["Work & Pensions", /\b(employment|workers?|workplace|wages?|leave, pay|parental leave|pensions?|benefits?|welfare|poverty)\b/i],
  ["Culture & Media", /\b(bbc|british broadcasting|broadcast\w*|sport\w*|heritage|museums?|gambling|lotter(y|ies)|media|arts|theatres?|music)\b/i],
  ["Economy & Finance", /\b(bank\w*|financ\w*|insurance|consumers?|payments?|compan(y|ies)|business\w*|trade|procurement|steel|supply chain|co-operative|inflation|utilit(y|ies)|econom\w*|budget)\b/i],
  // Last, so a subject above wins: a bill that only says it creates offences is a matter for the courts.
  ["Justice & Home Affairs", /\boffences?\b/i],
];

// Bills the words and the department get wrong, or cannot place. Keyed as billKey writes a title.
const SET_BY_HAND = {
  "resale of tickets": "Economy & Finance",
  "artificial superintelligence (international coordination)": "Science & Tech",
  "northern ireland ministers accountability (public standards and sanctions)": "Politics & Government",
  "access to elected office fund (report)": "Politics & Government",
  "arm's-length bodies (accountability to parliament)": "Politics & Government",
  "arm's-length bodies (review)": "Politics & Government",
  "arup employee trust": "Economy & Finance",
  "barbers and hairdressers (registration)": "Economy & Finance",
  "ceramics (country of origin marking)": "Economy & Finance",
  "child savings accounts (mental capacity and disability)": "Justice & Home Affairs",
  "church appointments (repeal of discriminatory provision)": "Politics & Government",
  "city of london (markets)": "Housing & Communities",
  "first cousins (prohibited relationships)": "Justice & Home Affairs",
  "funeral directors etc (register)": "Economy & Finance",
  "future generations (policy impact)": "Politics & Government",
  "home cooling": "Economy & Finance",
  "illegal trading (temporary closure of premises)": "Justice & Home Affairs",
  "images (non-consensual recording and distribution)": "Justice & Home Affairs",
  "infants, parents and carers": "Health",
  "malvern hills": "Environment & Energy",
  "mental health support (sentence of detention and imprisonment for public protection)": "Justice & Home Affairs",
  "public office (accountability)": "Justice & Home Affairs",
  "public sector equality duty (repeal)": "Justice & Home Affairs",
  "reciprocal cross-border public services": "General",
  "regulation of event venue governing bodies (conflicts of interest)": "Culture & Media",
  "regulatory impact assessments": "Politics & Government",
  "royal albert hall": "Culture & Media",
  "rural communities (public services and energy)": "Housing & Communities",
  "sovereign grant": "Economy & Finance",
};

// A title without what changes during a bill's life, so "[HL]", "(No. 2)" and "Act 2026" do not make it a different bill.
export const billKey = (title) => String(title ?? "").replace(/(\s*\[HL\]|\s*\(No\.\s*\d+\)|\s+(Bill|Act)(\s+\d{4})?)+\s*$/i, "").replace(/\s+/g, " ").trim().toLowerCase();

export function categoriseBill(bill) {
  const title = bill?.short_title ?? "";
  const set = SET_BY_HAND[billKey(title)];
  if (set) return byLabel(set);
  const settled = SETTLED.find(([, words]) => words.test(title));
  if (settled) return byLabel(settled[0]);
  const dept = (bill?.sponsoring_department ?? "").toLowerCase();
  const fromDept = BILL_CATEGORIES.find((cat) => cat.match.some((m) => dept.includes(m)));
  if (fromDept) return fromDept;
  const worded = TITLE_RULES.find(([, words]) => words.test(title));
  return worded ? byLabel(worded[0]) : GENERAL;
}

// Only a government bill carries a department. Panels that set votes beside money or beside a party's promises keep to these: a private member's
// bill is often a free vote on conscience, and putting it next to somebody's donors would suggest a link there is no ground for.
export const isGovernmentBill = (bill) => Boolean(bill?.sponsoring_department);

// A division's own `title` (e.g. "Finance Bill: Third Reading") isn't linked
// to a `bills` row by any shared key — the two come from separate
// parliamentary data sources — so matching on a title prefix is the same
// imperfect-but-reasonable heuristic used everywhere else on this site that
// needs to connect a vote to the bill it was actually on.
export function matchBillForVote(voteTitle, bills) {
  return bills.find((b) => b.short_title && voteTitle.startsWith(b.short_title)) ?? null;
}
