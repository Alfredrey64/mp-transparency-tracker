// Every think tank Who Funds You? rates, with its grade, in the order of the table on whofundsyou.org/the-ratings.
// The table is published as a picture, so it is copied here by hand (the weekly content check says when it is due).
// All of them are listed, so the choice of who appears is not this site's.

export const RATINGS_DATED = "October 2026";
export const RATINGS_URL = "https://whofundsyou.org/the-ratings/";

export const RATINGS = {
  A: [
    "Resolution Foundation", "New Economics Foundation", "Tax Justice Network", "Institute for Fiscal Studies", "Fabian Society", "Compass",
    "Institute for Public Policy Research", "Unlock Democracy", "Runnymede Trust", "British Future", "Centre for Cross Border Studies",
    "Institute of Welsh Affairs", "The Bevan Foundation", "The Common Weal", "Migration Policy Scotland",
    "Centre for Health and the Public Interest", "Centre", "Demos", "Centre for London", "Re:State", "These Islands",
  ],
  B: ["Centre for Cities", "Social Market Foundation", "Green Alliance", "Institute for Government"],
  C: [
    "Chatham House", "Bright Blue", "Royal United Services Institute", "Pivotal", "Onward", "The Foreign Policy Centre", "New Local",
    "Jimmy Reid Foundation",
  ],
  D: [
    "Centre for Social Justice", "Institute of Economic Affairs", "Public Policy Projects", "The Entrepreneurs Network", "Enlighten",
    "The Tony Blair Institute", "ThinkLabour",
  ],
  E: [
    "E3G", "Centre for Policy Studies", "Business for Scotland", "Prosperity Institute", "Policy Exchange", "Civitas",
    "Adam Smith Institute", "TaxPayers’ Alliance", "The Centre for Enterprise, Markets and Ethics", "Global Warming Policy Foundation",
    "Migration Watch", "Our Scottish Future", "Scottish Business UK", "Cambridge Circus Research", "The Centre for a Better Britain",
  ],
};

// What each grade requires, from whofundsyou.org/methodology.
export const GRADE_MEANS = {
  A: "Names every funder who gave £5,000 or more, and how much each gave",
  B: "Names the funders behind at least 85% of that money, in narrow bands",
  C: "Names the funders behind at least half of that money",
  D: "Names some funders, but only a minority or not systematically",
  E: "Gives no information about its funders, or next to none",
};

export const RATED = Object.values(RATINGS).flat().length;
export const gradeOf = (name) => Object.keys(RATINGS).find((g) => RATINGS[g].includes(name)) ?? null;
