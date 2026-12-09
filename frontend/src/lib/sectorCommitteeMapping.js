// Maps a donor's industry (from lib/donorSectors.js) onto the Commons select
// committee that scrutinises that industry — the bridge that lets the app show
// "this MP sits on the committee overseeing the same industry as one of their
// declared donors", without pretending to know whether the two are connected.
//
// One industry maps to at most one committee, and only where the committee's
// remit plainly covers it. "Business & Professional Services" holds everything
// from recruiters to architects, so no committee is said to oversee it: it used
// to be counted as legal work and set beside the Justice Committee.
//
// The names are Parliament's own. The daily committee collection fails if one of
// them is no longer in its list, since a renamed committee would show nothing.
const BUSINESS = "Business, Innovation, Science and Trade Committee";

const SECTOR_TO_COMMITTEE = {
  "Energy & Oil/Gas": "Energy Security and Net Zero Committee",
  "Mining & Extractives": BUSINESS,
  "Water & Waste": "Environment, Food and Rural Affairs Committee",
  "Agriculture & Food": "Environment, Food and Rural Affairs Committee",
  "Tobacco": "Health and Social Care Committee",
  "Alcohol": "Health and Social Care Committee",
  "Gambling": "Digital, Culture, Media and Sport Committee",
  "Pharma & Healthcare": "Health and Social Care Committee",
  "Education": "Education Committee",
  "Construction & Property": "Housing, Communities and Local Government Committee",
  "Retail & Wholesale": BUSINESS,
  "Hospitality, Arts & Sport": "Digital, Culture, Media and Sport Committee",
  "Transport & Logistics": "Transport Committee",
  "Media & Publishing": "Digital, Culture, Media and Sport Committee",
  "Tech & Telecoms": "Science and Technology Committee (Commons)",
  "Finance & Banking": "Treasury Committee",
  "Legal Services": "Justice Committee",
  "Chemicals & Manufacturing": BUSINESS,
  "Defence & Arms": "Defence Committee",
  // Employment and trade union law sit with the business department.
  "Trade Unions": BUSINESS,
};

export const COMMITTEES_NAMED = [...new Set(Object.values(SECTOR_TO_COMMITTEE))];

export function sectorToCommittee(sector) {
  return SECTOR_TO_COMMITTEE[sector] ?? null;
}
