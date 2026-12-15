// Industries checked by hand, for businesses whose Companies House codes say nothing (a holding company, a partnership that files no
// code) or describe a side activity. Each needs a published account of what the business does, given as `evidence`; one that cannot be
// confirmed stays blank. Keyed by company number where the registers give one, so a look-alike name cannot pick up the entry.
// Checked 9 December 2026.

const wiki = (page) => `https://en.wikipedia.org/wiki/${page}`;

export const CHECKED_BY_HAND = [
  { number: "03407696", name: "British American Tobacco", sector: "Tobacco", evidence: wiki("British_American_Tobacco") },
  { number: "05757208", name: "Heathrow Airport Holdings", sector: "Transport & Logistics", evidence: wiki("Heathrow_Airport_Holdings") },
  { number: "OC303525", name: "PricewaterhouseCoopers", sector: "Business & Professional Services", evidence: wiki("PwC") },
  { name: "Ernst & Young", sector: "Business & Professional Services", evidence: wiki("Big_Four_accounting_firms") },
  { number: "03977902", name: "Google UK", sector: "Tech & Telecoms", evidence: "https://about.google/" },
  { number: "07042994", name: "Palantir Technologies UK", sector: "Tech & Telecoms", evidence: wiki("Palantir_Technologies") },
  { number: "01471066", name: "Sony Music Entertainment UK", sector: "Media & Publishing", evidence: "https://www.sonymusic.co.uk/" },
  { name: "Babcock International Group", sector: "Defence & Arms", evidence: "https://www.babcockinternational.com/" },
  { number: "03521776", name: "Ecotricity Group", sector: "Energy & Oil/Gas", evidence: "https://ecotricity.co.uk/" },
  { number: "01004502", name: "Trailfinders", sector: "Hospitality, Arts & Sport", evidence: "https://www.trailfinders.com/" },
  { number: "02011009", name: "IPGL", sector: "Finance & Banking", evidence: wiki("Michael_Spencer") },
  { number: "04987694", name: "The Cayzer Trust Company", sector: "Finance & Banking", evidence: "https://www.caledonia.com/wp-content/uploads/2024/06/5.-CTC-Signed-Accounts-2022.pdf" },
  { number: "OC306074", name: "Fenchurch Advisory Partners", sector: "Finance & Banking", evidence: "https://fenchurchadvisory.com/" },
  { number: "OC354497", name: "Greybull Capital", sector: "Finance & Banking", evidence: "https://mergr.com/investor/greybull-capital" },
  { number: "OC372774", name: "Marriott Harrison", sector: "Legal Services", evidence: "https://www.sra.org.uk/consumers/register/organisation/?sraNumber=567237" },
  { number: "03955434", name: "Centrax Industries", sector: "Chemicals & Manufacturing", evidence: "https://centraxgt.com/about-us/" },
  { number: "00710682", name: "S Wernick & Sons (Holdings)", sector: "Construction & Property", evidence: "https://wernick.co.uk/about/" },
  { number: "07153492", name: "Excool", sector: "Chemicals & Manufacturing", evidence: "https://new.abb.com/news/detail/134377/excool-delivers-advanced-data-center-cooling-solutions-powered-by-abb-technology" },
  { number: "09137387", name: "Mixergy", sector: "Chemicals & Manufacturing", evidence: "https://eng.ox.ac.uk/case-studies/mixergy-paves-the-way-for-a-smarter-sustainable-energy-future" },
  { number: "00275552", name: "Nutricia", sector: "Pharma & Healthcare", evidence: "https://www.danone.com/gb/en/brands/sn/nutricia.html" },
  { number: "01769822", name: "Danone", sector: "Agriculture & Food", evidence: "https://www.danone.com/gb/en/group/about-us.html" },
  { number: "00553452", name: "The Goodwood Estate", sector: "Hospitality, Arts & Sport", evidence: "https://www.goodwood.com/horseracing/about" },
  { number: "06816897", name: "Womad Festivals", sector: "Hospitality, Arts & Sport", evidence: "https://www.britannica.com/topic/WOMAD" },
  { name: "Hat Trick Productions", sector: "Media & Publishing", evidence: wiki("Hat_Trick_Productions") },
  { name: "David Luxton Associates", sector: "Media & Publishing", evidence: "https://querytracker.net/agent/17461" },
  // Added 11 December 2026, the largest donors the weekly check found with no industry (donations over 50,000 pounds across both registers).
  { name: "JC Bamford Excavators", sector: "Chemicals & Manufacturing", evidence: wiki("JCB_(company)") },
  { name: "Co-operative Group", sector: "Retail & Wholesale", evidence: wiki("Co-operative_Group") },
  { name: "Central England Co-operative", sector: "Retail & Wholesale", evidence: wiki("Central_England_Co-operative") },
  { name: "Associated British Ports Holdings", sector: "Transport & Logistics", evidence: wiki("Associated_British_Ports") },
  { name: "Allen Overy Shearman Sterling", sector: "Legal Services", evidence: wiki("A%26O_Shearman") },
  { name: "BBC Studios", sector: "Media & Publishing", evidence: wiki("BBC_Studios") },
  { name: "East of England Co-op", sector: "Retail & Wholesale", evidence: wiki("East_of_England_Co-op") },
  { name: "PricewaterCoopers", sector: "Business & Professional Services", evidence: wiki("PwC") },
  { name: "All England Lawn Tennis Club", sector: "Hospitality, Arts & Sport", evidence: wiki("All_England_Lawn_Tennis_and_Croquet_Club") },
  { name: "Allwyn Entertainment", sector: "Gambling", evidence: wiki("Allwyn_Entertainment") },
  // Added 14 December 2026, after looking up every large donor the weekly check had listed.
  // Files the code for building electricity utility projects; a search result quotes the Open Party, which it funds, calling it a wind energy company.
  { number: "04599328", name: "Renewable Energy Partnerships", sector: "Energy & Oil/Gas", evidence: "https://find-and-update.company-information.service.gov.uk/company/04599328" },
  { number: "12456925", name: "Green Britain Group", sector: "Energy & Oil/Gas", evidence: wiki("Ecotricity") },
  // Owned by Community Wind Power (Holdings) Ltd, the wind developer now trading as CWP Energy.
  { number: "13697724", name: "Community Wind Power EBT", sector: "Energy & Oil/Gas", evidence: "https://cwpenergy.uk/" },
  // The parent of A.C. Entertainment Technologies, a wholesaler of stage lighting and sound equipment.
  { number: "04513462", name: "A.C. Worldwide Group", sector: "Retail & Wholesale", evidence: "https://find-and-update.company-information.service.gov.uk/company/01626564/persons-with-significant-control" },
  { number: "OC412989", name: "Good Faith Partnership", sector: "Business & Professional Services", evidence: "https://www.prca.global/organisation/prca-member-directory/37036" },
  { number: "05204672", name: "Investors In Private Capital", sector: "Finance & Banking", evidence: "https://www.desmog.com/2026/10/12/who-funds-reform-uk-the-business-interests-of-nigel-farage-major-donors/" },
  { number: "15958977", name: "Eldridge Capital Management Services (UK)", sector: "Finance & Banking", evidence: wiki("Eldridge_Industries") },
];

const padded = (n) => String(n ?? "").toUpperCase().replace(/\s+/g, "").replace(/^(\d{1,7})$/, (d) => d.padStart(8, "0"));
const plain = (name) => String(name ?? "").toLowerCase().replace(/\b(ltd|limited|plc|llp|the)\b/g, "").replace(/[^a-z0-9]/g, "");

// numbers: the company numbers the registers give for this donor. By name, only the whole name will do.
export function checkedByHand(name, numbers = []) {
  const held = new Set(numbers.map(padded));
  return CHECKED_BY_HAND.find((c) => (c.number && held.has(c.number)) || plain(c.name) === plain(name)) ?? null;
}
