// Sorts the companies on the Shares and investments page into the same industries the donations pages use (lib/donorSectors.js, same names, same colours), so a colour means one industry
// across the site. The words that decide are the member's OWN description of the company on the register ("banking", "pharmaceuticals", "oil and gas"), read first, then the company's
// name, and then a short list of well-known companies whose entry carries no description. A company none of these settle is left "Other / Uncategorised": it is never guessed. The rules
// are read in order, and the first that matches wins, so the narrow ones (tobacco, gambling) come before the broad ones (technology, finance). Add a mistake you find to companyIndustry.test.js.

import { SECTOR_COLORS } from "./donorSectors";
import { byCompany, visibleRows } from "./holdingsView";

export const OTHER = "Other / Uncategorised";
// Funds, investment trusts and private equity are not an industry of their own on the donations pages (a donor is a company or a person), but on the registers they are the single biggest group.
export const FUNDS = "Funds & private equity";
export const INDUSTRY_COLOURS = { ...SECTOR_COLORS, [FUNDS]: "#7A8B3A" };

const RULES = [
  ["Tobacco", /\btobacco\b|\bcigarettes?\b|\bvaping\b/],
  ["Gambling", /\bgambling\b|\bbetting\b|\bcasinos?\b|\blottery\b|\bbookmakers?\b/],
  ["Alcohol", /\balcohol\w*\b|\bbrewer\w*\b|\bbrewing\b|\bdistill\w*\b|\bwines?\b|\bspirits\b|\bwhisk(e)?y\b|\bpublic house\b/],
  ["Defence & Arms", /\bdefen[cs]e\b|\barms\b|\bweapons?\b|\bmunitions\b|\bmilitary\b/],
  ["Funds & private equity", /\binvestment trusts?\b|\bprivate equity\b|\bventure capital\b|\bventures?\b|\bhedge fund\b|\bfunds?\b|\betfs?\b|\bunit trust\b|\boeic\b|\bclosed.ended\b|\binvestment compan(y|ies)\b|\binvestment holdings?\b|\binvests? in\b|\binvestments\b|\bcapital partners\b|\bgrowth capital\b|\bseed\b/],
  ["Energy & Oil/Gas", /\boil\b|\bgas\b|\bpetroleum\b|\benergy\b|\butilit(y|ies)\b|\belectricity\b|\bpower generation\b|\brenewables?\b|\bsolar\b|\bwind (farms?|power)\b|\bnuclear\b|\bfusion\b|\bbatter(y|ies)\b|\bhydrogen\b|\bdrilling\b/],
  ["Mining & Extractives", /\bmining\b|\bminers?\b|\bminerals?\b|\bgold\b|\blithium\b|\buranium\b|\bcopper\b|\bmetals?\b|\bquarr(y|ies)\b/],
  ["Water & Waste", /\bwaste\b|\bwater (utility|company|supply)\b|\bsewage\b|\brecycling\b/],
  ["Pharma & Healthcare", /\bnhs\b|\bpharma\w*\b|\bmedicines?\b|\bmedical\b|\bhealth ?care\b|\bhealth\b|\bbiotech\w*\b|\bbiolog\w*\b|\bdiagnostics?\b|\bsurgical\b|\btherap\w*\b|\blife sciences?\b|\bclinical\b|\bdrugs?\b|\bhospitals?\b|\bdental\b|\bcare homes?\b|\blongevity\b|\bcardiovascular\b|\bbiomarker\b|\bveterinary\b|\bmedtech\b|\bdna\b|\bsequencing\b|\bgenom\w*\b|\bregistered care\b|\bsupported living\b|\bsocial care\b/],
  ["Education", /\beducation\w*\b|\bacadem(?:y|ies)\b|\blearning\b|\bschools?\b|\buniversit\w*\b|\btraining\b|\be-learning\b/],
  ["Construction & Property", /\bproperty\b|\bproperties\b|\breal estate\b|\breits?\b|\bhousebuild\w*\b|\bconstruction\b|\bbuilding\b|\bhomes\b|\bland (ownership|and property)\b|\bdevelopers?\b|\binfrastructure (group|solutions|contractors?)\b|\barchitect\w*\b|\btown planners?\b/],
  ["Finance & Banking", /\bbank(s|ing)?\b|\bfinancial\b|\bfinance\b|\binsurance\b|\binsurer\b|\bassurance\b|\bpayments?\b|\bfintech\b|\basset management\b|\bfund management\b|\binvestment management\b|\bwealth\b|\bbroker\w*\b|\bmortgages?\b|\blending\b|\bstockbrok\w*\b|\bcredit\b|\bcapital markets\b|\bexchange\b|\binvestment advis\w+\b|\bfinancing\b/],
  ["Tech & Telecoms", /\btech\b|\btechnolog\w*\b|\bsoftware\b|\bsemiconductors?\b|\bchips?\b|\btelecom\w*\b|\binternet\b|\bsocial media\b|\bdata\b|\bartificial intelligence\b|\bai\b|\bcyber\w*\b|\bcloud\b|\bcomputing\b|\bdigital\b|\belectronics?\b|\bapps?\b|\bplatform\b|\bcommunications\b|\bartifi\w+ intelligence\b|\bit services\b|\binformation technology\b/],
  ["Transport & Logistics", /\btransport\w*\b|\blogistics\b|\bairlines?\b|\baviation\b|\bshipping\b|\brailways?\b|\bbus (services|operator)\b|\bfreight\b|\bcourier\b|\bparcels?\b|\baircraft (charter\w*|leasing)\b|\bcharter company\b/],
  ["Hospitality, Arts & Sport", /\bhotels?\b|\brestaurants?\b|\bpubs?\b|\bleisure\b|\btravel\b|\bholidays?\b|\bentertainment\b|\bsports?\b|\bfootball\b|\bmusic\b|\bfilm\b|\btheatre\b|\bgaming\b|\bcoffee\b|\bcinemas?\b|\bresort\b|\bgolf\b|\bglamping\b|\bevents?\b|\bsporting\b|\bhospitality\b/],
  ["Media & Publishing", /\bmedia\b|\bpublish\w*\b|\bbroadcast\w*\b|\bnewspapers?\b|\bmagazines?\b|\bradio\b|\btelevision\b/],
  ["Legal Services", /\bbarristers?\b|\blegal\b|\blaw firm\b|\bsolicitors?\b/],
  ["Agriculture & Food", /\bfoods?\b|\bagricultur\w*\b|\bfarming\b|\bfarms?\b|\bdairy\b|\bfishing\b|\bfeed\b|\bdrinks?\b|\bbeverages?\b/],
  ["Retail & Wholesale", /\bretail\w*\b|\bsupermarkets?\b|\bwholesal\w*\b|\be-?commerce\b|\bconsumer\b|\bcosmetics?\b|\bfashion\b|\bclothing\b|\bapparel\b|\bhome improvement\b|\bstores?\b|\bshops?\b|\bjewell\w*\b/],
  ["Business & Professional Services", /\bprofessional services\b|\bsupport services\b|\bconsult\w*\b|\boutsourc\w*\b|\bstaffing\b|\brecruit\w*\b|\banalytics\b|\badvertising\b|\binspection\b|\btesting\b|\baccountants?\b|\badvis(ory|ers?)\b|\badvice\b|\bservices\b|\bpublic relations\b|\bmarket (research|and brand)\b|\bpolling\b/],
  ["Chemicals & Manufacturing", /\bchemicals?\b|\bmanufactur\w*\b|\bengineering\b|\bindustrial\w*\b|\bmachinery\b|\belectrical (equipment|engineering)\b|\bmaterials\b|\bautomotive\b|\bmotor\b|\bcars?\b|\baerospace\b|\bpackaging\b|\bsteel\b|\bpolymers?\b|\bcables?\b|\bplastics?\b|\bproducts\b|\bgoods\b|\bair conditioning\b|\bpumps\b/],
];

const PRIORITY = 4; // Tobacco, Gambling, Alcohol, Defence & Arms

// Famous companies whose register entry gives no description, by companyKey (lib/holdingsView.js). Only used when the description settles nothing.
const KNOWN = {
  "berkshire hathaway": "Finance & Banking",
  alphabet: "Tech & Telecoms", amazon: "Retail & Wholesale", microsoft: "Tech & Telecoms", apple: "Tech & Telecoms", nvidia: "Tech & Telecoms", unilever: "Retail & Wholesale",
  astrazeneca: "Pharma & Healthcare", shell: "Energy & Oil/Gas", "royal dutch shell": "Energy & Oil/Gas", bp: "Energy & Oil/Gas", diageo: "Alcohol", hsbc: "Finance & Banking", barclays: "Finance & Banking",
  "meta platforms": "Tech & Telecoms", "rio tinto": "Mining & Extractives", bhp: "Mining & Extractives", visa: "Finance & Banking", mastercard: "Finance & Banking",
};

// Companies whose one-word description would sort them wrongly ("drinks" is not necessarily alcohol, but Diageo's business is).
const FIRST = { diageo: "Alcohol", "smith and nephew": "Pharma & Healthcare" };

// { industry, why } for a company, where `why` says what settled it ("description", "name" or "known company"), or { industry: OTHER, why: null }.
// "Owner of the offices of Alto Energy Limited" is a landlord: the trade in another company's name is that company's, not this one's.
const TENANT = /\b(offices?|premises|buildings?|property|land)\s+(of|used by|let to|leased to)\s+(the\s+)?([A-Z0-9][\w&'’.-]*\s+){1,6}(Limited|Ltd|PLC|plc|LLP)\b/g;

export function industryOf(name, description, key) {
  const words = (s) => String(s ?? "").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9£.\- ]+/g, " ");
  if (FIRST[key]) return { industry: FIRST[key], why: "known company" };
  // The description is read before the name. In a long description the word that comes first says what the company is ("designs, manufactures ... for construction and healthcare" is a
  // manufacturer), so the rule whose word appears earliest wins, and the order of the rules only breaks a tie.
  for (const [text, why] of [[words(String(description ?? "").replace(TENANT, "$1")), "description"], [words(name), "name"]]) {
    if (!text.trim()) continue;
    // The narrow, sensitive industries are decided by their word wherever it falls ("online gambling" is gambling, not technology).
    const priority = RULES.slice(0, PRIORITY).find(([, re]) => re.test(text));
    if (priority) return { industry: priority[0], why };
    let best = null;
    for (const [industry, re] of RULES) {
      const at = re.exec(text)?.index;
      if (at !== undefined && (best === null || at < best.at)) best = { industry, at };
    }
    if (best) return { industry: best.industry, why };
  }
  const known = KNOWN[key];
  return known ? { industry: known, why: "known company" } : { industry: OTHER, why: null };
}

// Every industry with at least one current holding, biggest first with "Other / Uncategorised" last: { name, colour, companies, holdings, mps, peers }, where mps and peers count the members
// (not holdings) in each House with a current holding in the industry. A company is counted once, under the industry industryOf gives it.
export function industryBreakdown(view) {
  const groups = byCompany(visibleRows(view, { ended: false }), view.people);
  const out = new Map();
  for (const g of groups) {
    const { industry } = industryOf(g.name, g.description, g.key);
    const e = out.get(industry) ?? { name: industry, colour: INDUSTRY_COLOURS[industry] ?? INDUSTRY_COLOURS[OTHER], companies: 0, holdings: 0, mpSet: new Set(), peerSet: new Set() };
    e.companies += 1;
    e.holdings += g.rows.length;
    for (const r of g.rows) (view.people[r.p].house === "C" ? e.mpSet : e.peerSet).add(r.p);
    out.set(industry, e);
  }
  return [...out.values()]
    .map(({ mpSet, peerSet, ...e }) => ({ ...e, mps: mpSet.size, peers: peerSet.size }))
    .sort((a, b) => (a.name === OTHER) - (b.name === OTHER) || b.holdings - a.holdings || a.name.localeCompare(b.name));
}
