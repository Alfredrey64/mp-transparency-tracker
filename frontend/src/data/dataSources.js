// Every dataset the site shows, with where it comes from, for the list on "Where our data comes from". The dates and results are not typed here: scripts/data-status-plugin.mjs
// reads them from the files themselves when the site is built.
//
// A new step in the daily refresh, a new hand-kept row or a new issue page must be added here (or to NOT_LISTED): dataStatus.test.js fails until it is.

export const GROUPS = [
  { key: "parliament", title: "MPs, peers and Parliament" },
  { key: "money", title: "Money and influence" },
  { key: "government", title: "Government, the economy and public services" },
  { key: "local", title: "Your area" },
  { key: "typed", title: "Typed in and checked by a person" },
  { key: "checks", title: "Checks run on the data" },
];

const MEMBERS = ["UK Parliament Members API", "https://members-api.parliament.uk/"];
const INTERESTS = ["UK Parliament register of interests", "https://interests-api.parliament.uk/"];
const COMMONS_VOTES = ["UK Parliament Commons Votes API", "https://commonsvotes-api.parliament.uk/"];
const BILLS = ["UK Parliament Bills API", "https://bills-api.parliament.uk/"];
const COMMITTEES = ["UK Parliament committees", "https://committees.parliament.uk/"];
const HANSARD = ["Hansard", "https://hansard.parliament.uk/"];
const IPSA = ["IPSA", "https://www.theipsa.org.uk/"];
const GOVUK = ["GOV.UK", "https://www.gov.uk/"];
const ONS = ["Office for National Statistics", "https://www.ons.gov.uk/"];

const row = (title, [publisher, url]) => ({ title, publisher, url });

// The daily refresh: [group, the step's name in report-pipeline-status.js, what a reader would call it, [publisher, address]].
export const DAILY = [
  ["parliament", "Voting records", row("Commons votes, and how each MP voted", COMMONS_VOTES)],
  ["parliament", "Lords votes (how every peer voted)", row("Lords votes, and how each peer voted", ["UK Parliament Lords Votes API", "https://lordsvotes-api.parliament.uk/"])],
  ["parliament", "What the amendments voted on were", row("What each amendment peers or MPs voted on would have done", ["UK Parliament Bills API", "https://bills-api.parliament.uk/"])],
  ["parliament", "What each vote on a change to a bill was for (Bills API)", row("What each vote on a change to a bill was for", BILLS)],
  ["parliament", "Bills", row("Bills going through Parliament", BILLS)],
  ["parliament", "The stages each bill has been through", row("The stages each bill has passed", BILLS)],
  ["parliament", "Bill amendments", row("Amendments put down to bills", BILLS)],
  ["parliament", "Statutory instruments", row("Laws made by ministers", ["UK Parliament Statutory Instruments API", "https://statutoryinstruments-api.parliament.uk/"])],
  ["parliament", "Acts of Parliament made law this year (legislation.gov.uk)", row("Acts made law this year", ["legislation.gov.uk", "https://www.legislation.gov.uk/"])],
  ["parliament", "Treaties before Parliament", row("Treaties before Parliament", ["UK Parliament Treaties API", "https://treaties-api.parliament.uk/"])],
  ["parliament", "Parliament calendar (what is coming up)", row("What is coming up in Parliament", ["UK Parliament What's On", "https://whatson.parliament.uk/"])],
  ["parliament", "Background notes for calendar entries (committee purposes, earlier debates)", row("Background notes on calendar entries", HANSARD)],
  ["parliament", "Select committees", row("Select committees and their members", COMMITTEES)],
  ["parliament", "Committee reports and government replies", row("Committee reports and government replies", COMMITTEES)],
  ["parliament", "Standards reports", row("Standards reports on MPs", COMMITTEES)],
  ["parliament", "What happened and the outcome, read from each standards report", row("What each standards report found", COMMITTEES)],
  ["parliament", "Written questions", row("Written questions and answers", ["UK Parliament written questions", "https://questions-statements.parliament.uk/"])],
  ["parliament", "Backbench bills and early day motions", row("Backbench bills and early day motions", BILLS)],
  ["parliament", "Early day motions MPs signed", row("Early day motions each MP signed", ["UK Parliament early day motions", "https://edm.parliament.uk/"])],
  ["parliament", "MP activity", row("Each MP's recent activity", HANSARD)],
  ["parliament", "The newest Budget or fiscal statement", row("Which Budget is the latest, so older pictures of one say so", ["GOV.UK: HM Treasury", "https://www.gov.uk/government/organisations/hm-treasury"])],
  ["parliament", "How often MPs speak (Hansard)", row("How often each MP speaks", HANSARD)],
  ["parliament", "MP careers (terms, posts, party changes)", row("MPs' careers", MEMBERS)],
  ["parliament", "Former MPs", row("MPs who have left", MEMBERS)],
  ["parliament", "By-elections", row("By-elections", MEMBERS)],
  ["parliament", "By-election results", row("By-election results", MEMBERS)],
  ["parliament", "House of Lords peers", row("Members of the House of Lords", MEMBERS)],
  ["parliament", "Lords careers (arrival, former MPs, posts)", row("Peers' careers", MEMBERS)],
  ["parliament", "Who is in the House of Lords", row("How many peers there are, their parties, and who has left", MEMBERS)],
  ["parliament", "What the timeline committees were", row("What each committee on a career timeline was set up to do", ["Parliament Committees API", "https://committees-api.parliament.uk"], ["Parliament Bills API", "https://bills-api.parliament.uk"])],
  ["parliament", "MP benchmarks (how each MP compares)", row("How each MP compares with others", ["Worked out here from Parliament's records", ""])],
  ["parliament", "On this day", row("On this day in Parliament", HANSARD)],
  ["parliament", "MP news", row("News headlines about each MP", ["Google News", "https://news.google.com/"])],
  ["parliament", "What each report, instrument and amended clause says it is about (from the authors' own documents)", row("What report summaries, ministers' memoranda and bill notes say", COMMITTEES)],
  ["parliament", "Plain-English rewrites of reports, instruments, votes on changes to bills, consultations and motions (AI, from the official wording)", row("Plain-English summaries, written by AI from the official wording", COMMITTEES)],

  ["money", "Financial interests", row("MPs' declared money, gifts and jobs", INTERESTS)],
  ["parliament", "Government and opposition posts", row("Who holds each government and opposition post", ["UK Parliament", "https://members.parliament.uk/"])],
  ["parliament", "What the opposition asked and voted on", row("The questions, answers and votes shown as examples on the Shadow cabinet page", HANSARD, ["Commons votes", "https://commonsvotes-api.parliament.uk"])],
  ["money", "Ministers' interests (GOV.UK list)", row("Ministers' interests, including family", ["Cabinet Office", "https://www.gov.uk/government/publications/list-of-ministers-interests"])],
  ["money", "Ministers' meetings and trips abroad (departments' returns)", row("Who ministers have met, and what their trips abroad cost", ["GOV.UK: departments' transparency returns", "https://www.gov.uk/government/collections/ministers-transparency-publications"])],
  ["money", "Register entry details and end dates", row("Family, property and shareholding details, and which entries have ended", INTERESTS)],
  ["money", "Shares and investments (Commons and Lords registers)", row("Shares and investments of MPs and peers", INTERESTS)],
  ["money", "Companies House records for companies members hold shares in", row("When each company a member holds shares in was registered and what business it has on file", ["Companies House", "https://find-and-update.company-information.service.gov.uk/"])],
  ["money", "MPs' outside payments summary", row("What MPs earn outside Parliament", INTERESTS)],
  ["money", "Party donations", row("Donations to political parties", ["Electoral Commission", "https://search.electoralcommission.org.uk/"])],
  ["money", "Donor sector tagging", row("What industry each donor is in", ["Companies House and pages checked by hand", "https://www.gov.uk/government/organisations/companies-house"])],
  ["money", "Company donors' records", row("When each company that gives was registered and what business it has on file", ["Companies House", "https://find-and-update.company-information.service.gov.uk/"])],
  ["money", "Who controls the news publishers", row("Who controls the company behind each news outlet", ["Companies House", "https://find-and-update.company-information.service.gov.uk/"])],
  ["money", "IPSA business cost claims", row("MPs' business cost claims", IPSA)],
  ["money", "What MPs cost (IPSA total spend)", row("What each MP costs in total", IPSA)],
  ["money", "Ministerial gifts & hospitality", row("Ministers' gifts and hospitality", GOVUK)],
  ["money", "Register of consultant lobbyists", row("Register of consultant lobbyists", ["Office of the Registrar of Consultant Lobbyists", "https://registrarofconsultantlobbyists.org.uk/"])],
  ["money", "Lobbying firms' profiles", row("Lobbying firms' clients and owners", ["the Registrar of Consultant Lobbyists and Companies House", "https://registrarofconsultantlobbyists.org.uk/"])],
  ["money", "Think tank charity register entries", row("Think tanks registered as charities", ["Charity Commission", "https://register-of-charities.charitycommission.gov.uk/"])],

  ["government", "ONS statistics (economy, prices, jobs, health, population)", row("The economy, prices, jobs, health and population", ONS)],
  ["government", "Regional breakdowns (jobs, housing, crime by place)", row("Jobs, housing and crime by region", ONS)],
  ["government", "Minimum wage and zero-hours figures (GOV.UK and ONS)", row("Minimum wage and zero-hours contracts", ["GOV.UK and ONS", "https://www.gov.uk/national-minimum-wage-rates"])],
  ["government", "Petitions", row("Petitions", ["UK Government and Parliament petitions", "https://petition.parliament.uk/"])],
  ["government", "Open government consultations", row("Open government consultations", ["GOV.UK", "https://www.gov.uk/search/policy-papers-and-consultations"])],
  ["government", "Special advisers report", row("Special advisers", GOVUK)],
  ["government", "National Audit Office reports", row("National Audit Office reports", ["National Audit Office", "https://www.nao.org.uk/"])],
  ["government", "Full Fact pledge list", row("The government's pledges and verdicts on them", ["Full Fact", "https://fullfact.org/government-tracker/"])],
  ["government", "Party leaders and portraits (Party History page)", row("Party leaders", ["Wikipedia", "https://en.wikipedia.org/"])],
  ["government", "Registered party leaders (Electoral Commission)", row("Every party's registered leader", ["Electoral Commission", "https://search.electoralcommission.org.uk/Search/Registrations"])],

  ["local", "Constituency results & petitions", row("Constituency results and local petitions", MEMBERS)],
  ["local", "Constituency history (former MPs)", row("Who has held each seat", MEMBERS)],
  ["local", "Councils (councillors, make-up, election dates)", row("Councils, councillors and election dates", ["Open Council Data UK", "https://opencouncildata.co.uk/"])],
  ["local", "Councillor list (searchable, every council)", row("Searchable list of councillors", ["Open Council Data UK", "https://opencouncildata.co.uk/"])],
  ["local", "Other elected representatives (police, mayors, devolved members)", row("Mayors, police commissioners and devolved members", ["Parliaments, ONS and Wikipedia", ""])],
  ["local", "Constituency jobs and pay (Nomis)", row("Jobs and pay in each constituency", ["Nomis (ONS)", "https://www.nomisweb.co.uk/"])],
  ["local", "House prices by council (UK House Price Index)", row("House prices by council", ["HM Land Registry", "https://www.gov.uk/government/collections/uk-house-price-index-reports"])],
  ["local", "Road casualties by council (Department for Transport)", row("Road casualties by council", ["Department for Transport", "https://www.gov.uk/government/collections/road-accidents-and-safety-statistics"])],

  ["checks", "Votes and bills checked against Parliament's own records", row("Votes and bills compared with Parliament's records", COMMONS_VOTES)],
  ["checks", "Donations checked against Parliament's register", row("Donations compared with Parliament's register", INTERESTS)],
  ["checks", "Which donor spellings are the same donor", row("Matching one donor's different spellings", INTERESTS)],
  ["checks", "Which money records to count, and how", row("Stopping money being counted twice", INTERESTS)],
  ["checks", "MPs who have left removed from the MPs table", row("Removing MPs who have left", MEMBERS)],
  ["checks", "Sanity check on rebuilt data (a broken or emptied file is put back)", row("Broken or emptied files are put back", ["Checked here", ""])],
];

// Files with their own date, collected weekly or when a new edition is out. `hand` names a row of scripts/hand-kept.mjs, which gives the date key and how often; `file` and `every` do the
// same for the four collected from the site owner's own computer, because their publishers turn away GitHub.
export const COLLECTED = [
  { group: "government", file: "rttWaits.json", key: "fetchedAt", every: 16, ...row("Hospital waiting times", ["NHS England", "https://www.england.nhs.uk/statistics/"]) },
  { group: "government", file: "aeNearYou.json", key: "fetchedAt", every: 16, ...row("A&E waiting times", ["NHS England", "https://www.england.nhs.uk/statistics/"]) },
  { group: "government", file: "gpAppointments.json", key: "fetchedAt", every: 16, ...row("GP appointments", ["NHS England Digital", "https://digital.nhs.uk/data-and-information/publications/statistical/appointments-in-general-practice/"]) },
  { group: "local", file: "bathingWater.json", key: "fetchedAt", every: 16, ...row("Bathing water quality", ["Environment Agency", "https://environment.data.gov.uk/bwq/profiles/"]) },
  { group: "local", hand: "council-tax", ...row("Council tax by council", ["GOV.UK: council tax levels", "https://www.gov.uk/government/statistics/council-tax-levels-set-by-local-authorities-in-england-2026-to-2027"]) },
  { group: "local", hand: "council-complaints", ...row("Complaints about councils", ["Local Government and Social Care Ombudsman", "https://www.lgo.org.uk/information-centre/reports/annual-review-reports/local-government-complaint-reviews"]) },
  { group: "local", hand: "council-services", ...row("Road condition, road repairs and fly-tipping", ["GOV.UK", "https://www.gov.uk/government/statistical-data-sets/road-condition-statistics-data-tables-rdc"]) },
  { group: "local", hand: "asylum-support", ...row("Asylum accommodation and support", ["Home Office", "https://www.gov.uk/government/statistical-data-sets/immigration-system-statistics-data-tables"]) },
  { group: "local", hand: "homelessness", ...row("Homelessness", ["GOV.UK: homelessness tables", "https://www.gov.uk/government/statistical-data-sets/live-tables-on-homelessness"]) },
  { group: "local", hand: "housing-supply", ...row("New homes", ["GOV.UK: housing supply tables", "https://www.gov.uk/government/statistical-data-sets/live-tables-on-net-supply-of-housing"]) },
  { group: "local", hand: "private-rents", ...row("Private rents", ["ONS Price Index of Private Rents", "https://www.ons.gov.uk/economy/inflationandpriceindices/datasets/priceindexofprivaterentsukmonthlypricestatistics"]) },
  { group: "local", hand: "waste-recycling", ...row("Waste and recycling", ["Defra", "https://www.gov.uk/government/statistics/local-authority-collected-waste-management-annual-results"]) },
  { group: "local", hand: "child-poverty", ...row("Children in low-income families", ["Department for Work and Pensions", "https://www.gov.uk/government/collections/children-in-low-income-families-local-area-statistics"]) },
  { group: "local", hand: "local-health", ...row("Health in each council area", ["Fingertips public health data", "https://fingertips.phe.org.uk/"]) },
  { group: "local", hand: "schools-near-you", ...row("Ofsted results for schools", ["Ofsted", "https://www.gov.uk/government/statistical-data-sets/monthly-management-information-ofsteds-school-inspections-outcomes"]) },
  { group: "local", hand: "school-results", ...row("School exam and test results", ["Department for Education", "https://explore-education-statistics.service.gov.uk/"]) },
  { group: "local", hand: "health-services", ...row("Ratings for GPs, care homes and hospitals", ["Care Quality Commission", "https://www.cqc.org.uk/about-us/transparency/using-cqc-data"]) },
];

// Rows of scripts/hand-kept.mjs that a person types in or checks.
export const BY_HAND = [
  { hand: "election-day-notes", ...row("How each nation votes, and notes on the next polling day", ["GOV.UK, legislation.gov.uk and the Electoral Office for Northern Ireland", ""]) },
  { hand: "coming-changes", ...row("Dated changes to pay, benefits, tax and bills", ["GOV.UK and Ofgem", "https://www.gov.uk/"]) },
  { hand: "stand-rules", ...row("Who can stand for election, and what it takes", ["legislation.gov.uk", "https://www.legislation.gov.uk/"]) },
  { hand: "vote-lines", ...row("The plain-English line on each vote", COMMONS_VOTES) },
  { hand: "bill-lines", ...row("The plain-English line on each bill", BILLS) },
  { hand: "backbench-lines", ...row("The plain-English line on each of last session’s backbench bills", BILLS) },
  { hand: "vote-promises", ...row("Which votes tested a manifesto promise", COMMONS_VOTES) },
  { hand: "quiz-positions", ...row("Where each party stands, for the quiz", ["The parties' own announcements and GOV.UK", ""]) },
  { hand: "party-positions", ...row("What each party's manifesto promised", ["Party manifestos and the Commons Library", "https://commonslibrary.parliament.uk/"]) },
  { hand: "pledge-selection", ...row("The pledges picked out for tracking", ["Full Fact", "https://fullfact.org/government-tracker/"]) },
  { hand: "news-outlets", ...row("The label on each news outlet, on In the news", ["Press Gazette, Ofcom and others, linked on the page", "https://pressgazette.co.uk/publishers/nationals/general-election-2024-press-endorsements/"]) },
  { hand: "outlet-profiles", ...row("Each news outlet’s history, owner, editor and findings against it, on In the news", ["Wikipedia and others, linked in each box", "https://en.wikipedia.org/"]) },
  { hand: "news-proposals", ...row("The ten-year plan’s proposals, on In the news", ["GOV.UK", "https://www.gov.uk/government/publications/hope-for-britain"]) },
  { hand: "watching-commons", ...row("Commons customs on Watching Parliament", ["GOV.UK: Guide to Parliamentary Work and others", "https://www.gov.uk/government/publications/guide-to-parliamentary-work"]) },
  { hand: "agenda-power", ...row("Who decides what Parliament debates", ["UK Parliament guides", "https://www.parliament.uk/"]) },
  { hand: "appg-examples", ...row("Example all-party groups and their officers", ["The Register of All-Party Parliamentary Groups", "https://publications.parliament.uk/pa/cm/cmallparty/register/contents.htm"]) },
  { hand: "plain-accounts", ...row("The short plain-English account of each report, law made by ministers and vote on a change to a bill", ["The authors’ own reports, memoranda and explanatory notes", "https://committees.parliament.uk/"]) },
  { hand: "committee-plain", ...row("One line on what each timeline committee looks at", ["Parliament’s own description of each committee", "https://committees.parliament.uk/"]) },
  { hand: "donor-profiles", ...row("Short profiles of the biggest donors", ["The page linked beside each profile", ""]) },
  { hand: "think-tank-ratings", ...row("How open each think tank is about funding", ["Who Funds You?", "https://whofundsyou.org/the-ratings/"]) },
  { hand: "think-tank-profiles", ...row("Who runs each of the best known think tanks, and what it does", ["Each organisation’s own pages and the Charity Commission register", ""]) },
  { hand: "think-tank-briefs", ...row("What every other rated think tank does, and who runs it", ["Each organisation’s own pages, Wikipedia and the source linked in each entry", ""]) },
  { hand: "ministers-later-jobs", ...row("Who vets ministers’ later jobs, and the four cases", ["GOV.UK and the Civil Service Commission", "https://www.gov.uk/government/news/closure-of-the-independent-advisory-committee-on-business-appointments-acoba"]) },
  { hand: "lobbying-people", ...row("Pictures of people named in lobbying firms’ boxes", ["Parliament’s official portraits and Wikimedia Commons", "https://commons.wikimedia.org/"]) },
  { hand: "lobbying-cases", ...row("Who has to register as a lobbyist, and the cases told", ["The Lobbying Act 2014 and the Registrar’s case summaries", "https://www.legislation.gov.uk/ukpga/2014/4"]) },
  { hand: "association-rules", ...row("When a club or group has to name who gives it money", ["The law on legislation.gov.uk", "https://www.legislation.gov.uk/ukpga/2000/41/schedule/19A"]) },
  { hand: "foreign-influence-register", ...row("Foreign Influence Registration Scheme", ["GOV.UK public register", "https://foreign-influence-registration-scheme.service.gov.uk/public-register"]) },
  { hand: "organisation-notes", ...row("What the organisations named by ministers are", ["Wikipedia, each article matched by hand", "https://en.wikipedia.org"]) },
  { hand: "public-inquiries", ...row("Public inquiries", GOVUK) },
  { hand: "office-holder-stories", ...row("Past governments and chancellors", GOVUK) },
  { hand: "council-money", ...row("Where council money comes from and goes", ["MHCLG, on GOV.UK", "https://www.gov.uk/government/statistics/local-authority-revenue-expenditure-and-financing-england-2026-to-2027-budget"]) },
  { hand: "spending-plans", ...row("Government spending plans", ["HM Treasury and the OBR", "https://www.gov.uk/government/organisations/hm-treasury"]) },
  { hand: "salary-yardsticks", ...row("Everyday figures money is compared with", ONS) },
  { hand: "inequality-hand-figures", ...row("Pay and wealth gaps", ONS) },
  { hand: "pay-calculator-bands", ...row("Income tax and National Insurance rules", ["HM Revenue and Customs", "https://www.gov.uk/government/organisations/hm-revenue-customs"]) },
  { hand: "tax-wording", ...row("What each tax is", GOVUK) },
  { hand: "devolved-elections", ...row("Scottish, Welsh and Northern Ireland election results", ["Each parliament's results pages", ""]) },
  { hand: "campaign-limits", ...row("Campaign spending limits", ["Electoral Commission", "https://www.electoralcommission.org.uk/"]) },
  { hand: "justice-statistics", ...row("Courts, police and prison figures", ["GOV.UK statistics", "https://www.gov.uk/"]) },
  { hand: "prison-projection", ...row("Expected prison population", GOVUK) },
  { hand: "crime-outcomes", ...row("What happens to recorded crimes", ["Home Office", "https://www.gov.uk/government/organisations/home-office"]) },
  { hand: "who-is-involved-in-crime", ...row("Who is involved in crime", ["Home Office, Ministry of Justice and ONS", "https://www.gov.uk/government/statistics/ethnicity-and-the-criminal-justice-system-2024"]) },
  { hand: "deprivation", ...row("Deprivation by area", ["GOV.UK and the devolved governments", "https://www.gov.uk/government/statistics/english-indices-of-deprivation-2025"]) },
];

// Pages whose figures and wording carry one date (`export const CHECKED` in src/data/<file>.js), looked at again every 45 days.
export const ISSUE_PAGES = [
  ["ageing", "The Ageing page"], ["care", "The Social care page"], ["defence", "The Defence page"], ["education", "The Education page"], ["health", "The NHS page"], ["transport", "The Transport page"],
  ["trust", "The Trust in politics page"], ["brexit", "The Brexit page"], ["devolution", "The Union page"], ["energy", "The Energy page"],
].map(([file, title]) => ({ file, title, publisher: "The sources listed on that page", url: "" }));

export const ISSUE_PAGE_DAYS = 45;

// Hand-kept rows that are not datasets a reader sees.
export const NOT_LISTED = {
  "written-explanations": "the site's own wording, not a dataset",
  "search-page-headings": "the search index, built from the pages themselves",
  "donor-spellings": "part of the donor matching listed under checks",
};
