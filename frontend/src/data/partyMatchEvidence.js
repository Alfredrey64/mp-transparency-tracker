// Why each party scores as it does on each quiz statement: one short note in our own words on what its 2024 manifesto says, with the page of the
// manifesto PDF it comes from (counting the PDF's own pages), and, in SINCE, anything the party or its government has done since that moves the score.
// Checked on 26 December 2026. A note that says "silent" means the manifesto does not address the statement; the score is then kept to +/-1 at most
// unless SINCE records a later commitment. Plaid Cymru's server refuses the manifesto PDF, so its notes come from the summary on this site.
//
// To keep this right (scripts/hand-kept.mjs asks every fortnight): read what each party has announced since CHECKED_ON. Where one has clearly
// changed on a statement, change the score in partyMatchQuiz.js and add or replace its SINCE entry here, with a page you have read. Then move CHECKED_ON.

export const MANIFESTO_SOURCES = {
  labour: "https://labour.org.uk/wp-content/uploads/2024/06/Labour-Party-manifesto-2024.pdf",
  conservative: "https://public.conservatives.com/static/documents/GE2024/Conservative-Manifesto-GE2024.pdf",
  "liberal-democrat": "https://www.libdems.org.uk/fileadmin/groups/2_Federal_Party/Documents/PolicyPapers/Manifesto_2024/For_a_Fair_Deal_-_Liberal_Democrat_Manifesto_2024.pdf",
  "reform-uk": "https://assets.nationbuilder.com/reformuk/pages/253/attachments/original/1718625371/Reform_UK_Our_Contract_with_You.pdf",
  green: "https://greenparty.org.uk/app/uploads/2024/06/Green-Party-2024-General-Election-Manifesto-Long-version.pdf",
  snp: "https://s3-eu-west-2.amazonaws.com/www.snp.org/uploads/2024/06/2024-06-17-SNP-UK-Election-Manifesto-2024.pdf",
  "plaid-cymru": "https://www.partyof.wales/manifesto",
};

export const CHECKED_ON = "26 December 2026";

export const EVIDENCE = {
  tax: {
    labour: "Rules out raising the basic, higher or additional rate of income tax, but abolishes the non-dom regime (p. 21).",
    conservative: "Promises not to raise the rate of income tax and to keep cutting National Insurance (p. 16).",
    "liberal-democrat": "Would reform capital gains tax to close loopholes and tax big banks more, but makes cutting income tax its priority (p. 14).",
    "reform-uk": "Lifts the income tax start point to £20,000 and starts the higher rate at £70,000, a tax cut (p. 7).",
    green: "Wants a wealth tax of 1% on assets over £10 million and 2% over £1 billion (p. 13).",
    snp: "Backs a more progressive income tax in Scotland and wants windfall tax powers devolved (p. 11).",
    "plaid-cymru": "Supports a wealth tax and taxing capital gains at the same rates as income.",
  },
  nhs: {
    labour: "Will use spare capacity in the independent sector to cut waiting lists (p. 95).",
    conservative: "Wants to grow opportunities for NHS, charity and independent-sector providers to treat NHS patients (p. 43).",
    "liberal-democrat": "Silent on private-sector involvement beyond bringing dentists back into the NHS (p. 32).",
    "reform-uk": "Wants to use independent and not-for-profit capacity and give 20% tax relief on private healthcare (p. 9).",
    green: "Committed to a fully public health service and to ending privatisation (p. 4).",
    snp: "Wants further privatisation ruled out and a law to keep the NHS in public hands (p. 6 and p. 20).",
    "plaid-cymru": "Silent on private involvement in our summary; calls for fair NHS funding for Wales.",
  },
  immigration: {
    labour: "Says it will reduce net migration, by reforming the points system and linking it to skills (p. 41).",
    conservative: "Would introduce a legal cap on migration, with numbers falling every year (p. 6 and p. 39).",
    "liberal-democrat": "No cap or target; wants to fix the work visa system and expand the Youth Mobility Scheme (p. 21 and p. 87).",
    "reform-uk": "Would freeze non-essential immigration (p. 4).",
    green: "Proposes no cap or reduction; wants safe routes, an end to the hostile environment and an end to immigration detention (p. 20 and p. 21).",
    snp: "Wants powers over migration devolved to Scotland, with a rural visa pilot, and to challenge the \"demonisation\" of migrants (p. 7 and p. 23).",
    "plaid-cymru": "Opposes the Rwanda scheme and wants safe routes; proposes no cap.",
  },
  climate: {
    labour: "Aims for clean power by 2030, \"accelerating to net zero\" (p. 13 and p. 51).",
    conservative: "Wants a \"pragmatic\" approach with no new green levies or charges (p. 6 and p. 51).",
    "liberal-democrat": "Aims for net zero by 2045, five years ahead of the legal date (p. 24).",
    "reform-uk": "Would scrap net zero and renewable subsidies (p. 10).",
    green: "Would reach zero carbon \"more than a decade ahead of 2050\" (p. 8).",
    snp: "Wants the UK to invest at least £28 billion a year in the green economy (p. 21).",
    "plaid-cymru": "Promotes investment in renewable energy and a higher windfall tax on energy firms.",
  },
  housing: {
    labour: "Plans 1.5 million new homes over the parliament and restores mandatory housing targets (p. 36).",
    conservative: "Promises 1.6 million homes in England over the parliament, while keeping Green Belt protections (p. 54).",
    "liberal-democrat": "Would build 380,000 homes a year, including 150,000 social homes (p. 71).",
    "reform-uk": "No housing target; says cutting immigration would ease the housing crisis (p. 4).",
    green: "Wants 150,000 new social homes a year, but sets no overall target (p. 6).",
    snp: "Silent: housing targets are a matter for Holyrood in Scotland.",
    "plaid-cymru": "Proposes a legal right to adequate housing rather than a numerical target.",
  },
  europe: {
    labour: "\"No return to the single market, the customs union, or freedom of movement\" (p. 117).",
    conservative: "Defends Brexit and promises more trade deals outside the EU (p. 6).",
    "liberal-democrat": "Would seek to join the single market, as a step towards EU membership in the longer term (p. 112).",
    "reform-uk": "Calls Brexit \"the opportunity of a lifetime\" and wants to cut EU laws (p. 2 and p. 6).",
    green: "Would rejoin the EU as soon as possible (p. 24).",
    snp: "Would rejoin the EU and re-enter the single market (p. 6).",
    "plaid-cymru": "Long-term goal of an independent Wales within the EU.",
  },
  sentencing: {
    labour: "Promises a review of sentencing rather than longer sentences across the board (p. 71).",
    conservative: "Would toughen sentencing for the worst offenders, with life without parole for more of the worst murders (p. 47).",
    "liberal-democrat": "No longer sentences; stresses cutting reoffending through coordinated support (p. 59).",
    "reform-uk": "Mandatory life sentences for a second violent or serious offence (p. 12).",
    green: "Favours a public health approach to violence rather than longer sentences (p. 23).",
    snp: "Silent on sentence length.",
    "plaid-cymru": "Wants justice powers devolved to Wales; says nothing in our summary about sentence length.",
  },
  tuition: {
    labour: "Silent: the manifesto does not propose abolishing fees.",
    conservative: "Silent on fees; would close university courses with the worst outcomes (p. 30).",
    "liberal-democrat": "Silent on abolishing fees; would reinstate maintenance grants (p. 41).",
    "reform-uk": "Does not propose abolishing fees; would scrap interest on student loans and restrict places (p. 13).",
    green: "Would scrap undergraduate tuition fees and restore maintenance grants (p. 17 and p. 18).",
    snp: "Defends free tuition for Scottish students; says nothing about English fees (p. 7).",
    "plaid-cymru": "No position on fees in our summary.",
  },
  welfare: {
    labour: "Wants to replace the Work Capability Assessment and support disabled people into work; proposes no cuts (p. 43).",
    conservative: "Reforms to disability and health benefits that it says would save taxpayers £12 billion a year (p. 24).",
    "liberal-democrat": "Would remove the two-child limit and benefit cap and raise Universal Credit (p. 51).",
    "reform-uk": "Tougher conditions, including losing benefits after two job offers, and face-to-face assessments (p. 14); no stated cut in total spending.",
    green: "Would raise disability benefits by 5% and abolish the two-child limit (p. 12).",
    snp: "Would scrap the two-child limit and its \"rape clause\" (p. 7 and p. 26).",
    "plaid-cymru": "Would scrap the two-child limit and the benefit cap.",
  },
  pr: {
    labour: "Silent: the manifesto proposes votes at 16 but no change to the voting system.",
    conservative: "\"Committed to the First Past the Post system\" (p. 61).",
    "liberal-democrat": "Would introduce proportional representation for MPs and English councillors (p. 9).",
    "reform-uk": "Supports proportional representation for the Commons, after a referendum (p. 23).",
    green: "Would replace first past the post with a proportional system (p. 19).",
    snp: "Would replace first past the post with the Single Transferable Vote (p. 27).",
    "plaid-cymru": "Long-standing support for proportional representation; not in our manifesto summary.",
  },
  devolution: {
    labour: "Promises a \"reset\" between Westminster and the devolved governments, not new powers (p. 105).",
    conservative: "Says the devolved governments \"now have the right balance of powers\" (p. 74).",
    "liberal-democrat": "Would transfer greater powers from Westminster and create a federal UK (p. 100).",
    "reform-uk": "Silent on further devolution.",
    green: "Wants control of the Crown Estate's Welsh assets devolved to Wales (p. 9).",
    snp: "Wants full devolution of tax powers and powers over migration (p. 7 and p. 11).",
    "plaid-cymru": "Wants justice and policing powers transferred to Wales in full.",
  },
  defence: {
    labour: "Will set out the path to spending 2.5% of GDP on defence (p. 15).",
    conservative: "Will raise defence spending to 2.5% of GDP by 2030 (p. 6).",
    "liberal-democrat": "Will increase defence spending every year, with an ambition of at least 2.5% of GDP (p. 105).",
    "reform-uk": "Will raise defence spending to 2.5% of GDP by year three, then 3% within six years (p. 16).",
    green: "Would cancel Trident and dismantle nuclear weapons (p. 25); proposes no increase.",
    snp: "Would scrap Trident and spend the money on conventional defence and public services (p. 7).",
    "plaid-cymru": "No position on defence spending in our summary.",
  },
  ownership: {
    labour: "Will bring the railways into public ownership as contracts end (p. 33) and set up publicly owned Great British Energy (p. 47).",
    conservative: "Calls Labour's rail nationalisation plan \"ideological\" and opposes it (p. 60).",
    "liberal-democrat": "Would turn water companies into public benefit companies, not nationalise them (p. 61).",
    "reform-uk": "Would bring 50% of each utility into public ownership, with pension funds owning the rest (p. 19).",
    green: "Would bring privatised utilities back into public ownership (p. 10).",
    snp: "Wants powers for permanent public ownership of rail services in Scotland (p. 24).",
    "plaid-cymru": "Wants a Welsh energy systems operator; no call for wholesale public ownership in our summary.",
  },
  aid: {
    labour: "Committed to restoring 0.7% \"as soon as fiscal circumstances allow\" (p. 125).",
    conservative: "Will return to 0.7% \"when fiscal circumstances allow\" (p. 35).",
    "liberal-democrat": "Would return international development spending to 0.7% of national income (p. 24).",
    "reform-uk": "Would cut foreign aid by 50% (p. 6).",
    green: "Would restore 0.7% and then raise aid to 1% of national income by 2033 (p. 24).",
    snp: "Would immediately restore the aid budget to 0.7% (p. 29).",
    "plaid-cymru": "Would restore the 0.7% aid target.",
  },
  workers: {
    labour: "Promises basic rights from day one, including protection from unfair dismissal (p. 45).",
    conservative: "Silent on day-one rights.",
    "liberal-democrat": "Would set up a Worker Protection Authority and strengthen sick pay (p. 21 and p. 22).",
    "reform-uk": "Silent on day-one rights; wants less regulation of business, including scrapping IR35.",
    green: "Would legislate for full employment rights from day one (p. 11).",
    snp: "Would scrap zero-hours contracts and ban fire and rehire (p. 7).",
    "plaid-cymru": "No position on day-one rights in our summary.",
  },
  asylum: {
    labour: "Silent on this; would scrap the Rwanda scheme and set up a Border Security Command (p. 17 and p. 129).",
    conservative: "Would bring the Illegal Migration Act into force and run monthly flights to Rwanda (p. 38).",
    "liberal-democrat": "Would scrap the Illegal Migration Act and uphold the Refugee Convention (p. 87).",
    "reform-uk": "Illegal migrants would be detained and deported, and those arriving from a safe country barred from claiming asylum (p. 4 and p. 5).",
    green: "Acknowledges the right to claim asylum in any country (p. 20).",
    snp: "Would scrap the Rwanda scheme (p. 7); does not address this directly.",
    "plaid-cymru": "Opposes the Rwanda scheme and wants safe routes and a Nation of Sanctuary.",
  },
};

// What has changed since the manifestos, by statement and party. `was` is the score the manifesto alone would give.
export const SINCE = {
  tax: {
    labour: { was: 0, when: "November 2025", note: "Its Budget raised tax on property, dividend and savings income and added a council tax surcharge on homes worth over £2 million.", source: "https://www.gov.uk/government/publications/budget-2025-document/budget-2025-html", sourceName: "GOV.UK" },
  },
  climate: {
    conservative: { was: -1, when: "November 2026", note: "Its candidates must now back repealing the Climate Change Act and, with it, the 2050 net zero target.", source: "https://www.politics.co.uk/2026/11/badenoch-orders-tory-candidates-to-sign-covenant-on-leaving-echr-and-scrapping-net-zero/", sourceName: "Politics.co.uk" },
  },
  europe: {
    labour: { was: -2, when: "December 2026", note: "Its ten-year plan keeps the manifesto's limits for this Parliament, but lists joining the single market as one option for later. It says it will set out its preferred way before the next general election.", source: "https://www.gov.uk/government/news/prime-minister-launches-hope-for-britain-a-ten-year-plan-to-put-people-and-places-back-in-control", sourceName: "GOV.UK" },
  },
  pr: {
    labour: { was: -1, when: "December 2026", note: "Its ten-year plan says it will change how MPs are elected, with a cross-party commission recommending a new system to start after the next election. It stops short of saying the new system will be proportional.", source: "https://www.gov.uk/government/publications/hope-for-britain", sourceName: "the ten-year plan, GOV.UK" },
    "reform-uk": { was: 1, when: "September 2026", note: "Nigel Farage said he did not see changing the voting system as a priority, a cooler line than in its manifesto.", source: "https://theloop.ecpr.eu/why-has-reform-uk-gone-cold-on-proportional-representation/", sourceName: "The Loop (ECPR)" },
  },
  defence: {
    labour: { was: 1, when: "December 2026", note: "Its ten-year plan targets 3% of GDP on defence by 2030 and 3.5% by 2035, well above the 2.5% in its manifesto.", source: "https://www.gov.uk/government/publications/hope-for-britain", sourceName: "the ten-year plan, GOV.UK" },
    conservative: { was: 1, when: "August 2026", note: "It now says defence spending should reach 3% of GDP by 2030.", source: "https://www.lbc.co.uk/article/kemi-badenoch-commitment-defence-spending-goal-5Hjdg6f_2/", sourceName: "LBC" },
    "liberal-democrat": { was: 1, when: "March 2026", note: "It now calls for 3% of GDP by 2030.", source: "https://www.libdems.org.uk/press/release/spring-statement-govt-must-commit-to-reaching-3-of-gdp-for-defence-spending-by-2030", sourceName: "Liberal Democrats" },
  },
  aid: {
    labour: { was: 1, when: "December 2026", note: "In 2025 the government cut aid, from 0.5% of national income towards 0.3% by 2027. Its ten-year plan says it will restore 0.7% as soon as fiscal circumstances allow, without giving a date.", source: "https://www.gov.uk/government/publications/hope-for-britain", sourceName: "the ten-year plan, GOV.UK", also: { source: "https://www.gov.uk/government/news/prime-minister-sets-out-biggest-sustained-increase-in-defence-spending-since-the-cold-war-protecting-british-people-in-new-era-for-national-security", sourceName: "the 2025 cut, on GOV.UK" } },
    conservative: { was: 1, when: "October 2025", note: "It said it would cut aid to 0.1% of national income if it won the next election.", source: "https://www.civilsociety.co.uk/news/conservatives-plan-to-cut-aid-budget-further-morally-indefensible-warns-bond.html", sourceName: "Civil Society" },
  },
  workers: {
    labour: { was: 2, when: "2025", note: "Its Employment Rights Act sets the wait for unfair dismissal protection at six months from January 2027, not day one.", source: "https://www.gov.uk/government/publications/employment-rights-bill-factsheets/employment-rights-act-2025-overview", sourceName: "GOV.UK" },
  },
};
