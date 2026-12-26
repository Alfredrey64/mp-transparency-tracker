// Where English councils' money comes from and what it goes on, as budgeted for 2026-27, in £ billion, for the flow on "Where council money goes". Every figure is typed from
// the GOV.UK release below (Tables 1a, 2a and 3a). When the release for a new year appears, the weekly content check names it: retype the figures and move the dates on.
export const CHECKED = "26 December 2026";
export const ENDS = "2027-03-31";
const RELEASE = ["GOV.UK: Local authority revenue expenditure and financing, England, 2026 to 2027 budget", "https://www.gov.uk/government/statistics/local-authority-revenue-expenditure-and-financing-england-2026-to-2027-budget"];
const DUTIES = ["GOV.UK: local government structure and elections (which council does what)", "https://www.gov.uk/guidance/local-government-structure-and-elections"];

export const TOTAL = 151.3;
export const SERVICES = 148.8;

export const COUNCIL_IN = [
  { key: "counciltax", label: "Council tax", short: "Council tax", amountBn: 46.8, color: "#2F6FD6" },
  { key: "schoolsgrant", label: "Schools grant", short: "Schools grant", amountBn: 38.2, color: "#1F9D6B" },
  { key: "rates", label: "Business rates", short: "Business rates", amountBn: 21.4, color: "#8A4FC0" },
  { key: "othergrants", label: "Other government grants", short: "Other grants", amountBn: 21.1, color: "#2C9AA6" },
  { key: "rsg", label: "Revenue Support Grant", short: "Support grant", amountBn: 11.8, color: "#4E8F3C" },
  { key: "policegrant", label: "Police grant", short: "Police grant", amountBn: 10.5, color: "#4C5FA8" },
  { key: "savings", label: "Savings and other items", short: "Savings, other", amountBn: 1.5, color: "#8B94A7" },
];

export const COUNCIL_OUT = [
  { key: "education", label: "Education", amountBn: 49.1, color: "#2F6FD6" },
  { key: "adult", label: "Adult social care", amountBn: 28.7, color: "#C2415D" },
  { key: "police", label: "Police", amountBn: 18.4, color: "#4C5FA8" },
  { key: "children", label: "Children’s social care", amountBn: 17.0, color: "#E07A12" },
  { key: "environment", label: "Environmental services", amountBn: 7.8, color: "#3F8F5F" },
  { key: "transport", label: "Roads and transport", amountBn: 6.4, color: "#B8860B" },
  { key: "health", label: "Public health", amountBn: 4.5, color: "#1F9D9D" },
  { key: "central", label: "Central services", amountBn: 3.8, color: "#6E7B95" },
  { key: "housing", label: "Housing", amountBn: 3.7, color: "#1F9D6B" },
  { key: "fire", label: "Fire and rescue", amountBn: 3.1, color: "#D14B32" },
  { key: "culture", label: "Culture", amountBn: 2.6, color: "#8A4FC0" },
  { key: "planning", label: "Planning and development", amountBn: 2.3, color: "#A0664B" },
  { key: "otherservices", label: "Other services", amountBn: 1.2, color: "#9AA2B4" },
  { key: "rest", label: "Debt, parishes and adjustments", amountBn: 2.5, color: "#57617A" },
];

// "2025-26 against 2026-27" for one line, both in 2026-27 prices
const change = (before, after) => ({ title: "Compared with the year before", parts: [["2025-26 budget", before], ["2026-27 budget", after]], note: "Both in 2026-27 prices, so the difference is after inflation." });
const d = (what, how, lists, sources = [RELEASE], link) => ({ what, how, lists, sources, link });

export const COUNCIL_DETAILS = {
  counciltax: d("The charge on homes. It is the largest single source of councils’ money.",
    ["Each council works out how much it needs after reserves, other income and government funding, and sets its council tax to raise that amount.", "A household’s bill can include charges for the county, police, fire and a mayor as well as the local council."],
    [change(45.0, 46.8)], [RELEASE], ["/compareCouncils", "Compare council tax bills"]),
  schoolsgrant: d("The Dedicated Schools Grant: money from central government for schools.", ["It is the largest government grant to councils, which is why education is the largest thing they appear to spend on."], [change(36.5, 38.2)]),
  rates: d("Tax paid on business premises. Councils keep a share of what is collected.", ["How much each council keeps is set by the rates retention system, which changed for 2026-27. Some areas with devolution deals keep all of it."], [change(21.2, 21.4)]),
  othergrants: d("Grants that government departments pay for particular purposes.", ["The council decides how each is used within the purpose it was given for."], [{
    title: "What is in it", parts: [["Public health", 4.1], ["Better Care Fund (health and social care)", 2.5], ["Pupil premium", 1.1], ["Private finance (PFI) contracts", 1.0], ["Homelessness, rough sleeping and domestic abuse", 0.9], ["Families First Partnership", 0.8], ["Crisis and Resilience Fund", 0.8], ["Packaging producer responsibility", 0.7], ["Neighbourhood policing", 0.3], ["Other children and family grants", 0.3], ["Free school meals for infants", 0.3], ["All other grants", 8.4]] }]),
  rsg: d("A general grant from central government, with no restrictions on what it is spent on.", ["It grew sharply in 2026-27 because several separate grants, including the Social Care Grant, were folded into it."], [change(2.4, 11.8)]),
  policegrant: d("Central government’s grant towards policing.", ["Police and crime commissioners and police authorities count as local authorities in these figures, so their money is here too."], [change(9.9, 10.5)]),
  savings: d("Money taken from reserves (savings put by for later), and smaller items.", ["Reserves can only be spent once, so relying on them does not fix a gap that comes back each year."], [{
    title: "What is in it", parts: [["From reserves", 1.3], ["Other items", 0.2]], note: "Other items are mainly surpluses or shortfalls from collecting council tax and business rates. The official table’s lines differ from its total by about £0.2bn, which is included here." }]),

  education: d("Mostly money passed on to schools, and to early years and special needs places.", ["In two-tier areas this is a county council’s job.", "Early years spending rose by £1.4 billion, as free childcare expanded, and special schools and alternative provision by £1.3 billion."],
    [{ title: "Government grants aimed at it", parts: [["Dedicated Schools Grant", 38.2], ["Pupil premium", 1.1], ["Free school meals for infants", 0.3]] }, change(46.7, 49.1)], [RELEASE, DUTIES]),
  adult: d("Care and support for adults, which councils are responsible for arranging.", ["Within it, physical support for older people rose by £483 million and learning disability support for adults by £414 million."], [change(27.2, 28.7)], [RELEASE, DUTIES], ["/tracker", "See the care figures on the public services pages"]),
  police: d("The police forces, budgeted through police and crime commissioners and police authorities.", ["About £10.5 billion comes as the police grant, and much of the rest from the police charge on council tax bills."], [change(18.0, 18.4)]),
  children: d("Protecting and looking after children, and supporting families.", ["Most of the rise is for children looked after by councils (up £929 million). Family support is up £247 million."], [change(15.9, 17.0)], [RELEASE, DUTIES]),
  environment: d("Services such as collecting and disposing of rubbish and environmental health.", ["In two-tier areas, district councils collect rubbish and county councils dispose of it."], [change(7.3, 7.8)], [RELEASE, DUTIES]),
  transport: d("Highways and transport: the roads councils look after and local transport.", ["London’s authority-wide transport spending is large enough to be shown apart."], [{ title: "Who spends it", parts: [["Councils outside the Greater London Authority", 4.3], ["The Greater London Authority", 2.1]] }, change(6.1, 6.4)]),
  health: d("Councils’ public health work, paid for largely by the Public Health Grant.", ["The grant now also covers stop-smoking services and drug and alcohol treatment programmes."], [{ title: "Government grant aimed at it", parts: [["Public Health Grant", 4.1]] }, change(4.3, 4.5)]),
  central: d("Services run for the whole council that support the others: building costs, administration and IT.", ["This is the closest figure to a council’s own running costs, though staff who deliver services are counted within those services."], [change(3.6, 3.8)]),
  housing: d("Housing services outside councils’ own rented homes, which have a separate account.", ["Most of it is homelessness, which rose by £302 million."], [{ title: "What is in it", parts: [["Homelessness", 2.4], ["Other housing services", 1.3]] }, change(3.3, 3.7)], [RELEASE, DUTIES], ["/topics", "See the housing figures"]),
  fire: d("Fire and rescue services.", ["Some are run by councils and others by separate fire authorities, which raise their own charge on council tax bills."], [change(3.1, 3.1)]),
  culture: d("Cultural services, which include things such as libraries.", ["This is the only service the department reports as budgeted to fall, by £61 million or 2.3%."], [change(2.7, 2.6)], [RELEASE, DUTIES]),
  planning: d("Deciding planning applications and supporting development.", ["In two-tier areas, district councils decide most planning applications."], [change(2.1, 2.3)], [RELEASE, DUTIES], ["/planningYourSay", "How to have your say on a planning application"]),
  otherservices: d("Service spending that does not fit the headings above.", ["The release gives it as a single line."], [change(1.2, 1.2)]),
  rest: d("What is needed to get from the £148.8 billion spent on services to the £151.3 billion councils have to fund.", ["Several things are added and others taken off. The net effect is about £2.5 billion more."], [{
    title: "Some of what goes in", parts: [["Housing benefit paid out", 11.9], ["Loan repayments and interest", 7.6], ["Parish and town councils", 0.9]], note: "Taken off against these are other sums, the largest being £9.4 billion that government pays back for housing benefit." }]),
};
