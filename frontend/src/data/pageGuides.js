// The "What you're looking at" box at the top of each page: three plain lines
// saying what the page is, why it matters, and what it does not show. Keyed
// by the page's view name (see App.jsx). Loaded on demand, not with the app.
//
// Written to be read in under twenty seconds by someone who knows nothing
// about Parliament, and to be honest about limits.

export const PAGE_GUIDES = {
  list: {
    what: "Every current MP, with the gifts, donations, jobs and other interests they have declared in the official public register.",
    why: "MPs are paid by the public and make laws that affect everyone. Knowing what outside money and roles they have lets you judge for yourself whether it could influence them.",
    notShown: "Anything an MP hasn't declared, and why they do what they do. Declaring something is what the rules require, and does not mean anything is wrong.",
  },
  mp: {
    what: "One MP's declared interests, where the money came from, voting record, questions, committees, career and what they have said, gathered from official sources.",
    why: "It's the quickest way to see what your representative does and who they might owe favours to, without reading dozens of separate government sites.",
    notShown: "Their reasons, conversations, or anything outside the public record. How they vote is not the same as how hard they work for their area.",
  },
  peer: {
    what: "One member of the House of Lords: how they got their seat, their party or group, any government role, and what they have said and asked recently.",
    why: "The Lords can delay and change laws but nobody votes for its members, so who sits there and how they arrived is worth knowing.",
    notShown: "Declared interests and voting records in a form we can show. For interests, the page links to the official Register of Lords' Interests.",
  },
  numbers: {
    what: "Parliament in numbers: who sits in the Commons and Lords, how long they have served, how safe their seats are, what their careers look like, and their gender, schooling and background.",
    why: "It turns 650 names into a picture of who really runs the country, and how different from the public that group is.",
    notShown: "Anything not in Parliament's records. They hold no ethnicity, age or education for MPs, so the Who they are tab takes school and ethnic background from two outside studies, and says which.",
  },
  numbersLords: {
    what: "The House of Lords in numbers: its party balance, how peers got their seats, when they arrived and where they came from.",
    why: "The Lords is the least understood part of Parliament. These figures show who is in it, and that no one party is in control.",
    notShown: "Ethnicity, age and education (not published), and peers' votes and declared interests in a structured form.",
  },
  constituency: {
    what: "A map of all 650 seats, one equal hexagon each. Pick any seat for its result, MP, petitions, history and local numbers such as deprivation, house prices, pay and jobs.",
    why: "Your constituency is the way you are represented. This shows how close the last result was, who held it before, what people there care about and how the area is doing.",
    notShown: "Council or local-election results. House prices, pay and jobs are for the whole region, not the seat. The map is a rough outline and distances are not to scale.",
  },
  rebels: {
    what: "How often MPs vote against the majority of their own party, which parties split most and which votes caused the biggest rebellions.",
    why: "Parties usually vote as blocs. Seeing who breaks ranks shows where MPs think for themselves and which issues divide a party.",
    notShown: "Whether an MP was told to vote a certain way, because instructions (the whip) are secret. Free votes also show up here.",
  },
  offices: {
    what: "Search any government or shadow post, such as Home Secretary, and see everyone in Parliament today who has held it, with dates.",
    why: "Who has held a job tells you who had power over a subject, and when.",
    notShown: "Anyone who has since left Parliament, so older holders are missing. It shows today's MPs and peers, not everyone who ever held the job.",
  },
  trade: {
    what: "How much the UK sells to the rest of the world and buys from it, the gap between the two, and the wider current account balance.",
    why: "Trade shapes jobs, prices and the value of the pound, and trade deals are a standing political topic.",
    notShown: "Which countries we trade with or which goods. The ONS publishes those separately.",
  },
  environment: {
    what: "How much greenhouse gas the UK produces, how much energy it uses, and how much of that energy comes from non-fossil sources, since 1990.",
    why: "The UK has a legal target of net zero emissions by 2050, so these show how far it has come.",
    notShown: "Emissions from goods made abroad and bought here. Figures run about two years behind.",
  },
  business: {
    what: "How each part of the economy is doing compared with a year ago: factories, building, shops, hotels and pubs, finance, technology and health, plus how much shopping is online.",
    why: "The economy is not one thing. Which industries grow and which shrink decides where jobs and tax revenue come from.",
    notShown: "Individual companies, or profits. Monthly figures are early estimates and are revised.",
  },
  answers: {
    what: "Plain-English answers to common questions such as why housing is so expensive, with the latest figures, the arguments from different sides and what each party said it would do.",
    why: "News and politics often assume you know the background. These answers give it to you, and show where the numbers come from.",
    notShown: "An answer to every question: they are written by hand, so only the questions listed. Party positions come from the 2024 manifestos and may have changed.",
  },
  regions: {
    what: "An interactive map of the 12 regions and nations of the UK, coloured by house prices, pay, unemployment, jobs and inactivity, with a label on every place, which you can play through time.",
    why: "Averages for the UK hide big gaps between places, and those gaps are what 'levelling up' arguments are about.",
    notShown: "Anything smaller than a region. Your own town or council can differ a lot from its region's average.",
  },
  deprivation: {
    what: "How deprived each part of England, Wales, Scotland and Northern Ireland is on each nation's official index: a map of every constituency, every council, and England's regions.",
    why: "It shows where the biggest needs are, and what 'levelling up' and 'left behind' arguments mean in practice.",
    notShown: "How well off any one person is. Each nation's index is built differently, so the four cannot be compared with each other.",
  },
  immigration: {
    what: "How many people come to live in the UK and leave, small boat crossings, asylum claims and the backlog, hotels, returns, and the visas granted.",
    why: "Immigration is a top political issue and the figures are often muddled. Seeing legal migration, asylum and small boats apart helps you judge claims.",
    notShown: "Where migrants live, or how they affect pay and services. Figures lag by months and are revised.",
  },
  rates: {
    what: "The Bank of England's interest rate, what mortgage and savings rates people are offered, the pound's value and how many mortgages are being approved.",
    why: "Interest rates set the cost of borrowing for homes and businesses, and they are the Bank's main tool against inflation.",
    notShown: "Rates on any one deal you could get today. These are averages across lenders.",
  },
  indicators: {
    what: "Pick a topic, then up to four measures from it, or start from a ready-made question, and watch how they moved over time with who was in government shaded behind.",
    why: "Comparing measures over the same years shows how they moved together or apart. Shading by government shows when things changed.",
    notShown: "What caused any change. Most of these figures are shaped by world events, not just one government.",
  },
  economy: {
    what: "Official figures on how fast the UK economy is growing, how much it produces and how much each hour of work yields, from the Office for National Statistics.",
    why: "Growth, or the lack of it, shapes tax, spending, jobs and pay. These are the numbers politicians argue about.",
    notShown: "Forecasts, and what caused any change. The figures are revised as more data arrives.",
  },
  prices: {
    what: "How fast prices are rising overall and for food, energy, rents, transport and eating out, using the ONS's official inflation figures.",
    why: "It shows what the cost of living is doing to household budgets, which is central to many election debates.",
    notShown: "Your own spending. A typical basket can differ a lot from what you buy.",
  },
  jobs: {
    what: "Unemployment, employment, vacancies and pay, including pay after inflation, from the ONS labour market statistics.",
    why: "It shows whether people can find work and whether wages are keeping up with prices.",
    notShown: "Pay for particular jobs, regions or ages. These are whole-economy averages.",
  },
  publicFinances: {
    what: "Monthly government borrowing, the size of the national debt compared with the economy, and public sector employment.",
    why: "Borrowing and debt limit what any government can spend or promise.",
    notShown: "Where each pound goes. See Where taxes go for that.",
  },
  population: {
    what: "How many people live in the UK and in each of England, Scotland, Wales and Northern Ireland, going back over fifty years.",
    why: "Population drives demand for homes, schools, hospitals and transport.",
    notShown: "Age, ethnicity or local areas, and the reasons behind the changes.",
  },
  health: {
    what: "A few official measures of health: how many people work for the NHS, how many are kept out of work by long-term sickness, and weekly deaths.",
    why: "It gives a sense of the pressure on the health system and the nation's wellbeing.",
    notShown: "Waiting lists, hospital performance or local health, which come from NHS bodies, not the ONS.",
  },
  housing: {
    what: "Average house prices across the UK, its nations and regions since 1968, plus rents and the cost of heating a home.",
    why: "Housing is the biggest bill for most households and a major political issue.",
    notShown: "Mortgage rates or home building. House prices come from HM Land Registry with the ONS.",
  },
  crime: {
    what: "Two ways of counting crime in England and Wales, the Crime Survey and police records, plus official figures on who is arrested, who is a victim and who is in prison.",
    why: "The two often disagree, and knowing why helps you judge any crime headline.",
    notShown: "Scotland and Northern Ireland, which count crime separately, your own area, or the income of people who offend, which no one publishes.",
  },
  howitworks: {
    what: "A plain walk-through of the tiers of government, how a bill becomes law, and who does what along the way.",
    why: "You can't judge what your MP does without knowing what MPs actually have the power to do.",
    notShown: "Every exception and procedure. It's a guide to the main route, not the full rulebook.",
  },
  voting: {
    what: "Every recorded Commons vote and bill, with a plain note on what each vote meant and how each MP voted.",
    why: "How an MP votes is the clearest record of what they actually did with their power, whatever they said at election time.",
    notShown: "Votes settled without a counted division, how hard an MP argued behind the scenes, or what a vote was really about beyond its title.",
  },
  donors: {
    what: "Who gives money to MPs, grouped by company, industry and union, with the biggest givers listed.",
    why: "Money can buy goodwill. Seeing which industries and people fund politicians lets you spot patterns for yourself.",
    notShown: "Donations that aren't declared, or why anyone gave. A donation isn't evidence of wrongdoing, and most are routine and lawful.",
  },
  partyFinances: {
    what: "Donations to political parties over the latest 12 months on record, from the Electoral Commission, with who gave and how much. Public money paid to parties is shown separately.",
    why: "Parties write the policies and choose the people who run the country, and their funding shows who is backing them.",
    notShown: "Money below the reporting limits, donations to individual MPs (see Donors), and spending. It's donations only.",
  },
  parties: {
    what: "Who promised what at the 2024 election, issue by issue, taken from each party's published manifesto. Parties that made no clear promise are named too.",
    why: "A manifesto is the promise a party made to win your vote, so it's the fairest basis for comparing them.",
    notShown: "What a party does once in power, or policies not in the manifesto. Parties can and do change their minds.",
  },
  history: {
    what: "A curated look at landmark votes and how today's parties came to be.",
    why: "Today's arguments make more sense with the moments that shaped them.",
    notShown: "A full history. It is a selection of turning points, not an exhaustive archive.",
  },
  timeline: {
    what: "Every government since 1721 alongside the major laws passed under each.",
    why: "It shows how power has moved between parties over three centuries and what each government did with it.",
    notShown: "Everything that happened outside Parliament. Only governments and landmark bills are included.",
  },
  devolved: {
    what: "How Scotland, Wales and Northern Ireland run some of their own affairs through their own parliaments, who leads each and what is left to Westminster.",
    why: "Who decides your health, schools or police depends on where you live, so knowing who holds which power matters.",
    notShown: "Detailed policy in each nation, or the work of local councils.",
  },
  tracker: {
    what: "The government's major promises and whether each has been achieved, is on track, is off track or has not been kept.",
    why: "Promises win elections. Tracking them shows whether those in power do what they said.",
    notShown: "Whether a promise was a good idea, or the reasons it was kept or dropped. Some promises are hard to measure.",
  },
  budget: {
    what: "Where the government's money comes from and where it goes, from income tax and borrowing to health, welfare and defence.",
    why: "It's your money. These are the choices made on how to spend it.",
    notShown: "Which tax pays for which service (it mostly all goes into one pot), or whether money is spent well. These are forecasts.",
  },
  shadowCabinet: {
    what: "The opposition's team, set out beside the ministers they shadow, with what each pair argue over.",
    why: "The opposition's job is to test the government and to offer another choice, so it helps to know who is doing that.",
    notShown: "Junior shadow ministers and other parties' spokespeople, and what each side has actually said or promised.",
  },
  cabinet: {
    what: "The senior ministers who run each part of government, with what their job involves.",
    why: "These few people take the biggest decisions in the country, so it helps to know who they are.",
    notShown: "Junior ministers, civil servants who do much of the work, or what is said in Cabinet meetings (they are secret).",
  },
  lords: {
    what: "Every current member of the House of Lords, the second chamber that reviews and can delay laws.",
    why: "Peers help shape every law but nobody votes for them, so who they are and how they got there matters.",
    notShown: "Peers' declared interests in a structured form. Each peer's page links to the official register. Their votes are on the How peers vote page.",
  },
  formerMps: {
    what: "The MPs who have most recently left the Commons, and why: resignation, an election, or death.",
    why: "It shows how often seats change hands between elections and who has left.",
    notShown: "What they did next, or older departures. It covers recent leavers only.",
  },
  byElections: {
    what: "Elections held between general elections to fill an MP's seat when it falls vacant, and their results.",
    why: "By-elections are a rare chance to see how voters feel in between general elections.",
    notShown: "Local council elections, or national opinion. Turnout is often low and results reflect local circumstances.",
  },
  petitions: {
    what: "The most-signed public petitions to Parliament, and those the government has answered or MPs have debated.",
    why: "A petition is a direct way for the public to ask Parliament to act, and 100,000 signatures triggers a possible debate.",
    notShown: "Whether Parliament will act. A debate is not a decision, and many petitions get no change.",
  },
  partymatch: {
    what: "A short quiz that compares your views with where each party stands: its manifesto, updated where it has since changed course.",
    why: "It helps you find out which party's stated plans fit what you actually think, whatever you assumed.",
    notShown: "How a party will behave in power. It's a guide for thinking, not advice on how to vote.",
  },
  committees: {
    what: "The groups of MPs that check on what each part of government is doing, and who sits on them.",
    why: "Select committees are one of the main ways Parliament holds ministers to account between votes.",
    notShown: "What they find behind closed doors. Only members and published reports are shown.",
  },
  teacher: {
    what: "A separate way to use the site for a class: animated stories about why politics touches everyday life, a simple map of who decides what, how Parliament works, and the main ideas of each main party and who leads it.",
    why: "Children are affected by political decisions long before they can vote. Understanding how those decisions are made is the start of being able to take part.",
    notShown: "Any advice on who to vote for. The stories describe ideas without ranking them, and the party slides say what each party says about itself. Leaders and seat numbers change, so check them before a lesson.",
  },
  calculators: {
    what: "Two calculators. One shows what is left of a salary after income tax and National Insurance, and where the tax goes. The other works out stamp duty on a home in England or Northern Ireland, band by band.",
    why: "Pay and house prices are where most people feel the tax system. Seeing the sums, with the rates they come from, makes it clear what the headline numbers mean for you.",
    notShown: "Student loans, other income, unusual tax codes or special stamp duty cases. Scotland's and Wales's property taxes are linked, not worked out. Your payslip and GOV.UK have the final word.",
  },
  lordsVotes: {
    what: "How often each peer voted in the Lords over the last 12 months, how united each party was, and the votes where peers broke ranks or the government lost.",
    why: "Peers can change and delay every law but nobody votes for them. Their votes show whether the second chamber is a rubber stamp, a brake or a rival.",
    notShown: "Attendance beyond recorded votes, speeches, or peers' declared interests. Crossbenchers and bishops have no whip, so their independence is not counted as rebellion.",
  },
  councillors: {
    what: "A search of every councillor in the UK, and a page for each one: their ward, party, who runs their council and who else represents their ward.",
    why: "Councillors decide the services you use every day, but few people can name theirs. Finding out who they are is the first step to asking them for something.",
    notShown: "Parish and town councillors, contact details, declared interests or voting records, none of which are published as open data. Party changes are spotted by comparing yearly lists.",
  },
  thisWeek: {
    what: "What changed lately in Parliament, what is on today, and the next four weeks: sitting days, bills due, committee evidence and ministers' questions. A last tab lists dated changes to pay, benefits, tax, bills, work and renting.",
    why: "Seeing what happened, what is on and what is due in one place helps you follow a bill or committee you care about before it is in the headlines.",
    notShown: "Anything not yet published or announced, the reasons behind decisions, or speeches. The past follows the daily refresh, and the calendar lists planned business, which can change.",
  },
  myArea: {
    what: "Your postcode, turned into your MP, council and next elections, with a second view in numbers: crime, health, schools, sewage, jobs and pay, and how your region compares.",
    why: "Politics is easier to care about when it is about your street. Everything that decides local life, from the bin collection to the law, is a few taps away.",
    notShown: "Anything below ward level. Crime, health, school and water figures cover England only. Regional figures are for your whole region, not your town. Your postcode stays in your browser.",
  },
  funding: {
    what: "Who pays for this site, who does not, and the rules it keeps whatever the funding is, including a public log of any money received.",
    why: "A site about who funds politics should say who funds it. Knowing there is no party, donor or advertiser behind a page helps you judge how far to trust it.",
    notShown: "Nothing is hidden here. If the site ever takes money, it will appear in the funding log on this page.",
  },
  about: {
    what: "What this site is, who runs it, how it is paid for and where the figures come from, in a few short paragraphs.",
    why: "You should know who is behind a site that talks about politics before you trust it. This page says so plainly.",
    notShown: "Nothing is hidden here. For the full list of rules and any money received, see the funding page.",
  },
  corrections: {
    what: "The address to write to, how to report a mistake, what happens to a report, and a public log of corrections made.",
    why: "Anyone can get a fact wrong. A clear way to say so, and a record of what was changed, is how a site earns trust.",
    notShown: "Reports that were checked and found to be correct are not logged. Reports sent by email are private, and only the correction itself is published.",
  },
  howtovote: {
    what: "Who can vote in which elections, how to register, the ways to vote, what photo ID you need and what happens on polling day, in four plain steps.",
    why: "You can't vote unless you are registered, and the rules on ID and deadlines trip up people every election. Knowing them in advance makes your vote count.",
    notShown: "Your registration status, or the exact deadline for the next election. Those come from gov.uk, which this page links to. Rules can change, so check there.",
  },
  compareCouncils: {
    what: "Two councils side by side: who runs each, how seats are split, when each next votes, the council tax bill, how deprived the area is, and the region's typical pay and house prices.",
    why: "Where you live shapes the services and bills you get. Putting two places next to each other shows what is different and what is not, with the figures and not an opinion.",
    notShown: "Which council is better run, or what the bills pay for. County councils have no bill of their own, and only England has the deprivation ranking used here.",
  },
  myBallot: {
    what: "The contests your postcode votes in that are coming up, who is standing in each, how to mark the ballot paper, and the dates to register or apply for a postal or proxy vote.",
    why: "You can only choose well if you know who is on the ballot. Lists are published only a few weeks before polling day, and many people never see them.",
    notShown: "What the candidates believe or promise, or any ranking of them. People are listed by surname, as on the ballot paper. Lists can change until nominations close.",
  },
  inequality: {
    what: "How unevenly income and wealth are shared in the UK, who is in poverty, where in the country the differences fall, how the UK compares with other rich countries, and the main arguments about it.",
    why: "Who has what shapes pay, prices, housing and public services, and is at the centre of many arguments about tax and benefits.",
    notShown: "Whether any gap is fair, or how far people move up and down over their lives.",
  },
  defence: {
    what: "How much the UK spends on defence, since 1950 and against other countries, what has been promised, the size of the armed forces, and the arguments.",
    why: "Defence is one of the biggest calls on public money, and what is spent decides what the armed forces can do.",
    notShown: "What the money buys in detail, how capable the forces are, or the cost of particular equipment.",
  },
  education: {
    what: "How schools in England are doing, the gap between richer and poorer pupils, special needs support, university fees and loans, and the arguments about each.",
    why: "Schools and universities shape pay and opportunity, and take a large share of public spending and household debt.",
    notShown: "School funding per pupil, the early years, how England compares abroad, or what graduates go on to do. Scotland, Wales and Northern Ireland are not included.",
  },
  ageing: {
    what: "What the State Pension pays and costs, how it goes up, when you can claim it, how the population is ageing, and the arguments about the triple lock, the pension age and who pays.",
    why: "The State Pension is one of the biggest items the government pays for, and a smaller share of people of working age will be paying for it.",
    notShown: "Workplace and private pensions, benefits for older people other than the State Pension, or social care costs.",
  },
  union: {
    what: "What Scotland, Wales, Northern Ireland and the regions of England spend, raise and produce for each resident, who decides what in each nation, and the arguments about funding, the union and English devolution.",
    why: "How the UK shares money between its parts, and how much each part decides for itself, is at the centre of arguments about the union.",
    notShown: "Opinion polls on independence, local government finance, or the detail of each devolved government's powers and borrowing.",
  },
  transport: {
    what: "How much we drive and what new cars run on, the state of local roads, road deaths, how rail and buses are used, paid for and run, and where it differs across the country, with the arguments.",
    why: "Transport takes a large part of the household budget and the public purse, and it is the biggest source of the UK's greenhouse gases.",
    notShown: "Walking and cycling in detail, freight, aviation and shipping, the cost of new roads and rail lines, or the price of fuel and owning a car.",
  },
  care: {
    what: "What councils spend on adult social care, who pays and who gets help, the care workers and carers who provide it, and funded childcare for young children, with the arguments.",
    why: "Almost everyone will need care or childcare at some point, and how they are paid for is one of the biggest questions facing councils and the government.",
    notShown: "Children's social care and children in care, the quality of care homes and nurseries, what people pay for their own care, or Scotland, Wales and Northern Ireland, which run their own systems.",
  },
  trust: {
    what: "How much people in the UK trust government, parliament and other institutions against other countries, how many vote and what the votes turn into, where to follow the money, and the arguments.",
    why: "Trust is what lets people accept decisions they disagree with, and surveys show it has fallen.",
    notShown: "Why any one person distrusts politicians, trust in the media or the police, local elections, or how trust differs between groups.",
  },
  energy: {
    what: "How much the UK releases and whether it is on course for its targets, where its electricity comes from, what households pay for gas and electricity and what the price cap is made of, where it is dearest, and the arguments.",
    why: "Energy bills hit every household, and the targets for cutting emissions shape what the country spends and builds for decades.",
    notShown: "The cost of Great Britain's grid in detail, heating and transport technology, North Sea oil and gas, industrial energy prices, or the effect of climate change itself.",
  },
  nhs: {
    what: "How long people wait for hospital treatment, A&E, ambulances and cancer care in England, where waits are longest, who works in the NHS, what is spent, how the UK compares, and the arguments.",
    why: "The NHS is the largest single public service, and waits are one of the things people notice most about it.",
    notShown: "The quality and safety of care, social care, GP appointments, dentistry, or waits in Scotland, Wales and Northern Ireland, which count them differently.",
  },
  brexit: {
    what: "What experts say Brexit has done to the economy, trade, people and politics, where they disagree, and the case for and against, topic by topic.",
    why: "It is one of the biggest political decisions of recent times, and people still argue about what it has cost and gained.",
    notShown: "Whether leaving was right, which depends on values as well as figures, or the effect on each industry and region.",
  },
  taxRates: {
    what: "The main tax rates today, what the government collects and where it spends it, and how each rate has changed since 1945, with who was in government. Use the buttons to switch.",
    why: "Tax decides what is left in your pay and what things cost, and the biggest changes were made by particular governments at particular Budgets.",
    notShown: "Whether a change was wise, who pays each tax, spending by department, tax reliefs, taxes set only in Scotland or Wales, and years before an official table begins.",
  },
  generalElection: {
    what: "The 2024 result, every general election since 1945 with maps and a seat lookup, each government since, devolved elections, and a plain-English guide to how votes turn into seats.",
    why: "The party with the most seats forms the government, which is not always the party most people voted for. Results, promises and outcomes together show how the system works.",
    notShown: "Seat maps before 2010 only cover seats that kept their name. Results before 1945, local elections and manifestos before 1997 are left out. Seven 2024 seats have since had by-elections.",
  },
  standForElection: {
    what: "The route to putting your name on a ballot paper, for a council or for Parliament: who can, what to hand in, what you may spend and what the job is.",
    why: "Councils and Parliament are only as varied as the people who stand for them.",
    notShown: "How each party picks its candidates, council rules in Scotland, Wales and Northern Ireland, and mayoral or parish elections.",
  },
  electionDay: {
    what: "The next big day of voting: a countdown, the dates to act by, what is elected in each nation, how you mark the paper, and whether your council is voting.",
    why: "Many people miss a vote because they did not know it was on, or registered too late.",
    notShown: "Who is standing, by-elections, and mayoral elections. Dates can be moved by law, so check gov.uk or your council nearer the time.",
  },
  localElections: {
    what: "When each council in the UK next holds an election, how many seats are up, and what is at stake in yours, with a countdown to the next big election day.",
    why: "Council elections decide who runs local services such as bins, roads, planning and social care, yet many people don't know when theirs is.",
    notShown: "General or devolved elections, or who is standing. Dates can be moved, for example when councils merge, so check with your council for the final date.",
  },
  marginals: {
    what: "Which seats are closest, how far the vote would have to move to change each, and a tool to see what a shift between two parties would do.",
    why: "Elections are decided in a few close seats, and swing is how analysts say how much a result would have to change.",
    notShown: "A forecast. The swing tool is simple: every seat moves equally and only two parties count.",
  },
  compareSeats: {
    what: "Two constituencies side by side: who holds them, how close the result was, past elections, turnout and how deprived each area is.",
    why: "Putting two places next to each other shows how different, or alike, the seats behind the headlines are.",
    notShown: "Anything below seat level. Boundaries changed in 2024, so older results are for the old seat of that name.",
  },
  compare: {
    what: "Up to three MPs side by side: their careers, declared money, expenses and how they voted on the same issues.",
    why: "Seeing MPs next to each other makes differences clear that a single profile can hide.",
    notShown: "Anything not in the public record. Different MPs have different jobs, so a difference isn't automatically a fault.",
  },
  ministerialMeetings: {
    what: "Meetings ministers have declared with companies, charities, unions and other groups, and the trips abroad they have taken and what each cost, from each department's own lists.",
    why: "Access to a minister is a form of influence, and these lists show who gets it. A trip abroad is public money, and the cost shows how it was spent.",
    notShown: "Meetings that weren't declared, and informal contacts. Meetings are each department's latest quarter only; trips are its last four.",
  },
  writtenQuestions: {
    what: "Written questions MPs and peers have recently put to ministers, with the answers once they are given.",
    why: "What an MP asks about shows what they are pressing the government on, whether or not it makes the news.",
    notShown: "Questions asked out loud in debate, and the quality of an answer. Anyone can table a question about anything.",
  },
  standards: {
    what: "Reports by the Commons standards committee about named MPs who broke the rules, and what happened as a result.",
    why: "It's how Parliament polices itself, and shows what kinds of conduct are punished.",
    notShown: "Every complaint. Most are settled informally and never published. A report is a matter of record, not an accusation from this site.",
  },
  rankings: {
    what: "MPs ranked head to head on expenses, outside earnings, how often they vote against their party and how often they vote.",
    why: "A single number is hard to judge alone. Ranking MPs gives each one a context.",
    notShown: "Why an MP's figure is high or low. A big constituency, a bigger staff or a government job can all change a number.",
  },
  myMP: {
    what: "Your MP's records in one place: declared interests, votes, rebellion rate and recent activity, found from your postcode.",
    why: "It answers the question most people actually have: what is my representative doing?",
    notShown: "Anything beyond the public record. Your postcode is looked up once and stored only on this device.",
  },
  mediaLiteracy: {
    what: "How broadcast impartiality rules work in the UK, who owns the main news outlets and real cases the regulator has judged.",
    why: "Knowing how news is regulated helps you read it critically, and tell opinion from fact.",
    notShown: "Any rating of whether a broadcaster is biased. That's a judgement, not a public record, so this site doesn't make it.",
  },
  methodology: {
    what: "Every source this site uses, how often each is updated, how they are combined and where the automatic matching can go wrong.",
    why: "You shouldn't have to take our word for it. This is how to check where a figure came from.",
    notShown: "Anything not in the sources listed. It also says plainly which matches are less certain.",
  },
  glossary: {
    what: "Plain-English definitions of the jargon used across this site and in political news, with a word of the day and a quiz to test yourself.",
    why: "Politics is full of words that sound like they mean one thing and mean another. Knowing them makes the news understandable.",
    notShown: "Every term ever used. It covers the words you'll meet most often.",
  },
  darkMoney: {
    what: "How some political money can legally move without a named donor, and a documented example of how much it can be.",
    why: "Every other page here follows money to a named giver. This one covers where the trail legally goes cold.",
    notShown: "How common it is today. A rule that allows something doesn't mean it is widely used.",
  },
  revolvingDoor: {
    what: "How ministers and senior officials move into industry jobs after leaving government, the rules on it and real cases.",
    why: "What they know and who they know can be valuable to a company, which is why people worry about it.",
    notShown: "Every move or any wrongdoing. The cases are examples, and taking a job after office is usually allowed.",
  },
  thinkTanks: {
    what: "Who pays for the think tanks that are quoted in the news, as far as it is public.",
    why: "A think tank's conclusions can look like neutral expertise. Funding helps you see who might be behind them.",
    notShown: "Whether funders influence the findings. Many think tanks publish only some of their funders.",
  },
  lobbyingRegister: {
    what: "The official list of firms paid to lobby ministers for others, and who they act for.",
    why: "Lobbying shapes laws. This is the one public list of who is being paid to try.",
    notShown: "Most lobbying. Lobbyists employed directly by a company, and contact with ordinary MPs, aren't covered.",
  },
  govContracts: {
    what: "How public bodies award contracts, what must be published, and what the National Audit Office found about contracts awarded in a hurry in 2020.",
    why: "Contracts are where public money becomes private income. The notices let anyone check who got one.",
    notShown: "Whether any contract was fair. A notice shows who won and when, not why, and this site does not link contracts to donations.",
  },
  honours: {
    what: "Who sits in the House of Lords, how a person becomes a peer, and what the law says about buying a title.",
    why: "Seats in the Lords are given by patronage, and this shows the rules around it and where to look at the money.",
    notShown: "Which peers gave money to parties. A gift and a peerage in the same year do not prove a link.",
  },
  electionSpending: {
    what: "The legal limits on what parties and candidates may spend on a campaign, with calculators, and the £94.5m the Electoral Commission says was spent at the 2024 election.",
    why: "Limits only work if spending is declared and checked, so they are the other half of the donations story.",
    notShown: "Spending outside the legal definition of campaign spending, and any breach. Figures are as the Electoral Commission and Commons Library published them; the limits may change after a Commission review due by July 2027.",
  },
  foreignInfluence: {
    what: "The register of people acting in the UK for a foreign government: who must register, what the public can see, what can be held back, and how many entries it holds.",
    why: "It makes foreign state influence visible without banning it.",
    notShown: "Who has registered: no registrant is named. The entry count is a dated hand count, and some entries are never published.",
  },
  mayors: {
    what: "Which areas of England have a regional mayor, shown on a map, what regional authorities are for, what the 2026 Act says about them, and how London compares.",
    why: "Decisions on transport, housing, skills and policing are moving to this level.",
    notShown: "The mayors of single councils and civic mayors. The names follow a list checked daily, which can run behind a change.",
  },
  councilSpending: {
    what: "Where English councils plan to spend about \u00a3149 billion in 2026 to 2027, where that money comes from and goes, and what a section 114 notice is.",
    why: "Two services take much of a council's money, which explains the trade-offs councils describe.",
    notShown: "Your own council's budget. The national totals are estimates from 406 of 415 councils.",
  },
  policeCommissioners: {
    what: "What the government announced in November 2025 about ending police and crime commissioners, and what is not yet settled.",
    why: "It is about who answers to the public for policing, and whether you vote for them.",
    notShown: "Whether a law making the change has passed. The date and details may change.",
  },
  planning: {
    what: "Who decides planning applications in England, the latest figures for decisions, and what the 2025 Planning and Infrastructure Act covers.",
    why: "Planning is where housing targets, local objections and national policy meet.",
    notShown: "How many homes are built. A permission is not a home, and the figures cover district-level councils in England.",
  },
  civilService: {
    what: "How many civil servants there are, how they differ from ministers and special advisers, and the Civil Service Code.",
    why: "They run the departments and deliver policy, and their impartiality is a basic rule of the system.",
    notShown: "How well any department works. The figures describe the workforce, not its performance.",
  },
  constitution: {
    what: "What courts can and cannot do about an Act of Parliament, how judges are kept independent, and why the UK has no single written constitution.",
    why: "It explains why a court ruling against the government is not the same as overruling voters.",
    notShown: "How particular cases came out. It covers the rules, not rulings.",
  },
  monarchy: {
    what: "The King's constitutional role, how the Sovereign Grant is worked out, the 2026 to 2027 amount and a proposed cut.",
    why: "The Grant is public money set by a formula few people have seen.",
    notShown: "The King's private wealth and income, and the cost of security, which are not part of the Grant.",
  },
  howElectionsWork: {
    what: "How a general election seat is won, why votes and seats differ, the other voting systems in the UK, what happens at the count, which ballots are rejected, and how recounts, ties and deposits work.",
    why: "A general election is 650 local contests, and knowing the rules explains results that can otherwise look unfair or surprising.",
    notShown: "The rules for elections in the devolved nations in detail, and the Electoral Commission's own 2024 report, which could not be read.",
  },
  spotMisleadingStats: {
    what: "Four ways true numbers can mislead, shown with figures already on this site: share of what, mean against median, percent against points, and where a chart starts. Then a checklist of questions to ask.",
    why: "Most misleading figures are accurate but chosen or drawn to point one way, and a few habits make them easy to spot.",
    notShown: "Any claim by a named person or party, how to check a source, and the maths behind statistical tests.",
  },
  howPartyFundingWorks: {
    what: "What counts as a donation, who may give to a party, the checks a party must make, what happens to gifts that are not allowed, what must be reported and when, and the rules before a general election.",
    why: "The figures on who funds the parties only make sense once you know who is allowed to give and what has to be published.",
    notShown: "Northern Ireland's separate rules, donations to individual MPs and candidates, and how the register is used.",
  },
  howLawMade: {
    what: "Every stage a bill goes through in the Commons and the Lords, in Parliament's own words, then one real Act followed from its first reading to Royal Assent, with the dates of each stage.",
    why: "Seeing the whole route shows why laws take months, where changes can be made, and why both Houses must agree.",
    notShown: "What the Act followed here does in detail, how bills are timetabled, private members' bills, and laws made by ministers, which are on their own page.",
  },
  news: {
    what: "Today’s political headlines from a spread of outlets, grouped by story and set side by side, who owns each outlet, and the government’s proposals with how far each has got.",
    why: "Seeing how different outlets word the same story, and what is only proposed against what is law, makes the news easier to weigh.",
    notShown: "The articles themselves, broadcast news, social media, or any view on which outlet or proposal is right.",
  },
  watching: {
    what: "What the Commons is doing now, and what you see and hear when you watch it, from “Order!” to a vote, with each moment acted out in a drawing of the Chamber.",
    why: "Much of what happens in the Chamber is custom that nobody stops to explain, and it is easy to switch off before the part that matters.",
    notShown: "Live footage, or what happens in committees and, beyond one line, in the House of Lords.",
  },
  speakerWhipsClerks: {
    what: "What the Speaker does in the Chamber and in law, how a Speaker is chosen, what party whips do, and what the Clerk of the House does.",
    why: "Votes, rebellions and rulings make more sense when you know who is meant to stay neutral and who works the votes.",
    notShown: "What a one-, two- or three-line whip means, and what withdrawing the whip does.",
  },
  watchdogs: {
    what: "What the National Audit Office, the Office for Budget Responsibility and public inquiries do, and their powers in law.",
    why: "Ministers answer to Parliament, but these bodies check the sums and investigate failures.",
    notShown: "The findings of particular reports or inquiries, except where another page uses them.",
  },
  polling: {
    what: "What an opinion poll measures, why votes are not seats, and what the British Polling Council says about the 2024 polls.",
    why: "Polls shape the news, and knowing their limits makes headlines easier to judge.",
    notShown: "Today's poll numbers. They change weekly and this page does not report them.",
  },
  justice: {
    what: "The latest official figures on court caseloads, the prison population and police numbers in England and Wales.",
    why: "A crime only has a consequence if the police, the courts and the prisons all have the capacity to act.",
    notShown: "Crime itself, which is on the crime page, and Scotland and Northern Ireland, which run separate systems.",
  },
  water: {
    what: "Storm overflow spills in 2025, the companies' environmental ratings for 2024, and what the Water (Special Measures) Act 2025 requires.",
    why: "Households pay a water company and cannot switch, so the data shows what the money delivers.",
    notShown: "Bills and company finances. The 2025 fall in spills was partly because it was a dry year.",
  },
  welfare: {
    what: "What the government spends on benefits and pensions, what each main benefit pays in 2026-27, how many people get each, how the rates are set, and what the official watchdog says about fraud and error.",
    why: "Benefits and pensions are the biggest single item of public spending, and most people claim something at some point.",
    notShown: "Who is entitled to what, or how to claim. Scotland's own benefits are run by Social Security Scotland and are not in the DWP figures.",
  },
  farming: {
    what: "What UK farming produces and employs, how much of our food is grown here, how English farmers are paid, the change to inheritance tax on farms, and food price inflation.",
    why: "Farmers manage most of the country's land, and subsidy, tax and trade decisions shape what is grown and what shoppers pay.",
    notShown: "Farming in Scotland, Wales and Northern Ireland, which set their own policy, and the amounts paid under each English scheme beyond the 2026 Sustainable Farming Incentive.",
  },
  flooding: {
    what: "How many properties in England are at risk of flooding, what is being spent on flood defences, the 2025 air quality results, and a postcode check for live flood warnings and the official risk and air quality checkers.",
    why: "Whether your home floods or your street has clean air depends on where you live, and both depend on public money and rules.",
    notShown: "Live flood warnings outside England, and the air quality at your own address. The check links to the official services for both.",
  },
  committeeReports: {
    what: "How select committees check the government, then every report from the last 12 months in plain English: what it is about, whether the government has replied, and how long that took.",
    why: "A committee can only recommend. The government's reply is the public record of whether it accepts the recommendations.",
    notShown: "What each reply says, whether the government kept to what it promised, and replies that came as letters or were not linked to the report in Parliament's records.",
  },
  statutoryInstruments: {
    what: "How many statutory instruments (rules ministers make under an Act) were laid in the last 12 months, which kinds need Parliament's approval, and the newest ones.",
    why: "Much detailed law is made this way, and how Parliament checks it depends on the kind.",
    notShown: "Whether an instrument was debated or opposed, or what each does in detail. Rules made by the devolved governments are not included.",
  },
  howBudgetWorks: {
    what: "What the Budget is, how it differs from the Spending Review, who checks the numbers, and what Budget 2026 changed for household bills and pay.",
    why: "The Budget decides how much tax you pay, what help you get with bills and how much each department can spend.",
    notShown: "Every measure in Budget 2026, and what any change will cost you personally. The Treasury's documents list every decision.",
  },
  getThingsDone: {
    what: "Pick what you want to do: complain about a council, the NHS, a government department or the police, get information from a public body, or reply to an open consultation. Each shows its own steps, time limits and figures.",
    why: "Most complaints are settled if you go to the right place in the right order, almost every route has a time limit, and a consultation only counts if you see it before it closes.",
    notShown: "Scotland, Wales and Northern Ireland, which have their own ombudsmen, complaints about private companies, and whether a council is good overall.",
  },
  inquiries: {
    what: "Why eight well-known inquiries began (Southport, Post Office Horizon, Covid-19, Thirlwall, Infected Blood, Grenfell, child sexual abuse, Iraq), what each found and what followed, and how inquiries work.",
    why: "Inquiries are how the state investigates its own failures, so it matters what they achieve.",
    notShown: "Every inquiry. The eight are a selection, and the Institute for Government lists those ongoing. Each running inquiry publishes its cost to date on its own website.",
  },
  fundingFlow: {
    what: "Pick the NHS, schools, councils, police, roads, defence, the devolved nations or pensions and follow its money from the Treasury to the front line, with a picture and calculator for each.",
    why: "A budget figure tells you how much; this shows who decides how it is shared and how it reaches the front line.",
    notShown: "Other departments' routes (see Spending by department), individual hospitals, schools and councils, and any change since the documents listed at the bottom.",
  },
  departments: {
    what: "The Spending Review 2025 plans for each government department, day-to-day and investment, for 2025-26 and 2028-29, who is growing and who is squeezed, and what the totals leave out.",
    why: "A department's budget is the clearest sign of what the government is putting first.",
    notShown: "Benefits, the State Pension and debt interest, which sit outside departmental limits, and any change since June 2025.",
  },
  digital: {
    what: "How many homes can get gigabit and full fibre broadband, what Ofcom has done under the Online Safety Act, the government's plan to stop under-16s having social media accounts, and where AI law stands.",
    why: "Being online is part of getting a job, a doctor's appointment or a benefit, and the rules for children online are being rewritten now.",
    notShown: "Mobile coverage, what individual apps do, and how well services comply overall. The plan for under-16s is not yet law.",
  },
  foreignPolicy: {
    what: "The UK's overseas aid spending and the cut planned to 2027, and how Parliament gets to object to treaties.",
    why: "Aid and treaties are two parts of foreign policy with a public record.",
    notShown: "Diplomacy, intelligence and military operations, which are mostly not public.",
  },
  followTheMoney: {
    what: "Search any company, union or person to see every MP and party they have given declared money to, how each gift was declared and how the MPs they funded voted.",
    why: "It reverses the usual view: instead of looking at an MP's donors, you start from the donor.",
    notShown: "Money that wasn't declared, or what a gift was meant to achieve. Names can be spelled differently across registers, so matches aren't always complete.",
  },
  watchlist: {
    what: "What's new for the MPs you follow since you last looked: new declarations, votes against their party and news.",
    why: "It saves you checking each MP's page again.",
    notShown: "Anything before your last visit. Your list is stored only on this device, and there is no account.",
  },
  topics: {
    what: "Type a topic and see which MPs and peers have asked ministers about it in the last 30 days.",
    why: "It shows who is pressing government on an issue you care about.",
    notShown: "Questions asked out loud, or older than 30 days. Asking isn't the same as acting.",
  },
  councils: {
    what: "Every council in the UK: who runs it, who your councillors are, which councils changed hands and which councillors changed party, and when each next votes.",
    why: "Councils decide bin collections, planning, housing, roads and care, the services you meet most often, and you can vote for them.",
    notShown: "Parish and town councils, ward-by-ward results, or contact details. Defections come from comparing yearly lists, so a switch and a switch back is missed.",
  },
  backbench: {
    what: "How far private members' bills get, this session's ballot bills and which early day motions MPs sign most, from Parliament's own lists.",
    why: "Backbench bills and motions are how an issue the government has not chosen can still reach Parliament, and few succeed.",
    notShown: "Whether a bill was debated, how any MP voted on it, and the text of each motion beyond its title.",
  },
  mpMoney: {
    what: "What the 650 MPs spent on staff, offices, accommodation and travel each year, their basic salary, and the one-off payments and ongoing paid jobs MPs have declared in the last 12 months.",
    why: "MPs are paid and supported by public money, and many are allowed other paid work. The two official registers say how much, so anyone can check.",
    notShown: "What the Commons and the Lords cost to run, what an outside job involves or how many hours it takes, and payments below the registration threshold or not yet registered.",
  },
  payWork: {
    what: "The legal minimum hourly pay for each age group, how it has risen since 2019, and how many people work on zero-hours contracts, by age and by industry.",
    why: "The minimum wage is the floor under pay and Parliament sets it each year. Zero-hours contracts show where work comes with no promise of hours, and a new law is changing the rules.",
    notShown: "Whether people on zero-hours contracts want the flexibility, how common the contracts are within each industry, agency and gig work, or what the new rules will mean for any one worker.",
  },
  shareholdings: {
    what: "The shares and investments that MPs and peers have declared on the Commons and Lords registers, by company and by person, with the reason each had to be declared and whether it has ended.",
    why: "MPs and peers vote on laws that affect companies. The registers are how the public can see whether a member has a stake in one, and this puts both Houses in one searchable list.",
    notShown: "What any holding is worth, or what share of a company it is, because neither register publishes either. Holdings under each House's threshold are not declared, so they are not here, and the two Houses' thresholds differ.",
  },
  ministersInterests: {
    what: "Every minister on the government's List of Ministers' Interests, with what each has declared, including relevant interests of a spouse, partner or close family member.",
    why: "Ministers take decisions that can help or harm a business, and this is the official record of what they and their family have an interest in.",
    notShown: "Amounts, anything the adviser did not judge relevant, or interests of MPs and peers who are not ministers. Those are in the two Houses' registers.",
  },
  specialAdvisers: {
    what: "How many special advisers there are, what they cost, the four pay bands, and who works for which minister, from the Cabinet Office's annual report.",
    why: "They are paid from public money and work beside ministers, but are not elected, so the report is the public record of their number and cost.",
    notShown: "What any adviser does, who is in post since the report's date, or exact salaries below £81,000. The report gives salaries only as £5,000 bands from that level up.",
  },
  auditWatch: {
    what: "The National Audit Office's reports from the last year, by department and topic, and the Public Accounts Committee's reports with the government's replies.",
    why: "Public money is only as well spent as it is checked, and these reports are the evidence MPs use to question ministers about it.",
    notShown: "What each report found in detail, the sums involved, or any judgement of a department.",
  },
  nearYou: {
    what: "Schools within three miles of a postcode with their latest Ofsted result, and the three nearest NHS trusts with their latest four-hour A&E figures.",
    why: "A school and an emergency department are two of the services people use most, and their results are hard to find for your own street.",
    notShown: "Exam results, private schools, schools outside England, or waiting times other than A&E.",
  },
  appg: {
    what: "The cross-party groups MPs and peers join around a topic, and who belongs to which.",
    why: "These groups are an early, low-profile way outside organisations get access to Parliament. Often an industry or charity pays for their running.",
    notShown: "What they discuss or whether they change anything. Many are routine and harmless.",
  },
};

// Pages that share a guide with another view.
export const GUIDE_ALIASES = { seatmap: "constituency" };
