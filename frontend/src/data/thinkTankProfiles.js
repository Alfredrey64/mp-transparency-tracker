// What each of the seven think tanks on the page does and who runs it, in this site's words. Read on PROFILES_READ from the sources listed against each one
// (the organisation's own pages where its site can be read, the Charity Commission register and Wikipedia otherwise). People are listed only where one of
// those pages names them in that job. Hand-kept: scripts/hand-kept.mjs says when it is due.
export const PROFILES_READ = "29 December 2026";

const wiki = (page) => ({ label: "Wikipedia", url: `https://en.wikipedia.org/wiki/${page}` });
const commission = (n) => ({ label: "Charity Commission register", url: `https://register-of-charities.charitycommission.gov.uk/en/charity-search/-/charity-details/${n}` });

// Keyed by the name in the Who Funds You? table.
export const TANK_PROFILES = {
  "Institute of Economic Affairs": {
    founded: "1955", by: "Antony Fisher and Oliver Smedley",
    does: "Publishes research, books and briefings that argue for free markets and a smaller state. It also holds talks and runs a programme for students and teachers.",
    known: "Its ideas fed into the economics of Margaret Thatcher's governments. It has argued for a health system that uses market mechanisms in place of today's NHS.",
    people: [{ name: "Daniel Hannan", title: "Lord Hannan of Kingsclere", role: "Director General since June 2026", photo: "daniel-hannan", credit: "UK Parliament, CC BY 3.0" }, { name: "Patrick Minford", role: "Trustee", photo: "patrick-minford", credit: "Andiloew, public domain" }, { name: "Linda Edwards", role: "Trustee" }],
    sources: [{ label: "Its website", url: "https://iea.org.uk/" }, wiki("Institute_of_Economic_Affairs"), commission(235351)],
  },
  "Adam Smith Institute": {
    founded: "1977", by: "a group including Madsen Pirie and Eamonn Butler",
    does: "Writes reports and proposals for lower taxes, lighter regulation and more use of markets in public services. It describes its approach as free-market and classical liberal.",
    known: "Tax Freedom Day, the date it says the average person has earned enough to pay the year's taxes. Its work fed into the privatisations of the Thatcher years.",
    people: [{ name: "James Lawson", role: "Chairman" }, { name: "Madsen Pirie", role: "President and co-founder", photo: "madsen-pirie", credit: "Saland73, public domain" }, { name: "Eamonn Butler", role: "Director and co-founder", photo: "eamonn-butler", credit: "Wikimedia Commons, CC BY-SA 4.0" }, { name: "Maxwell Marlow", role: "Director of Public Affairs" }, { name: "Jasper Ostle", role: "Head of Research and Education" }],
    sources: [{ label: "Its people page", url: "https://www.adamsmith.org/our-people" }, wiki("Adam_Smith_Institute")],
  },
  "TaxPayers’ Alliance": {
    founded: "2004", by: "Matthew Elliott and Andrew Allum",
    does: "Campaigns for lower taxes and less government spending, so it is as much a pressure group as a research body. It says it has more than 75,000 supporters.",
    known: "Publicising what it calls government waste, including a series of books called The Bumper Book of Government Waste.",
    people: [{ name: "John O'Connell", role: "Chief executive" }, { name: "Matthew Elliott", title: "Lord Elliott of Mickle Fell", role: "Co-founder", photo: "lord-elliott", credit: "UK Parliament, CC BY 3.0" }, { name: "Andrew Allum", role: "Co-founder" }],
    sources: [{ label: "Its about page", url: "https://taxpayersalliance.com/about/" }, wiki("TaxPayers%27_Alliance")],
  },
  "Centre for Policy Studies": {
    founded: "1974", by: "Keith Joseph and Margaret Thatcher",
    does: "A centre-right think tank writing policy on tax, growth, business, welfare, housing and the environment. It holds events and works with many Conservative MPs.",
    known: "Developing, by its own account, most of the policy programme that became known as Thatcherism.",
    people: [{ name: "Liam Halligan", role: "Director since September 2026, previously a Telegraph economics commentator", photo: "liam-halligan", credit: "Horrotiq, CC0" }, { name: "Elliott Mears", role: "Managing Director" }, { name: "Ben Hopkinson", role: "Research Director" }, { name: "Daniel Herring", role: "Chief Economist" }, { name: "Michael Spencer", title: "Lord Spencer of Alresford", role: "Chairman", photo: "michael-spencer", credit: "UK Parliament, CC BY 3.0" }],
    sources: [{ label: "Its team page", url: "https://cps.org.uk/about/our-team/" }, wiki("Centre_for_Policy_Studies")],
  },
  "Institute for Public Policy Research": {
    founded: "1988", by: "Lord Hollick and Lord Eatwell",
    does: "A registered charity researching public services, the economy, climate and other policy. It has offices in London, Manchester, Newcastle and Edinburgh.",
    known: "Its early 1990s Commission on Social Justice, which set out a social policy agenda as New Labour was rising.",
    people: [{ name: "Harry Quilter-Pinner", role: "Executive Director" }, { name: "Victor Adebowale", title: "Lord Adebowale", role: "Chair of trustees", photo: "lord-adebowale", credit: "Geni, CC BY-SA 4.0" }],
    sources: [{ label: "Its website", url: "https://www.ippr.org/" }, wiki("Institute_for_Public_Policy_Research"), commission(800065)],
  },
  "Resolution Foundation": {
    founded: "2005",
    does: "An independent think tank focused on living standards, above all for households on low and middle incomes: pay, work, housing, tax and benefits.",
    known: "Its yearly reports on low pay and living standards. It also works out the voluntary UK and London Living Wage rates for the Living Wage Foundation.",
    people: [{ name: "Ruth Curtice", role: "Chief Executive, previously director of fiscal policy at the Treasury" }, { name: "David Willetts", title: "Lord Willetts", role: "President of its Intergenerational Centre and chair of its advisory council", photo: "david-willetts", credit: "UK Parliament, CC BY 3.0" }, { name: "Sophie Hale", role: "Research Director" }, { name: "Greg Thwaites", role: "Interim Chief Economist" }],
    sources: [{ label: "Its team page", url: "https://www.resolutionfoundation.org/about-us/team/" }, wiki("Resolution_Foundation"), commission(1114839)],
  },
  "Institute for Fiscal Studies": {
    founded: "1969", by: "four people from banking, investment and tax advice",
    does: "An economic research institute studying tax and public spending. It says its analysis is independent of government and of every political party.",
    known: "The Green Budget, its early-year look at the choices facing the Chancellor, first published in 1982.",
    people: [{ name: "Helen Miller", role: "Director since 2025" }, { name: "Gus O'Donnell", title: "Lord O'Donnell", role: "President of its council", photo: "gus-odonnell", credit: "UK Parliament, CC BY 3.0" }],
    sources: [{ label: "Its website", url: "https://ifs.org.uk/" }, wiki("Institute_for_Fiscal_Studies"), commission(258815)],
  },
};

// A think tank's own website icon (public/tanks), by its name in the table. Sites that refused an automated reader, or had no usable icon, have none and show initials.
// IPPR's is from Wikimedia Commons, CC BY 3.0.
export const TANK_LOGOS = {
  "Chatham House": "chatham-house", "Policy Exchange": "policy-exchange", "Migration Watch": "migration-watch",
  "Resolution Foundation": "resolution-foundation", "New Economics Foundation": "new-economics-foundation", "Tax Justice Network": "tax-justice-network", "Fabian Society": "fabian-society",
  "Compass": "compass", "Institute for Public Policy Research": "ippr", "Unlock Democracy": "unlock-democracy", "Runnymede Trust": "runnymede-trust", "Centre for Cross Border Studies": "cross-border-studies",
  "Institute of Welsh Affairs": "institute-of-welsh-affairs", "The Bevan Foundation": "bevan-foundation", "The Common Weal": "common-weal", "Migration Policy Scotland": "migration-policy-scotland",
  "Centre for Health and the Public Interest": "chpi", "Centre": "centre-think-tank", "Demos": "demos", "Centre for London": "centre-for-london", "Centre for Cities": "centre-for-cities",
  "Social Market Foundation": "social-market-foundation", "Green Alliance": "green-alliance", "Institute for Government": "institute-for-government", "Royal United Services Institute": "rusi",
  "Onward": "onward", "The Foreign Policy Centre": "foreign-policy-centre", "New Local": "new-local", "Jimmy Reid Foundation": "jimmy-reid-foundation", "Centre for Social Justice": "centre-for-social-justice",
  "The Entrepreneurs Network": "entrepreneurs-network", "Enlighten": "enlighten", "E3G": "e3g", "Centre for Policy Studies": "centre-for-policy-studies", "Business for Scotland": "business-for-scotland",
  "Prosperity Institute": "prosperity-institute", "Civitas": "civitas", "Adam Smith Institute": "adam-smith-institute", "TaxPayers’ Alliance": "taxpayers-alliance",
  "The Centre for Enterprise, Markets and Ethics": "ceme", "Global Warming Policy Foundation": "gwpf", "Our Scottish Future": "our-scottish-future",
};
