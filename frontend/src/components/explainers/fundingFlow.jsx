/** @jsxImportSource react */
import { useState } from "react";
import ExplainerPage from "../story/ExplainerPage";
import FundingLead from "../story/FundingLead";
import { NhsShares, BarnettCalc } from "../story/FundingArt";
import { YearBars, SplitBar, RateRise, PerPupil, CouncilLimits, FixedRise } from "../story/FundingCharts";
import { Cascade, TownNeed, SchoolBudget, BarnettChain, DecisionLadder } from "../story/FundingDetail";
import { DECISIONS } from "./fundingDecisions";
import { IconCoin, IconHealth, IconMortarboard, IconCouncil, IconDevolved } from "../icons";
import { IconBeacon, IconJet, IconRoad, IconCoinStack } from "../story/fundingIcons";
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
      { who: "NHS England", title: "Shares it between areas", figure: "By need", text: "NHS England works out how much each integrated care board (ICB) gets. A formula based on how many patients are registered and how much care they are likely to need sets each board's target." },
      { who: "Integrated care boards", title: "Pay for care in their area", figure: "3 streams", text: "Each board receives its money in three streams: core services, specialised services and primary medical care (GP services)." },
      { who: "What it pays for", title: "Six kinds of care", figure: "6 kinds", text: "The core formula is aimed at hospital care (called general and acute), community services, mental health, prescribing, maternity and GP care." },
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
      { who: "Local councils", title: "Receive it in blocks", figure: "3 blocks", text: "Each council gets a grant split into blocks: one for schools, one for central services, and one for high needs, which is £12.2 billion nationally and pays for children with special educational needs." },
      { who: "Schools", title: "Get a budget from a local formula", figure: "Per pupil", text: "Councils set a local formula inside national rules, and council-run schools and academies both get their money through it." },
    ],
    source: { label: "Department for Education: the national funding formula, 2026 to 2027", url: "https://assets.publishing.service.gov.uk/media/69417d442d5e7e863253755a/The_national_funding_formula_for_schools_and_high_needs_-_2026_to_2027.pdf" },
  },
  {
    key: "councils", label: "Councils in England", colour: "#0E7C86", icon: IconCouncil, motif: "councils",
    fig: "£180.8bn", figNote: "Local government services, UK, 2025-26", scale: 180.8 / 333,
    promise: "A council's money is a mix of government grants, council tax and business rates, and the government sets how much it can count on for three years.",
    stages: [
      { who: "The Treasury", title: "Sets the department's budget", figure: bn(year1(housing)), text: `Local government and housing are two lines of one department. Its budget for 2025-26 was ${bn(year1(housing))}.` },
      { who: "The government", title: "Sets what each council can count on", figure: "2.6%", text: "A three-year settlement for 2026-27 to 2028-29 sets each council's core spending power: council tax, business rates and grants added together. The government says it rises by 2.6% a year in real terms on average." },
      { who: "Councils", title: "Raise part of it themselves", figure: "3% + 2%", text: "Without a local referendum, a council can raise bills by up to 3% a year, plus 2% more for adult social care. Business rates are reset in 2026-27, with a safety net at 100% of a council's baseline funding level." },
      { who: "Local services", title: "Where it is spent", figure: "£180.8bn", text: "Local government across the UK spent £180.8 billion on running services in 2025-26." },
    ],
    source: { label: "GOV.UK: Local government finance policy statement 2026-27 to 2028-29", url: "https://www.gov.uk/government/publications/local-government-finance-policy-statement-2026-27-to-2028-29/local-government-finance-policy-statement-2026-27-to-2028-29" },
  },
  {
    key: "police", label: "Police", colour: "#2347A8", icon: IconBeacon, motif: "police",
    fig: "£18.4bn", figNote: "Police forces, England and Wales, 2026-27", scale: 18.4 / 333,
    promise: "Police forces are paid partly by a government grant and partly from the police part of your council tax.",
    stages: [
      { who: "The Home Office", title: "Sets the police budget", figure: "£18.4bn", text: "Up to £18.4 billion for police forces in England and Wales in 2026-27, which is £796 million more than in 2025-26." },
      { who: "Central government", title: "Adds a grant", figure: "£432m", text: "Of that rise, £432 million is extra grant from central government." },
      { who: "Council tax", title: "Local bills pay the rest", figure: "£364m", text: "Up to £364 million is extra money from the police part of council tax. Police and crime commissioners in England can raise it by up to £15 a year for a Band D home, and the settlement assumes they all do." },
      { who: "Police forces", title: "Run policing", figure: "May 2028", text: "The money goes to forces through the commissioners who oversee them. The government has announced the commissioner model will end, with a transition when their terms finish in May 2028." },
    ],
    source: { label: "Home Office evidence to the Police Remuneration Review Body, 2026 to 2027", url: "https://www.gov.uk/government/publications/home-office-evidence-to-the-police-remuneration-review-body-2026-to-2027/home-office-evidence-to-the-police-remuneration-review-body-2026-to-2027-accessible" },
  },
  {
    key: "roads", label: "Roads and transport", colour: "#B45309", icon: IconRoad, motif: "roads",
    fig: bn(year1(transport)), figNote: "Transport, 2025-26", scale: year1(transport) / 333,
    promise: "Motorways and major A roads in England are paid for from a five-year strategy, and one company is held to its targets.",
    stages: [
      { who: "The Treasury", title: "Sets the transport budget", figure: bn(year1(transport)), text: `The Spending Review gave the Department for Transport ${bn(year1(transport))} for 2025-26 for roads, rail and the rest.` },
      { who: "A five-year strategy", title: "Sets the road money", figure: "£27bn", text: "The Road Investment Strategy sets £27 billion for motorways and major A roads in England from April 2026 to March 2031." },
      { who: "National Highways", title: "Must meet the targets", figure: "1 company", text: "The strategy sets performance targets that National Highways must meet." },
      { who: "On the road", title: "What it aims at", figure: "4 aims", text: "Supporting growth and housing, making the network more resilient, easing congestion pinch points and renewing the parts that are at the end of their life." },
    ],
    note: "Councils' local roads are not in the £27 billion, which covers the strategic road network only.",
    source: { label: "GOV.UK: Road Investment Strategy 3 (RIS3), 2026 to 2031", url: "https://www.gov.uk/government/publications/road-investment-strategy-3-ris3-2026-to-2031" },
  },
  {
    key: "defence", label: "Defence", colour: "#3B4A63", icon: IconJet, motif: "defence",
    fig: bn(year1(defence)), figNote: "Defence, 2025-26", scale: year1(defence) / 333,
    promise: "Defence has the fastest rising budget of the big departments, tied to a share of the economy that the government has promised to lift.",
    stages: [
      { who: "The Treasury", title: "Sets the defence budget", figure: bn(year1(defence)), text: `The Spending Review gave the Ministry of Defence ${bn(year1(defence))} for 2025-26.` },
      { who: "The Defence Investment Plan", title: "Raises it each year", figure: "£68.3bn", text: "The Ministry of Defence's budget is £68.3 billion in 2026-27, rising to £79.1 billion in 2029-30." },
      { who: "Share of the economy", title: "Measured against GDP", figure: "2.6%", text: "On NATO's measure the UK spends 2.6% of GDP on defence in 2026-27 and 2.7% from 2027-28. The government has committed to 3% in the next Parliament." },
      { who: "What it buys", title: "Big named programmes", figure: "£64bn", text: "The plan names £64 billion for the nuclear deterrent, £11 billion for munitions and weapons and £5 billion for drones and autonomous systems, among others." },
    ],
    source: { label: "GOV.UK: The Defence Investment Plan funding explainer", url: "https://www.gov.uk/government/publications/the-defence-investment-plan/the-defence-investment-plan-funding-explainer" },
  },
  {
    key: "devolved", label: "The devolved nations", colour: "#C2410C", icon: IconDevolved, motif: "devolved",
    fig: bn(devolvedTotal), figNote: "Scotland, Wales and Northern Ireland, 2025-26", scale: devolvedTotal / 333,
    promise: "Scotland, Wales and Northern Ireland get a block grant that moves when UK spending on matching services moves.",
    stages: [
      { who: "The Treasury", title: "Changes each block grant", figure: "Barnett", text: "A block grant is not worked out from scratch each time. It changes when the UK government's spending on matching services changes. That rule is the Barnett formula." },
      { who: "Three numbers multiplied", title: "The change, how much is devolved, the population", figure: "3 numbers", text: "Take the change in UK government spending, multiply it by how far that service is run by the devolved governments, then by each nation's share of the population." },
      { who: "The devolved governments", title: "Decide how to spend it", figure: bn(year1(scot)), text: `Spending plans for 2025-26 were ${bn(year1(scot))} for the Scottish Government, ${bn(year1(wales))} for the Welsh Government and ${bn(year1(ni))} for the Northern Ireland Executive. They choose how to spend it in the areas they are responsible for.` },
      { who: "Not the whole picture", title: "The block grant is not all of it", figure: "Own taxes", text: "Their spending is not paid for by the block grant alone, because they can raise some money of their own." },
    ],
    source: { label: "HM Treasury: Statement of funding policy, June 2025", url: "https://assets.publishing.service.gov.uk/media/684859e3d0ca5d7801e4e6f6/Statement_of_Funding_Policy.pdf" },
  },
  {
    key: "pensions", label: "Pensions and benefits", colour: "#B0473E", icon: IconCoinStack, motif: "pensions",
    fig: "£333bn", figNote: "Welfare and pensions, 2025-26", scale: 1,
    promise: "The biggest slice of public spending does not get a fixed budget: it is paid to whoever qualifies, so the bill follows the numbers.",
    stages: [
      { who: "The Treasury", title: "Forecasts it rather than capping it", figure: "£333bn", text: "Most benefits and the State Pension sit outside departmental limits because the bill depends on how many people qualify. Welfare and pensions come to about £333 billion in 2025-26." },
      { who: "Department for Work and Pensions", title: "Pays people directly", figure: "£146bn", text: "The money goes to the person who qualifies, not through a local body. The State Pension alone is about £146 billion." },
      { who: "The Triple Lock", title: "Raises the pension each April", figure: "+4.8%", text: "In April 2026 the State Pension rose 4.8% under the Triple Lock guarantee, in line with average earnings." },
      { who: "People", title: "Who receives it", figure: "4 kinds", text: "The State Pension, Universal Credit and other support for working-age people, disability and incapacity benefits, and housing support." },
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
  { key: "sc", label: "Scotland", colour: "#1E4FB8", share: 0.0952, factors: [1], factorNames: [], factorText: "9.52% of England's population" },
  { key: "wa", label: "Wales", colour: "#C2410C", share: 0.0549, factors: [1.05], factorNames: ["needs-based factor"], factorText: "5.49% of England's population, with the 5% needs-based factor" },
  { key: "ni", label: "Northern Ireland", colour: "#1F7A4D", share: 0.0333, factors: [0.975, 1.24], factorNames: ["VAT reduction factor", "needs-based factor"], factorText: "3.33% of England's population, with the 2.5% VAT reduction and the 24% needs-based factor" },
];
const COMPARABLE = [
  { value: 1, label: "Fully (100%): a service like schools or hospitals" },
  { value: 0.75, label: "Mostly (75%): the worked example's first department" },
  { value: 0.5, label: "Half (50%)" },
  { value: 0, label: "Not at all (0%): spending that benefits the whole UK" },
];

const NHS_STEPS = [
  { title: "Count the patients", text: "Each board's population comes from the projected number of patients registered with its GP practices.", example: "A board whose GP practices have 1,000,000 patients registered starts from 1,000,000 people. A neighbouring board with 500,000 starts from half that." },
  { title: "Weight them by need", text: "Each person counts for more or less according to their age and sex, and for need over and above that.", example: `Take 100 men aged 85 or over and 100 men aged 20 to 24. In the general and acute model the first group counts like about ${(100 * OLD_VS_YOUNG).toLocaleString("en-GB")} of the second, because they are expected to need far more hospital care.` },
  { title: "Allow for costs and unmet need", text: "Adjustments cover costs that cannot be avoided, such as higher prices in some areas (the market forces factor), emergency ambulance costs, remoteness and some Private Finance Initiative costs. A separate part, 10.2% of the core money, adjusts for unmet need and health inequalities.", example: "Staff, buildings and supplies cost more to run in some areas than others, and an ambulance has further to travel across a remote area. The formula adds to the target where those costs cannot be avoided." },
  { title: "Move towards the target, gradually", text: "A target does not mean an instant change. Every board gets a base growth, then boards furthest above their target get less growth than the base and boards furthest below get more.", example: "A board sitting well below its target does not receive the whole gap in one year. It gets more growth than the base each year, and closes the gap over several." },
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

// The chapters that belong to the chosen service: each has its own pictures, going from the big picture (who passes the money on to whom) down to one school, one town or one nation. The same chapter is never shown for two services.
const SCHOOL_RATES = {
  lump: 152700,
  primary: { basic: [["Reception to Year 6", 4064]], fsm: 505, fsm6: 1210 },
  secondary: { basic: [["Years 7 to 9", 5686], ["Years 10 and 11", 6410]], fsm: 505, fsm6: 1725 },
};
const INSTALMENTS = [12, ...Array(11).fill(8), 0].map((v, i) => ({ label: String(i + 1), value: v || 1.5, text: v ? `${v}%` : "adj." }));

function chaptersFor(key) {
  switch (key) {
    case "nhs":
      return [
        {
          title: "The NHS pound, tier by tier",
          lede: "Money is passed down four times before anyone is treated: from the Treasury, to NHS England, to a local board, to the hospital, surgery or clinic that provides care.",
          colour: BLUE,
          blocks: [
            { node: (
              <Cascade key={key} colour={BLUE} label="The NHS pound passes from the Treasury to NHS England, to integrated care boards, to the providers of care" tiers={[
                { label: "Sets the total", nodes: [{ name: "The Treasury", figure: bn(year1(health)), text: "Sets the health budget for 2025-26 in the Spending Review" }] },
                { label: "Shares it out", nodes: [{ name: "NHS England", text: "Decides how much each integrated care board gets, using a formula" }] },
                { label: "Buys care locally", nodes: [{ name: "Core services" }, { name: "Specialised services" }, { name: "Primary medical care (GP services)" }] },
                { label: "Provides care", nodes: [{ name: "NHS trusts and foundation trusts" }, { name: "GP practices and other primary care providers" }, { name: "Independent and other non-NHS providers" }] },
              ]} note="Integrated care boards receive their money in three streams. The providers are those the NHS payment scheme names: NHS trusts and foundation trusts, and non-NHS providers such as independent-sector and primary care providers." />
            ) },
          ],
        },
        {
          title: "How NHS England shares it out",
          lede: "NHS England says the aim is equal opportunity of access for equal need, and a formula turns that into a target for every area.",
          colour: BLUE,
          blocks: [
            { node: <NhsShares key={key} need={NEED} needShare={89.8} curve={CURVE} label="How NHS England weighs health need, and what an older patient counts for" /> },
            { text: [`In the general and acute model, a man aged 85 or over counts for about ${OLD_VS_YOUNG} times as much as a man aged 20 to 24. That is why an area with many older residents is allocated more per person than a younger one.`] },
            { node: <TownNeed key={`${key}-t`} curve={CURVE} colour={BLUE} label="Two towns compared: how much more the formula counts a town with more older residents" /> },
            { steps: NHS_STEPS },
            { note: "Allocations for 2026/27 to 2028/29 use the same formula as last year's, with two changes: an update to the adjustment for Private Finance Initiative costs, and Continuing Healthcare moved into the community services weighting." },
          ],
        },
        {
          title: "How a hospital trust is paid",
          lede: "A board's allocation is not handed over as one lump. Each provider is paid under one of four payment mechanisms in the 2026/27 NHS payment scheme, depending on who it is and how much care it provides.",
          colour: BLUE,
          blocks: [
            { steps: [
              { title: "Aligned payment and incentives", text: "The mechanism for almost all relationships between a commissioner and an NHS provider, except those on a block payment.", example: "The usual case: your local NHS hospital trust and the integrated care board that pays for its care agree this kind of payment." },
              { title: "Low volume activity block payments", text: "For providers whose expected annual value of activity is normally £1.5 million or less: a single fixed value rather than a payment for each item of care.", example: "A small provider doing about £1.5 million or less of NHS care a year is paid one agreed sum, instead of a bill for each appointment or operation." },
              { title: "Activity-based payment", text: "For services that have national unit prices and are delivered by non-NHS providers.", example: "An independent hospital carrying out NHS-funded operations is paid the national price for each one." },
              { title: "Local agreement", text: "For any activity that no other mechanism covers.", example: "Where none of the other three fits, the board and the provider agree a payment between themselves." },
            ] },
            { facts: [
              { label: "Cost uplift factor, 2026/27", value: "3.24%", note: "The cost uplift factor set for 2026/27 prices." },
              { label: "Efficiency factor, 2026/27", value: "2.0%", note: "The efficiency factor set for 2026/27 prices." },
            ] },
            { note: "The scheme was first published with a cost uplift of 2.03%, which was later revised to 3.24% and backdated to 1 April 2026." },
          ],
        },
      ];
    case "schools":
      return [
        {
          title: "The schools pound, tier by tier",
          lede: "Schools are not paid directly by the Department for Education in most cases. The money goes to councils first, then to schools by a local formula, apart from academies.",
          colour: "#7B5BD6",
          blocks: [
            { node: (
              <Cascade key={key} colour="#7B5BD6" label="The schools pound passes from the Treasury to the Department for Education, to councils, to schools" tiers={[
                { label: "Sets the total", nodes: [{ name: "The Treasury", figure: bn(year1(education)), text: "Sets the education budget for 2025-26" }] },
                { label: "Pays a grant to every council", nodes: [{ name: "Schools block" }, { name: "Central school services" }, { name: "High needs", figure: "£12.2bn" }, { name: "Early years" }] },
                { label: "Splits it locally", nodes: [{ name: "The council and its schools forum", text: "Decide the split between central spending and the individual schools budget" }] },
                { label: "Pays for classrooms", nodes: [{ name: "Council-run schools", text: "Funded by the council's local formula" }, { name: "Academies", text: "Their share is taken out of the council's grant, and they are funded separately" }] },
              ]} note="The Dedicated Schools Grant has four blocks. In some cases councils pay academies directly, for example top-up funding for pupils with high needs." />
            ) },
          ],
        },
        {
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
            ], max: 37719, note: "Shares of the £50.8 billion core total in the 2026-27 national funding formula, before the £162 million funding floor. Councils then run local formulas, so a school's actual budget can differ." } },
            { text: ["Deprivation takes 11.0% of the formula, low prior attainment 5.8% and English as an additional language 1.1%. The high needs money, £12.2 billion in 2026-27 with £12.0 billion going to councils, is worked out separately, and the national formula for it is not being used for 2026-27: each council's amount is based on what it had in 2025-26."] },
          ],
        },
        {
          title: "Building one school's budget",
          lede: "Try it with a school of your own. The amounts below are the formula's own rates for 2026-27.",
          colour: "#7B5BD6",
          blocks: [
            { node: <SchoolBudget key={`${key}-s`} rates={SCHOOL_RATES} colour="#7B5BD6" label="A calculator that builds a school's budget from the national funding formula's rates" /> },
            { text: ["Councils receive the Dedicated Schools Grant in 13 instalments over the financial year: 12% on 7 April 2026, then 8% a time from 6 May 2026 to 3 March 2027, with a last adjustment on 22 March 2027."] },
            { node: <YearBars key={`${key}-i`} dense colour="#7B5BD6" label="The 13 instalments of the Dedicated Schools Grant" items={INSTALMENTS} note="Instalment number along the bottom; the share of the year's grant above each bar. The last instalment is an adjustment, drawn small because it has no fixed share." /> },
          ],
        },
      ];
    case "councils":
      return [
        {
          title: "A council's money, tier by tier",
          lede: "The government sets a total for local government, councils collect part of it themselves, and what they get is spent on a handful of large services.",
          colour: "#0E7C86",
          blocks: [
            { node: (
              <Cascade key={key} colour="#0E7C86" label="Local government's money passes from the government's settlement, through three sources, to councils and to services" tiers={[
                { label: "The government sets the total", nodes: [{ name: "The local government finance settlement", figure: "£77.7bn", text: "Local government's Core Spending Power in 2026-27, up to this much and £9.2 billion more than in 2024-25" }] },
                { label: "It adds up three sources", nodes: [{ name: "Council tax", text: "Set by each council, within limits" }, { name: "Business rates", text: "Collected locally, with a safety net" }, { name: "Government grants", text: "Including Revenue Support Grant and social care grants" }] },
                { label: "Who spends it", nodes: [{ name: "Counties and unitary councils" }, { name: "London boroughs and metropolitan districts" }, { name: "District councils" }, { name: "Fire and rescue authorities" }] },
                { label: "What it pays for", nodes: [{ name: "Adult social care" }, { name: "Children's social care" }, { name: "Neighbourhood services" }, { name: "Homelessness" }] },
              ]} note="Core Spending Power is the government's main measure of the resources local government has to fund local services. It is an indicative number, not a grant." />
            ) },
          ],
        },
        {
          title: "What a council can ask residents for",
          lede: "Council tax is the part a council decides locally, within limits. Above the limits, residents must vote in a referendum.",
          colour: "#0E7C86",
          blocks: [
            { node: <CouncilLimits key={key} core={3} social={2} label="How much a council tax bill can rise without a referendum" /> },
            { cards: [
              { title: "Council tax", text: "Set by the council, up to 3% a year without a referendum, plus up to 2% for adult social care in councils that provide it. Shire districts can instead raise it by £5 if that is more than 3%.", example: "On a £2,000 bill, a council that runs adult social care can add up to £100 (3% plus 2%) without a vote. Our arithmetic." },
              { title: "Business rates", text: "Reset in 2026-27. A safety net protects each council at 100% of its baseline funding level in 2026-27.", example: "If a town loses a big shopping centre and its business rates income falls, the safety net stops its funding dropping below its baseline. An illustration." },
              { title: "Government grants", text: "The settlement uses Revenue Support Grant to smooth the move to the new allocations in steps of one third over the three years.", example: "If a council's new allocation is £3m lower than its old one, a third of the change (£1m) lands each year over three years, not all at once. An illustration." },
            ], rich: true },
            { note: "The limits are the principles for 2026-27 to 2028-29. Fire and rescue authorities can add £5, and mayoral combined authorities and town and parish councils have no limit." },
          ],
        },
        {
          title: "Where the extra money is aimed",
          lede: "The government says the settlement brings over £5 billion of additional funding over three years, £3.4 billion of it through the settlement itself, and aims much of it by need.",
          colour: "#0E7C86",
          blocks: [
            { node: <YearBars key={`${key}-a`} colour="#0E7C86" label="The £900 million added for adult social care, by year" items={[{ label: "2026-27", value: 150, text: "£150m" }, { label: "2027-28", value: 250, text: "£250m" }, { label: "2028-29", value: 500, text: "£500m" }]} note="Allocated through the adult social care relative needs formula, so that a share is aimed at the areas where need is greatest." /> },
            { bars: { items: [
              { label: "Public Health Grant (not counted in Core Spending Power)", value: 13.45, text: "£13.45bn", colour: "#8D96A6" },
              { label: "Children, Families and Youth Grant (£2.4bn of Family First Partnership money counts)", value: 3.1, text: "£3.1bn", colour: "#0E7C86" },
              { label: "Crisis and Resilience Fund (not counted)", value: 2.5, text: "£2.5bn", colour: "#8D96A6" },
              { label: "Homelessness, Rough Sleeping and Domestic Abuse Grant (counted)", value: 2.4, text: "£2.4bn", colour: "#0E7C86" },
            ], max: 13.45, note: "The four consolidated grants, which bring 16 funding streams together and are together worth £21.5 billion over the multi-year settlement. Grey bars are paid to councils but left out of the Core Spending Power total." } },
            { text: ["Other new money is aimed at children's social care (£866 million) and neighbourhood services (£180 million). Revenue Support Grant moves each council towards its 2028-29 fair funding share in steps of a third."] },
            { node: <YearBars key={`${key}-t`} colour="#0E7C86" label="Moving to each council's new share a third at a time" items={[{ label: "2026-27", value: 1, text: "⅓" }, { label: "2027-28", value: 2, text: "⅔" }, { label: "2028-29", value: 3, text: "All" }]} note="How far each council moves from its old funding towards its 2028-29 fair funding share." /> },
          ],
        },
      ];
    case "police":
      return [
        {
          title: "Police money, tier by tier",
          lede: "A police force is paid from two places at once: a grant from the government, and the police part of the council tax bill.",
          colour: "#2347A8",
          blocks: [
            { node: (
              <Cascade key={key} colour="#2347A8" label="Police money comes from the Home Office and from council tax, and goes through police and crime commissioners to police forces" tiers={[
                { label: "Sets the total", nodes: [{ name: "The Home Office", figure: "£18.4bn", text: "Up to this much for police forces in England and Wales in 2026-27, £796 million more than the year before" }] },
                { label: "Two sources of the extra money", nodes: [{ name: "Central government grant", figure: "+£432m" }, { name: "Police part of council tax", figure: "+£364m", text: "Up to this much, if every commissioner raises it by the full £15" }] },
                { label: "Oversees the force", nodes: [{ name: "Police and crime commissioners", text: "In England they set the police part of the council tax, up to £15 a year for a Band D home without a referendum" }] },
                { label: "Spends it", nodes: [{ name: "Police forces", text: "Including counter-terrorism policing, which takes the total to up to £19.6bn" }] },
              ]} note="The government has announced that the commissioner model will be abolished, with the change coming when commissioners' terms end in May 2028." />
            ) },
          ],
        },
        {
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
          ],
        },
        {
          title: "What £15 means on one bill",
          lede: "The extra council tax money only arrives if commissioners use the full £15. Type in the police part of your own bill to see what the rise is, as a percentage.",
          colour: "#2347A8",
          blocks: [
            { node: <FixedRise key={`${key}-f`} colour="#2347A8" rise={15} start={250} label="What a £15 rise is on a Band D police council tax bill" /> },
            { note: "The £15 is a limit that a commissioner can use without a local referendum, and the government's settlement assumes every commissioner uses all of it. Bills differ widely between forces." },
          ],
        },
      ];
    case "roads":
      return [
        {
          title: "The road pound, tier by tier",
          lede: "Unlike most budgets, the main roads are funded from a strategy that runs for five years, so the company that runs them can plan ahead.",
          colour: "#B45309",
          blocks: [
            { node: (
              <Cascade key={key} colour="#B45309" label="Road money passes from the Treasury to the Department for Transport, the Road Investment Strategy, National Highways and the roads" tiers={[
                { label: "Sets the total", nodes: [{ name: "The Treasury", figure: bn(year1(transport)), text: "Sets the transport budget for 2025-26, which also pays for rail" }] },
                { label: "Sets the five-year plan", nodes: [{ name: "The Road Investment Strategy", figure: "£27bn", text: "For motorways and major A roads in England, April 2026 to March 2031" }] },
                { label: "Is held to targets", nodes: [{ name: "National Highways", text: "Must meet the strategy's performance targets" }] },
                { label: "Delivers on the road", nodes: [{ name: "Growth and housing" }, { name: "A more resilient network" }, { name: "Congestion pinch points" }, { name: "Renewing worn-out parts" }] },
              ]} note="Councils' local roads are not in the £27 billion, which covers the strategic road network only." />
            ) },
          ],
        },
        {
          title: "Five years of road money",
          lede: "The strategy gives National Highways certainty over five years of spending, and says what the money must achieve.",
          colour: "#B45309",
          blocks: [
            { node: <YearBars key={key} colour="#B45309" label="£27 billion over five years, about £5.4 billion a year on average" items={["2026-27", "2027-28", "2028-29", "2029-30", "2030-31"].map((y) => ({ label: y, value: 5.4, text: "£5.4bn" }))} note="£27 billion divided equally over the five years, which is our arithmetic. The strategy's own year-by-year profile is not shown." /> },
            { text: ["The strategy covers the motorways and major A roads that National Highways runs. It sets what the money must deliver as well as how much there is."] },
          ],
        },
        {
          title: "£27 billion in everyday terms",
          lede: "Big figures are easier to judge when cut down to a day, a year and a purpose.",
          colour: "#B45309",
          blocks: [
            { facts: [
              { label: "A year, on average", value: "£5.4bn", note: "£27 billion over five years, our arithmetic." },
              { label: "A day, on average", value: "£14.8m", note: "£27 billion over the 1,826 days between April 2026 and March 2031, our arithmetic." },
            ] },
            { cards: [
              { title: "Growth and housing", text: "Supporting growth and housing.", exampleLabel: "Picture it", example: "A new housing estate is planned, so the junction onto the main road is widened to take the extra cars." },
              { title: "Resilience", text: "Making the network more resilient.", exampleLabel: "Picture it", example: "A road that floods or closes in bad weather is protected so traffic can keep moving." },
              { title: "Congestion pinch points", text: "Easing congestion pinch points.", exampleLabel: "Picture it", example: "A junction where two busy roads meet and queue every rush hour is reworked to keep traffic flowing." },
              { title: "Renewing life-expired parts", text: "Renewing the parts that are at the end of their life.", exampleLabel: "Picture it", example: "A bridge or stretch of surface nearing the end of its life is replaced before it fails." },
            ] },
            { note: "A variation to the strategy was added on 26 November 2026. The figures here are those on the strategy's GOV.UK page." },
          ],
        },
      ];
    case "defence":
      return [
        {
          title: "The defence pound, tier by tier",
          lede: "The Ministry of Defence's budget is set for several years ahead, and the Defence Investment Plan then says which big programmes it pays for.",
          colour: "#3B4A63",
          blocks: [
            { node: (
              <Cascade key={key} colour="#3B4A63" label="Defence money passes from the Treasury to the Ministry of Defence, to the Defence Investment Plan, to named programmes" tiers={[
                { label: "Sets the total", nodes: [{ name: "The Treasury", figure: bn(year1(defence)), text: "Gave the Ministry of Defence this for 2025-26 in the Spending Review" }] },
                { label: "Sets the budget for each year", nodes: [{ name: "The Ministry of Defence", figure: "£68.3bn", text: "In 2026-27, rising to £79.1 billion in 2029-30" }] },
                { label: "Adds to it, and names the programmes", nodes: [{ name: "The Defence Investment Plan", figure: "+£15.0bn", text: "Extra between 2026-27 and 2029-30" }] },
                { label: "What it buys", nodes: [{ name: "Nuclear deterrent", figure: "£64bn" }, { name: "Munitions and weapons", figure: "£11bn" }, { name: "Combat air", figure: "£8.6bn" }, { name: "Drones", figure: "£5bn" }] },
              ]} note="On NATO's measure the UK spends 2.6% of GDP on defence in 2026-27 and 2.7% from 2027-28. The government has committed to 3% in the next Parliament." />
            ) },
          ],
        },
        {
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
          ],
        },
        {
          title: "The extra £15 billion",
          lede: "The Defence Investment Plan adds £15 billion between 2026-27 and 2029-30 on top of the Spending Review, and the extra grows each year.",
          colour: "#3B4A63",
          blocks: [
            { node: <YearBars key={`${key}-e`} colour="#3B4A63" label="The extra money in the Defence Investment Plan, by year" items={[{ label: "2026-27", value: 3.4, text: "£3.4bn" }, { label: "2027-28", value: 3.7, text: "£3.7bn" }, { label: "2028-29", value: 3.9, text: "£3.9bn" }, { label: "2029-30", value: 4.0, text: "£4.0bn" }]} note="The four years add to £15.0 billion." /> },
            { text: ["£10.3 billion of it is funded by reprioritising other spending, and £4.7 billion was to be confirmed at Budget 2026."] },
          ],
        },
      ];
    case "devolved":
      return [
        {
          title: "A block grant, tier by tier",
          lede: "Each nation's block grant is moved up or down by a formula when the UK government's spending changes. The devolved governments then decide how to spend it.",
          colour: "#C2410C",
          blocks: [
            { node: (
              <Cascade key={key} colour="#C2410C" label="Devolved funding passes from the Treasury, through the Barnett formula, into three block grants and then to devolved services" tiers={[
                { label: "Spending in England changes", nodes: [{ name: "The UK government", text: "Changes spending on services that are devolved elsewhere, such as health or schools" }] },
                { label: "The formula adjusts the grant", nodes: [{ name: "The Barnett formula", text: "The change × how far the service is devolved × each nation's population share" }] },
                { label: "Three block grants", nodes: [{ name: "Scottish Government", figure: bn(year1(scot)) }, { name: "Welsh Government", figure: bn(year1(wales)) }, { name: "Northern Ireland Executive", figure: bn(year1(ni)) }] },
                { label: "Decided locally", nodes: [{ name: "Health, schools and other devolved services", text: "The devolved governments choose how to spend it in the areas they are responsible for" }] },
              ]} note="Figures are the planned spending for 2025-26 in the Spending Review. The block grant is not the only funding the devolved governments have." />
            ) },
          ],
        },
        {
          title: "The Barnett formula",
          lede: "The block grants change when UK government spending on comparable services changes. Try it with a change of your own.",
          colour: "#C2410C",
          blocks: [
            { node: <BarnettChain key={key} nations={NATIONS} label="The Barnett formula for one nation, as a chain of three or four multiplications" /> },
            { node: <BarnettCalc key={`${key}-c`} nations={NATIONS} options={COMPARABLE} start={100} label="The Barnett formula as a calculator" /> },
            { bars: { items: [
              { label: "Scottish Government", value: year1(scot), text: bn(year1(scot)), colour: "#1E4FB8" },
              { label: "Welsh Government", value: year1(wales), text: bn(year1(wales)), colour: "#C2410C" },
              { label: "Northern Ireland Executive", value: year1(ni), text: bn(year1(ni)), colour: "#1F7A4D" },
            ], max: year1(scot), note: "Planned spending for 2025-26 in the Spending Review, day-to-day plus investment." } },
            { note: "The calculator uses the population proportions and adjustment factors in the Treasury's own worked example, not this year's settlement. The Treasury sets the real ones at each Spending Review from the latest population estimates, and applies the formula to each department's programmes separately." },
            { text: ["For the Spending Review 2025 period, the Treasury says the devolved governments receive on average an extra £4.8 billion a year for day-to-day spending between 2026-27 and 2028-29 through the formula, and the UK government is providing £2.2 billion of targeted funding on top over 2026-27 to 2029-30."] },
          ],
        },
      ];
    default:
      return [
        {
          title: "The pension cycle",
          lede: "The State Pension has no pot of savings behind it. Today's workers pay in, and the same money is paid out to today's pensioners.",
          colour: "#B0473E",
          blocks: [
            { node: (
              <Cascade key={key} colour="#B0473E" label="National Insurance paid by workers and employers goes into the National Insurance Fund, which pays the State Pension" tiers={[
                { label: "Pay in", nodes: [{ name: "Workers", text: "Pay National Insurance contributions" }, { name: "Employers", text: "Pay National Insurance contributions too" }] },
                { label: "Collected in", nodes: [{ name: "The National Insurance Fund", text: "Pays out the State Pension, alongside other benefits" }] },
                { label: "Paid out", nodes: [{ name: "State Pension", figure: "£146bn", text: "Forecast spending in 2025-26, paid to people over State Pension age" }] },
              ]} note="This is called pay as you go: State Pension payments to current pensioners are financed from National Insurance contributions paid by current workers. The amount a person gets depends on their National Insurance record." />
            ) },
          ],
        },
        {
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
        },
        {
          title: "Where the bill is heading",
          lede: "Because the State Pension is paid to everyone who qualifies, its cost follows how many people reach pension age and how fast the rate rises.",
          colour: "#B0473E",
          blocks: [
            { node: <RateRise key={`${key}-h`} colour="#B0473E" label="State Pension spending, and the number of people of pension age, now and later" rows={[
              { label: "Forecast State Pension spending, from 2025-26 to 2029-30", from: 146, to: 169, fromText: "£146bn", toText: "£169bn" },
              { label: "People of State Pension age or over, 2025 to 2075", from: 12.6, to: 19.5, fromText: "12.6m", toText: "19.5m" },
              { label: "State Pension spending as a share of GDP, 2024-25 to the early 2070s", from: 5, to: 7.7, fromText: "about 5%", toText: "7.7%" },
            ]} note="£169 billion in 2029-30 is in cash terms; in 2025-26 prices it is £157 billion. The spending, the share of GDP and the number of people are the figures quoted in the government's call for evidence for the third State Pension age review." /> },
          ],
        },
      ];
  }
}

const SOURCES = [
  { label: "NHS England: 2026/27 NHS Payment Scheme", url: "https://www.england.nhs.uk/long-read/2026-27-nhs-payment-scheme/", note: "The four payment mechanisms, the £1.5 million threshold and the cost uplift and efficiency factors." },
  { label: "GOV.UK: Dedicated schools grant (DSG) 2026 to 2027, conditions of grant", url: "https://www.gov.uk/government/publications/dedicated-schools-grant-dsg-2026-to-2027/dsg-conditions-of-grant-2026-to-2027", note: "How councils split the grant, how academies are funded and the 13 instalments." },
  { label: "GOV.UK: Provisional local government finance settlement 2026 to 2027", url: "https://www.gov.uk/government/consultations/provisional-local-government-finance-settlement-2026-to-2027/provisional-local-government-finance-settlement-2026-to-2027", note: "Core Spending Power, the consolidated grants, the new needs formulae and the council tax principles." },
  { label: "GOV.UK: Third State Pension age review, independent report call for evidence", url: "https://www.gov.uk/government/calls-for-evidence/third-state-pension-age-review-independent-report-call-for-evidence/third-state-pension-age-review-independent-report-call-for-evidence", note: "How the State Pension is financed, and the forecasts of its cost.", },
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
  { label: "NHS England: guidance on integrated care board constitutions and governance", url: "https://www.england.nhs.uk/long-read/guidance-on-integrated-care-board-constitutions-and-governance/", note: "Who is on an integrated care board, how they are appointed, what the board and the integrated care partnership do." },
  { label: "NHS England: what is integrated care?", url: "https://www.england.nhs.uk/integratedcare/what-is-integrated-care/", note: "What integrated care boards and partnerships are for and how they plan services." },
  { label: "legislation.gov.uk: Police Reform and Social Responsibility Act 2011, sections 1, 5 and 38", url: "https://www.legislation.gov.uk/ukpga/2011/13/section/1", note: "What a police and crime commissioner must do: hold the chief constable to account, issue a plan, appoint the chief constable." },
  { label: "legislation.gov.uk: Local Government Act 1972, section 151, and Local Government Act 2003, section 25", url: "https://www.legislation.gov.uk/ukpga/2003/26/section/25", note: "The officer responsible for a council's finances and the report on estimates and reserves." },
  { label: "legislation.gov.uk: Local Government Finance Act 1988, section 114, and Local Government Finance Act 1992, section 31A", url: "https://www.legislation.gov.uk/ukpga/1988/41/section/114", note: "When a council's finance officer must report, and how its council tax requirement is worked out." },
  { label: "GOV.UK: Academy trust handbook 2026", url: "https://www.gov.uk/government/publications/academy-trust-handbook/academy-trust-handbook-2026-effective-from-1-october-2026", note: "What the board of trustees, the accounting officer and the Department for Education each do." },
  { label: "GOV.UK: Road Investment Strategy 3 (RIS3), 2026 to 2031", url: "https://www.gov.uk/government/publications/road-investment-strategy-3-ris3-2026-to-2031", note: "Who sets the strategy and what National Highways must meet." },
  { label: "National Highways: how we are funded", url: "https://nationalhighways.co.uk/about-us/how-we-are-funded/", note: "How its funding is set and the plans it publishes." },
  { label: "GOV.UK: Ministry of Defence, about us and our governance", url: "https://www.gov.uk/government/organisations/ministry-of-defence/about/our-governance", note: "The Defence Board, the Defence Council and the Permanent Secretary." },
  { label: "HM Treasury: Statement of funding policy, November 2023", url: "https://assets.publishing.service.gov.uk/media/655c909b046ed400148b9d2f/Statement_of_Funding_Policy_November_2023__FINAL_.pdf", note: "Who decides how the devolved governments spend their money and who they answer to." },
  { label: "Government Actuary's Department: report on the draft Social Security Benefits Up-rating Order 2026", url: "https://assets.publishing.service.gov.uk/media/69666e391f94f51fd079cbbc/E03471795_Un_Act_GAD_NIF_Uprating_Report_Jan26_Web_Accessible.pdf", note: "How the yearly rise is reviewed, costed and presented to Parliament, and when the Treasury pays into the National Insurance Fund." },
  { label: "Office for Budget Responsibility: a brief guide to the public finances", url: "https://obr.uk/forecasts-in-depth/brief-guides-and-explainers/public-finances/", note: "The welfare and State Pension totals." },
];

const DECISION_LEDES = {
  nhs: "Money tells you how much. This tells you who chooses what care it buys, and how. Follow it from NHS England, to the board that plans care in your area, to the partnership that sets the strategy, to the hospitals and surgeries.",
  schools: "Who decides how much a school gets, who decides how it is spent, and who checks it: from the Department for Education, to the council, to the trust that runs a group of schools.",
  councils: "A council cannot just spend what it likes. Follow how the government's settlement, the council's own choices and a legally required finance officer fit together.",
  police: "Policing has a government grant, an elected commissioner, and a chief constable who runs the force. Here is who decides what, and who checks them.",
  roads: "Who sets what the money must achieve, who builds and looks after the roads, and what the money buys.",
  defence: "From the Secretary of State and the Defence Board, to the civil servant who answers for the money, to the four parts of Defence that spend it.",
  devolved: "The UK government sets the size of each block grant. After that, the devolved governments decide how to spend it, and answer to their own parliaments.",
  pensions: "Nobody applies for the State Pension rise: it is set in law each year. Follow who proposes it, who checks the cost, who approves it and where the money sits.",
};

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
      chaptersFor(key)[0],
      {
        title: "Who decides, and with what money",
        lede: DECISION_LEDES[key],
        colour: route.colour,
        blocks: [{ node: <DecisionLadder key={key} colour={route.colour} levels={DECISIONS[key]} label={`Who decides about ${route.label}, and with what money: ${DECISIONS[key].map((l) => l.name).join(", then ")}`} note="Each body is described from the official page or law it comes from, listed under Sources." /> }],
      },
      ...chaptersFor(key).slice(1),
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
