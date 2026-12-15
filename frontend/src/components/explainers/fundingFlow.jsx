/** @jsxImportSource react */
import { useState } from "react";
import ExplainerPage from "../story/ExplainerPage";
import FundingLead from "../story/FundingLead";
import { NhsShares, BarnettCalc } from "../story/FundingArt";
import { YearBars, SplitBar, RateRise, PerPupil, CouncilLimits } from "../story/FundingCharts";
import { IconCoin, IconHealth, IconMortarboard, IconCouncil, IconDevolved, IconPension, IconShield, IconTransport } from "../icons";
import { DEPARTMENT_ROWS, DEPARTMENT_TOTAL } from "../../data/departmentSpending";

// How government funding works: where the money for the NHS, schools, councils, the devolved governments and pensions goes after the Treasury has set the budget. Every figure comes from a
// document listed under Sources, or from the Spending Review plans the Spending by department page already uses.

const dept = (name) => DEPARTMENT_ROWS.find((d) => d.name === name);
const bn = (n) => `£${n.toFixed(1)}bn`;
const year1 = (d) => d.r[0] + d.c[0]; // 2025-26, day-to-day plus investment
const health = dept("Health and Social Care");
const education = dept("Education");
const housing = dept("Housing, Communities and Local Government");
const scot = dept("Scottish Government");
const wales = dept("Welsh Government");
const ni = dept("Northern Ireland Executive");
const DEL_NOW = DEPARTMENT_TOTAL.r[0] + DEPARTMENT_TOTAL.c[0];

const BLUE = "#005EB8";
const transport = dept("Transport");
const defence = dept("Defence");
const devolvedTotal = year1(scot) + year1(wales) + year1(ni);
const ROUTES = [
  {
    key: "nhs", label: "The NHS in England", colour: BLUE, icon: IconHealth, motif: "nhs",
    fig: bn(year1(health)), figNote: "Health and Social Care, 2025-26", scale: year1(health) / 333,
    promise: "Money is shared between local health boards by a formula that counts patients, their age and how much care they are likely to need.",
    stages: [
      { who: "The Treasury", title: "Sets the health budget", figure: bn(year1(health)), text: `The Spending Review gave the Department of Health and Social Care ${bn(year1(health))} for 2025-26, planned to reach ${bn(year1(health) + (health.later - health.now))} by 2028-29.` },
      { who: "NHS England", title: "Shares it between areas", text: "NHS England works out how much each integrated care board (ICB) gets. A formula based on how many patients are registered and how much care they are likely to need sets each board's target." },
      { who: "Integrated care boards", title: "Pay for care in their area", text: "Each board receives its money in three streams: core services, specialised services and primary medical care (GP services)." },
      { who: "What it pays for", title: "Six kinds of care", text: "The core formula is aimed at hospital care (called general and acute), community services, mental health, prescribing, maternity and GP care." },
    ],
    note: "The health figure is the whole Department of Health and Social Care budget.",
    source: { label: "NHS England: allocations", url: "https://www.england.nhs.uk/allocations/" },
  },
  {
    key: "schools", label: "Schools in England", colour: "#7B5BD6", icon: IconMortarboard, motif: "schools",
    fig: bn(year1(education)), figNote: "Education, 2025-26", scale: year1(education) / 333,
    promise: "A national formula adds up what each school would get, mostly from how many pupils it has, and councils then pass the money on.",
    stages: [
      { who: "The Treasury", title: "Sets the education budget", figure: bn(year1(education)), text: `The Spending Review gave the Department for Education ${bn(year1(education))} for 2025-26.` },
      { who: "Department for Education", title: "Works out a fair share per school", figure: "£50.9bn", text: "A national funding formula adds up what every mainstream school would get from pupil numbers and need: £50.9 billion in 2026-27." },
      { who: "Local councils", title: "Receive it in blocks", text: "Each council gets a grant split into blocks: one for schools, one for central services, and one for high needs, which is £12.2 billion nationally and pays for children with special educational needs." },
      { who: "Schools", title: "Get a budget from a local formula", text: "Councils set a local formula inside national rules, and council-run schools and academies both get their money through it." },
    ],
    source: { label: "Department for Education: the national funding formula, 2026 to 2027", url: "https://assets.publishing.service.gov.uk/media/69417d442d5e7e863253755a/The_national_funding_formula_for_schools_and_high_needs_-_2026_to_2027.pdf" },
  },
  {
    key: "councils", label: "Councils in England", colour: "#0E7C86", icon: IconCouncil, motif: "councils",
    fig: "£180.8bn", figNote: "Local government services, UK, 2025-26", scale: 180.8 / 333,
    promise: "A council's money is a mix of government grants, council tax and business rates, and the government sets how much it can count on for three years.",
    stages: [
      { who: "The Treasury", title: "Sets the department's budget", figure: bn(year1(housing)), text: `Local government and housing are two lines of one department. Its budget for 2025-26 was ${bn(year1(housing))}.` },
      { who: "The government", title: "Sets what each council can count on", text: "A three-year settlement for 2026-27 to 2028-29 sets each council's core spending power: council tax, business rates and grants added together. The government says it rises by 2.6% a year in real terms on average." },
      { who: "Councils", title: "Raise part of it themselves", text: "Without a local referendum, a council can raise bills by up to 3% a year, plus 2% more for adult social care. Business rates are reset in 2026-27, with a safety net at 100% of a council's baseline funding level." },
      { who: "Local services", title: "Where it is spent", figure: "£180.8bn", text: "Local government across the UK spent £180.8 billion on running services in 2025-26." },
    ],
    source: { label: "GOV.UK: Local government finance policy statement 2026-27 to 2028-29", url: "https://www.gov.uk/government/publications/local-government-finance-policy-statement-2026-27-to-2028-29/local-government-finance-policy-statement-2026-27-to-2028-29" },
  },
  {
    key: "police", label: "Police", colour: "#2347A8", icon: IconShield, motif: "police",
    fig: "£18.4bn", figNote: "Police forces, England and Wales, 2026-27", scale: 18.4 / 333,
    promise: "Police forces are paid partly by a government grant and partly from the police part of your council tax.",
    stages: [
      { who: "The Home Office", title: "Sets the police budget", figure: "£18.4bn", text: "Up to £18.4 billion for police forces in England and Wales in 2026-27, which is £796 million more than in 2025-26." },
      { who: "Central government", title: "Adds a grant", figure: "£432m", text: "Of that rise, £432 million is extra grant from central government." },
      { who: "Council tax", title: "Local bills pay the rest", figure: "£364m", text: "Up to £364 million is extra money from the police part of council tax. Police and crime commissioners in England can raise it by up to £15 a year for a Band D home, and the settlement assumes they all do." },
      { who: "Police forces", title: "Run policing", text: "The money goes to forces through the commissioners who oversee them. The government has announced the commissioner model will end, with a transition when their terms finish in May 2028." },
    ],
    source: { label: "Home Office evidence to the Police Remuneration Review Body, 2026 to 2027", url: "https://www.gov.uk/government/publications/home-office-evidence-to-the-police-remuneration-review-body-2026-to-2027/home-office-evidence-to-the-police-remuneration-review-body-2026-to-2027-accessible" },
  },
  {
    key: "roads", label: "Roads and transport", colour: "#B45309", icon: IconTransport, motif: "roads",
    fig: bn(year1(transport)), figNote: "Transport, 2025-26", scale: year1(transport) / 333,
    promise: "Motorways and major A roads in England are paid for from a five-year strategy, and one company is held to its targets.",
    stages: [
      { who: "The Treasury", title: "Sets the transport budget", figure: bn(year1(transport)), text: `The Spending Review gave the Department for Transport ${bn(year1(transport))} for 2025-26 for roads, rail and the rest.` },
      { who: "A five-year strategy", title: "Sets the road money", figure: "£27bn", text: "The Road Investment Strategy sets £27 billion for motorways and major A roads in England from April 2026 to March 2031." },
      { who: "National Highways", title: "Must meet the targets", text: "The strategy sets performance targets that National Highways must meet." },
      { who: "On the road", title: "What it aims at", text: "Supporting growth and housing, making the network more resilient, easing congestion pinch points and renewing the parts that are at the end of their life." },
    ],
    note: "Councils' local roads are not in the £27 billion, which covers the strategic road network only.",
    source: { label: "GOV.UK: Road Investment Strategy 3 (RIS3), 2026 to 2031", url: "https://www.gov.uk/government/publications/road-investment-strategy-3-ris3-2026-to-2031" },
  },
  {
    key: "defence", label: "Defence", colour: "#3B4A63", icon: IconShield, motif: "defence",
    fig: bn(year1(defence)), figNote: "Defence, 2025-26", scale: year1(defence) / 333,
    promise: "Defence has the fastest rising budget of the big departments, tied to a share of the economy that the government has promised to lift.",
    stages: [
      { who: "The Treasury", title: "Sets the defence budget", figure: bn(year1(defence)), text: `The Spending Review gave the Ministry of Defence ${bn(year1(defence))} for 2025-26.` },
      { who: "The Defence Investment Plan", title: "Raises it each year", figure: "£68.3bn", text: "The Ministry of Defence's budget is £68.3 billion in 2026-27, rising to £79.1 billion in 2029-30." },
      { who: "Share of the economy", title: "Measured against GDP", text: "On NATO's measure the UK spends 2.6% of GDP on defence in 2026-27 and 2.7% from 2027-28. The government has committed to 3% in the next Parliament." },
      { who: "What it buys", title: "Big named programmes", text: "The plan names £64 billion for the nuclear deterrent, £11 billion for munitions and weapons and £5 billion for drones and autonomous systems, among others." },
    ],
    source: { label: "GOV.UK: The Defence Investment Plan funding explainer", url: "https://www.gov.uk/government/publications/the-defence-investment-plan/the-defence-investment-plan-funding-explainer" },
  },
  {
    key: "devolved", label: "The devolved nations", colour: "#C2410C", icon: IconDevolved, motif: "devolved",
    fig: bn(devolvedTotal), figNote: "Scotland, Wales and Northern Ireland, 2025-26", scale: devolvedTotal / 333,
    promise: "Scotland, Wales and Northern Ireland get a block grant that moves when UK spending on matching services moves.",
    stages: [
      { who: "The Treasury", title: "Changes each block grant", text: "A block grant is not worked out from scratch each time. It changes when the UK government's spending on matching services changes. That rule is the Barnett formula." },
      { who: "Three numbers multiplied", title: "The change, how much is devolved, the population", text: "Take the change in UK government spending, multiply it by how far that service is run by the devolved governments, then by each nation's share of the population." },
      { who: "The devolved governments", title: "Decide how to spend it", figure: bn(year1(scot)), text: `Spending plans for 2025-26 were ${bn(year1(scot))} for the Scottish Government, ${bn(year1(wales))} for the Welsh Government and ${bn(year1(ni))} for the Northern Ireland Executive. They choose how to spend it in the areas they are responsible for.` },
      { who: "Not the whole picture", title: "The block grant is not all of it", text: "Their spending is not paid for by the block grant alone, because they can raise some money of their own." },
    ],
    source: { label: "HM Treasury: Statement of funding policy, June 2025", url: "https://assets.publishing.service.gov.uk/media/684859e3d0ca5d7801e4e6f6/Statement_of_Funding_Policy.pdf" },
  },
  {
    key: "pensions", label: "Pensions and benefits", colour: "#B0473E", icon: IconPension, motif: "pensions",
    fig: "£333bn", figNote: "Welfare and pensions, 2025-26", scale: 1,
    promise: "The biggest slice of public spending does not get a fixed budget: it is paid to whoever qualifies, so the bill follows the numbers.",
    stages: [
      { who: "The Treasury", title: "Forecasts it rather than capping it", figure: "£333bn", text: "Most benefits and the State Pension sit outside departmental limits because the bill depends on how many people qualify. Welfare and pensions come to about £333 billion in 2025-26." },
      { who: "Department for Work and Pensions", title: "Pays people directly", text: "The money goes to the person who qualifies, not through a local body. The State Pension alone is about £146 billion." },
      { who: "The Triple Lock", title: "Raises the pension each April", figure: "+4.8%", text: "In April 2026 the State Pension rose 4.8% under the Triple Lock guarantee, in line with average earnings." },
      { who: "People", title: "Who receives it", text: "The State Pension, Universal Credit and other support for working-age people, disability and incapacity benefits, and housing support." },
    ],
    source: { label: "GOV.UK: Over 12 million pensioners to receive £575 State Pension boost", url: "https://www.gov.uk/government/news/over-12-million-pensioners-to-receive-575-state-pension-boost" },
  },
];

const NEED = [
  { key: "ga", label: "Hospital care", share: 60.0, colour: BLUE, text: "General and acute care. It is the biggest part by far, and costs per head are much higher for older people, rising rapidly after 65." },
  { key: "mh", label: "Mental health", share: 14.0, colour: "#7B5BD6", text: "Mental health services." },
  { key: "co", label: "Community", share: 11.4, colour: "#0E7C86", text: "Community services." },
  { key: "pr", label: "Prescribing", share: 8.7, colour: "#C88A1E", text: "The cost of prescribed medicines." },
  { key: "ma", label: "Maternity", share: 4.1, colour: "#E0367A", text: "Maternity services." },
  { key: "gp", label: "GP care", share: 1.8, colour: "#3F7D5C", text: "The primary medical care formula that sits inside the core allocation." },
];

// NHS England's table of modelled general and acute cost per head, by age group (technical guide, Annex 1, Table A1).
const CURVE = [
  ["0", 460, 365], ["1-4", 262, 209], ["5-9", 179, 149], ["10-14", 172, 165], ["15-19", 187, 233], ["20-24", 195, 269], ["25-29", 201, 306], ["30-34", 209, 335], ["35-39", 231, 358],
  ["40-44", 272, 392], ["45-49", 340, 466], ["50-54", 430, 543], ["55-59", 563, 619], ["60-64", 738, 723], ["65-69", 958, 877], ["70-74", 1228, 1098], ["75-79", 1658, 1440], ["80-84", 2103, 1799], ["85+", 2682, 2239],
].map(([age, male, female]) => ({ age, male, female }));
const OLD_VS_YOUNG = Math.round(CURVE[CURVE.length - 1].male / CURVE[5].male);

// The numbers of the Treasury's own worked example in the Statement of funding policy (Annex A), which the calculator reproduces.
const NATIONS = [
  { key: "sc", label: "Scotland", colour: "#1E4FB8", share: 0.0952, factors: [1], factorText: "9.52% of England's population" },
  { key: "wa", label: "Wales", colour: "#C2410C", share: 0.0549, factors: [1.05], factorText: "5.49% of England's population, with the 5% needs-based factor" },
  { key: "ni", label: "Northern Ireland", colour: "#1F7A4D", share: 0.0333, factors: [0.975, 1.24], factorText: "3.33% of England's population, with the 2.5% VAT reduction and the 24% needs-based factor" },
];
const COMPARABLE = [
  { value: 1, label: "Fully (100%): a service like schools or hospitals" },
  { value: 0.75, label: "Mostly (75%): the worked example's first department" },
  { value: 0.5, label: "Half (50%)" },
  { value: 0, label: "Not at all (0%): spending that benefits the whole UK" },
];

const NHS_STEPS = [
  { title: "Count the patients", text: "Each board's population comes from the projected number of patients registered with its GP practices." },
  { title: "Weight them by need", text: "Each person counts for more or less according to their age and sex, and for need over and above that." },
  { title: "Allow for costs and unmet need", text: "Adjustments cover costs that cannot be avoided, such as higher prices in some areas (the market forces factor), emergency ambulance costs, remoteness and some Private Finance Initiative costs. A separate part, 10.2% of the core money, adjusts for unmet need and health inequalities." },
  { title: "Move towards the target, gradually", text: "A target does not mean an instant change. Every board gets a base growth, then boards furthest above their target get less growth than the base and boards furthest below get more." },
];
const link = (href, name, text) => <li key={href}><a href={`#/${href}`}>{name}</a><span>{text}</span></li>;
const LINKS = {
  nhs: [link("nhs", "The NHS", "Waiting lists, staff and spending.")],
  schools: [link("education", "Education", "Schools, pupils and results.")],
  councils: [link("councilSpending", "Council spending", "What councils spend and on what.")],
  police: [link("policeCommissioners", "Police commissioners", "Who oversees each force."), link("justice", "Courts and prisons", "Crime, courts and prisons.")],
  roads: [link("transport", "Transport", "Roads, rail and journeys.")],
  defence: [link("defence", "Defence", "Spending, forces and equipment.")],
  devolved: [link("devolved", "Devolution", "Who decides what in each nation.")],
  pensions: [link("welfare", "Welfare and benefits", "What is spent, and who gets it.")],
};

// The chapters that belong to the chosen service: each has its own picture. The same chapter is never shown for two services.
function chaptersFor(key) {
  switch (key) {
    case "nhs":
      return [{
        title: "Following the NHS pound",
        lede: "NHS England decides how much each integrated care board gets. It says the aim is equal opportunity of access for equal need, and a formula turns that into a target for every area.",
        colour: BLUE,
        blocks: [
          { node: <NhsShares key={key} need={NEED} needShare={89.8} curve={CURVE} label="How NHS England weighs health need, and what an older patient counts for" /> },
          { text: [`In the general and acute model, a man aged 85 or over counts for about ${OLD_VS_YOUNG} times as much as a man aged 20 to 24. That is why an area with many older residents is allocated more per person than a younger one.`] },
          { steps: NHS_STEPS },
          { note: "Allocations for 2026/27 to 2028/29 use the same formula as last year's, with two changes: an update to the adjustment for Private Finance Initiative costs, and Continuing Healthcare moved into the community services weighting." },
        ],
      }];
    case "schools":
      return [{
        title: "From a national formula to a school's budget",
        lede: "For 2026-27 the national funding formula adds up £50.9 billion for mainstream schools. Three quarters of it follows the pupils.",
        colour: "#7B5BD6",
        blocks: [
          { node: <PerPupil key={key} colour="#7B5BD6" coin={500} label="What each pupil brings in the national formula" items={[{ label: "Reception to Year 6", value: 4064, text: "£4,064" }, { label: "Years 7 to 9", value: 5686, text: "£5,686" }, { label: "Years 10 and 11", value: 6410, text: "£6,410" }]} note="Each coin is about £500. These are the basic amounts a pupil brings; deprived pupils and those with low prior attainment bring more." /> },
          { bars: { items: [
            { label: "Every pupil's basic amount", value: 37719, text: "£37.7bn, 74.3%", colour: "#7B5BD6" },
            { label: "Pupils who need more help", value: 9192, text: "£9.2bn, 18.1%", colour: "#E0367A" },
            { label: "Each school's lump sum and sparsity", value: 3249, text: "£3.2bn, 6.4%", colour: "#0E7C86" },
            { label: "School buildings and sites", value: 598, text: "£0.6bn, 1.2%", colour: "#C88A1E" },
          ], max: 37719, note: "Shares of the £50.8 billion core total in the 2026-27 national funding formula, before the £162 million funding floor. Every school also gets a lump sum of £152,700. Councils then run local formulas, so a school's actual budget can differ." } },
          { text: ["Deprivation takes 11.0% of the formula, low prior attainment 5.8% and English as an additional language 1.1%. The high needs money, £12.2 billion in 2026-27 with £12.0 billion going to councils, is worked out separately, and the national formula for it is not being used for 2026-27: each council's amount is based on what it had in 2025-26."] },
        ],
      }];
    case "councils":
      return [{
        title: "What a council can ask residents for",
        lede: "Council tax is the part a council decides locally, within limits. Above the limits, residents must vote in a referendum.",
        colour: "#0E7C86",
        blocks: [
          { node: <CouncilLimits key={key} core={3} social={2} label="How much a council tax bill can rise without a referendum" /> },
          { cards: [
            { title: "Council tax", text: "Set by the council, up to 3% a year without a referendum, plus up to 2% for adult social care in councils that provide it. Shire districts can instead raise it by £5 if that is more than 3%." },
            { title: "Business rates", text: "Reset in 2026-27. A safety net protects each council at 100% of its baseline funding level in 2026-27." },
            { title: "Government grants", text: "The settlement uses Revenue Support Grant to smooth the move to the new allocations in steps of one third over the three years." },
          ], rich: true },
          { note: "The limits are the principles for 2026-27 to 2028-29. Fire and rescue authorities can add £5, and mayoral combined authorities and town and parish councils have no limit." },
        ],
      }];
    case "police":
      return [{
        title: "Where this year's extra money comes from",
        lede: "Police funding rises by up to £796 million in 2026-27. Slightly more than half is government grant and the rest depends on council tax.",
        colour: "#2347A8",
        blocks: [
          { node: <SplitBar key={key} label="Where the rise in police funding comes from" parts={[{ label: "Extra central government grant", value: 432, text: "£432m", colour: "#2347A8" }, { label: "Extra council tax, if every commissioner raises it by the full £15", value: 364, text: "£364m", colour: "#D6362F" }]} note="The two add to the £796 million rise in the budget for police forces in England and Wales. £50 million of the grant is above what was announced in the December provisional settlement." /> },
          { facts: [
            { label: "Police forces, 2026-27", value: "£18.4bn", note: "Up to this much, 4.5% more in cash, 2.3% more after inflation." },
            { label: "With counter-terrorism policing", value: "£19.6bn", note: "Up £848 million on 2025-26." },
            { label: "The most the police part of council tax can rise", value: "£15", note: "A year, for a Band D home in England, about 29p a week." },
          ] },
          { note: "The government announced on 13 November 2025 that the police and crime commissioner model will be abolished, with the change coming when commissioners' terms end in May 2028." },
        ],
      }];
    case "roads":
      return [{
        title: "Five years of road money",
        lede: "Unlike most budgets, the strategic road network is funded from a strategy that runs for five years, so National Highways knows what it can plan.",
        colour: "#B45309",
        blocks: [
          { node: <YearBars key={key} colour="#B45309" label="£27 billion over five years, about £5.4 billion a year on average" items={["2026-27", "2027-28", "2028-29", "2029-30", "2030-31"].map((y) => ({ label: y, value: 5.4, text: "£5.4bn" }))} note="£27 billion divided equally over the five years, which is our arithmetic. The strategy's own year-by-year profile is not shown." /> },
          { text: ["The strategy covers the motorways and major A roads that National Highways runs. It sets what the money must deliver as well as how much there is: growth and housing, resilience, congestion pinch points and renewing the parts of the network that are at the end of their life."] },
          { note: "A variation to the strategy was added on 26 November 2026. The figures here are those on the strategy's GOV.UK page." },
        ],
      }];
    case "defence":
      return [{
        title: "A budget on the rise",
        lede: "The Ministry of Defence's budget rises every year to 2029-30, and the plan names the big programmes it pays for.",
        colour: "#3B4A63",
        blocks: [
          { node: <YearBars key={key} colour="#3B4A63" floor={55} label="The Ministry of Defence budget, 2026-27 to 2029-30" items={[{ label: "2026-27", value: 68.3, text: "£68.3bn", sub: "2.6% of GDP" }, { label: "2027-28", value: 73.8, text: "£73.8bn", sub: "2.7% of GDP" }, { label: "2028-29", value: 76.5, text: "£76.5bn", sub: "2.7% of GDP" }, { label: "2029-30", value: 79.1, text: "£79.1bn", sub: "2.7% of GDP" }]} note="The bars start at £55 billion so the rise can be seen. GDP shares are on NATO's measure of defence spending. Together the four years come to £297.7 billion." /> },
          { bars: { items: [
            { label: "Nuclear deterrent", value: 64, text: "£64bn", colour: "#3B4A63" },
            { label: "Munitions and weapons", value: 11, text: "£11bn", colour: "#7B5BD6" },
            { label: "Global Combat Air Programme", value: 8.6, text: "£8.6bn", colour: "#2C5F9E" },
            { label: "Drones and autonomous systems", value: 5, text: "£5bn", colour: "#0E7C86" },
            { label: "Space", value: 3.2, text: "£3.2bn", colour: "#C88A1E" },
          ], max: 64, note: "Programmes named in the Defence Investment Plan. They are a selection, not a full split of the budget." } },
          { text: ["The plan adds £15 billion between 2026-27 and 2029-30 on top of the Spending Review. £10.3 billion of it is funded by reprioritising other spending, and £4.7 billion was to be confirmed at Budget 2026."] },
        ],
      }];
    case "devolved":
      return [{
        title: "The Barnett formula",
        lede: "The block grants change when UK government spending on comparable services changes. Try it with a change of your own.",
        colour: "#C2410C",
        blocks: [
          { node: <BarnettCalc key={key} nations={NATIONS} options={COMPARABLE} start={100} label="The Barnett formula as a calculator" /> },
          { bars: { items: [
            { label: "Scottish Government", value: year1(scot), text: bn(year1(scot)), colour: "#1E4FB8" },
            { label: "Welsh Government", value: year1(wales), text: bn(year1(wales)), colour: "#C2410C" },
            { label: "Northern Ireland Executive", value: year1(ni), text: bn(year1(ni)), colour: "#1F7A4D" },
          ], max: year1(scot), note: "Planned spending for 2025-26 in the Spending Review, day-to-day plus investment." } },
          { note: "The calculator uses the population proportions and adjustment factors in the Treasury's own worked example, not this year's settlement. The Treasury sets the real ones at each Spending Review from the latest population estimates, and applies the formula to each department's programmes separately." },
          { text: ["For the Spending Review 2025 period, the Treasury says the devolved governments receive on average an extra £4.8 billion a year for day-to-day spending between 2026-27 and 2028-29 through the formula, and the UK government is providing £2.2 billion of targeted funding on top over 2026-27 to 2029-30."] },
        ],
      }];
    default:
      return [{
        title: "Money that follows the people who qualify",
        lede: "Most benefits and the State Pension are paid by rule to anyone who qualifies. The Treasury forecasts the bill instead of setting a limit.",
        colour: "#B0473E",
        blocks: [
          { node: <SplitBar key={key} label="How much of the £333 billion is the State Pension" parts={[{ label: "The State Pension", value: 146, text: "£146bn", colour: "#B0473E" }, { label: "Universal Credit, disability benefits, housing support and the rest", value: 187, text: "£187bn", colour: "#7B5BD6" }]} note="The State Pension is about £146 billion of about £333 billion. The rest is our subtraction." /> },
          { node: <RateRise key={`${key}-r`} colour="#B0473E" label="The State Pension rise in April 2026" rows={[{ label: "The full new State Pension, a week", from: 230.25, to: 241.3, fromText: "£230.25", toText: "£241.30" }, { label: "The full basic State Pension, a week", from: 176.45, to: 184.9, fromText: "£176.45", toText: "£184.90" }]} note="Up 4.8% from 6 April 2026 under the Triple Lock guarantee, in line with average earnings growth. Pension Credit also rose 4.8%, and most working-age benefits 3.8%." /> },
          { compare: [
            { title: "Money with a limit", colour: "#2C5F9E", items: [`Each department gets a limit for several years: ${bn(DEL_NOW)} in all for 2025-26.`, "The NHS, schools, defence and councils' main grants sit here.", "A department that needs more can claim it from a reserve the Treasury holds."] },
            { title: "Money that follows demand", colour: "#B0473E", items: ["Most benefits and the State Pension are not capped by a departmental limit.", "The Treasury forecasts the cost instead.", "Debt interest is counted separately too."] },
          ] },
        ],
      }];
  }
}

const SOURCES = [
  { label: "NHS England: Technical guide to allocation formulae and convergence, 2026/27 to 2028/29", url: "https://www.england.nhs.uk/wp-content/uploads/2025/12/allocations-2627-technical-guide-to-formulae-v2.pdf", note: "The weights, adjustments and age-cost curve in the NHS section." },
  { label: "NHS England: Allocations", url: "https://www.england.nhs.uk/allocations/", note: "That NHS England decides allocations to integrated care boards, and the three streams of money." },
  { label: "Department for Education: The national funding formula for schools and high needs, 2026 to 2027", url: "https://assets.publishing.service.gov.uk/media/69417d442d5e7e863253755a/The_national_funding_formula_for_schools_and_high_needs_-_2026_to_2027.pdf", note: "Table 3 and the high needs figures." },
  { label: "GOV.UK: Local government finance policy statement 2026-27 to 2028-29", url: "https://www.gov.uk/government/publications/local-government-finance-policy-statement-2026-27-to-2028-29/local-government-finance-policy-statement-2026-27-to-2028-29", note: "Core spending power, referendum principles, the business rates safety net, and the growth figure." },
  { label: "GOV.UK: Public spending statistics, July 2026", url: "https://www.gov.uk/government/statistics/public-spending-statistics-release-july-2026/public-spending-statistics-july-2026", note: "Local government spending on services in 2025-26." },
  { label: "Home Office evidence to the Police Remuneration Review Body, 2026 to 2027", url: "https://www.gov.uk/government/publications/home-office-evidence-to-the-police-remuneration-review-body-2026-to-2027/home-office-evidence-to-the-police-remuneration-review-body-2026-to-2027-accessible", note: "Police funding for 2026-27, the grant and council tax split, and the end of the commissioner model." },
  { label: "GOV.UK: Road Investment Strategy 3 (RIS3), 2026 to 2031", url: "https://www.gov.uk/government/publications/road-investment-strategy-3-ris3-2026-to-2031", note: "The £27 billion and what it is for." },
  { label: "GOV.UK: The Defence Investment Plan funding explainer", url: "https://www.gov.uk/government/publications/the-defence-investment-plan/the-defence-investment-plan-funding-explainer", note: "The defence budget for each year, GDP shares and named programmes." },
  { label: "GOV.UK: Over 12 million pensioners to receive £575 State Pension boost", url: "https://www.gov.uk/government/news/over-12-million-pensioners-to-receive-575-state-pension-boost", note: "The April 2026 State Pension rates and rise." },
  { label: "HM Treasury: Statement of funding policy, June 2025", url: "https://assets.publishing.service.gov.uk/media/684859e3d0ca5d7801e4e6f6/Statement_of_Funding_Policy.pdf", note: "How the Barnett formula works, and the worked example in the calculator." },
  { label: "HM Treasury: Block Grant Transparency, October 2025", url: "https://assets.publishing.service.gov.uk/media/68e633dc750fcf90fa6ffef9/Block_Grant_Transparency_Explanatory_Note_October_2025.pdf", note: "The extra funding the devolved governments receive through the formula." },
  { label: "HM Treasury: Spending Review 2025", url: "https://www.gov.uk/government/publications/spending-review-2025-document/spending-review-2025-html", note: "The department budgets for 2025-26 and 2028-29." },
  { label: "Office for Budget Responsibility: a brief guide to the public finances", url: "https://obr.uk/forecasts-in-depth/brief-guides-and-explainers/public-finances/", note: "The welfare and State Pension totals." },
];

export default function FundingFlow() {
  const [key, setKey] = useState(ROUTES[0].key);
  const route = ROUTES.find((r) => r.key === key);
  const page = {
    look: "vivid",
    icon: IconCoin,
    kicker: "Where the money goes",
    title: "How government funding works",
    subtitle: "Pick a service to follow its money from the Treasury to the front line. The page, the picture and the explanation change with your choice.",
    lead: <FundingLead routes={ROUTES} active={key} onPick={setKey} label="Pick a service to follow the money from the Treasury to the front line" />,
    chapters: [
      ...chaptersFor(key),
      {
        title: "Keep following the money",
        lede: "This page shows the routes. These pages show the amounts.",
        colour: route.colour,
        blocks: [{ node: (
          <ul className="st-sources">
            {LINKS[key]}
            <li><a href="#/departments">Spending by department</a><span>What each department is planned to spend. It covers every department, not only these services.</span></li>
            <li><a href="#/howBudgetWorks">How the Budget works</a><span>How budgets are set and changed.</span></li>
          </ul>
        ) }],
      },
    ],
    sources: SOURCES,
    checked: "15 December 2026",
  };
  return <ExplainerPage {...page} />;
}
