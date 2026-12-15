/** @jsxImportSource react */
import ExplainerPage from "../story/ExplainerPage";
import { MoneyRoutes, NhsShares, BarnettCalc } from "../story/FundingArt";
import { IconCoin, IconHealth, IconMortarboard, IconCouncil, IconDevolved, IconPension } from "../icons";
import { DEPARTMENT_ROWS, DEPARTMENT_TOTAL } from "../../data/departmentSpending";
import { TOTAL_BN } from "../../data/publicSpending";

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
const ROUTES = [
  {
    key: "nhs", label: "The NHS in England", colour: BLUE, icon: IconHealth,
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
    key: "schools", label: "Schools in England", colour: "#7B5BD6", icon: IconMortarboard,
    stages: [
      { who: "The Treasury", title: "Sets the education budget", figure: bn(year1(education)), text: `The Spending Review gave the Department for Education ${bn(year1(education))} for 2025-26.` },
      { who: "Department for Education", title: "Works out a fair share per school", figure: "£50.9bn", text: "A national funding formula adds up what every mainstream school would get from pupil numbers and need: £50.9 billion in 2026-27." },
      { who: "Local councils", title: "Receive it in blocks", text: "Each council gets a grant split into blocks: one for schools, one for central services, and one for high needs, which is £12.2 billion nationally and pays for children with special educational needs." },
      { who: "Schools", title: "Get a budget from a local formula", text: "Councils set a local formula inside national rules, and council-run schools and academies both get their money through it. In the national formula a primary pupil brings £4,064 and a pupil in Years 10 and 11 brings £6,410." },
    ],
    source: { label: "Department for Education: the national funding formula, 2026 to 2027", url: "https://assets.publishing.service.gov.uk/media/69417d442d5e7e863253755a/The_national_funding_formula_for_schools_and_high_needs_-_2026_to_2027.pdf" },
  },
  {
    key: "councils", label: "Councils in England", colour: "#0E7C86", icon: IconCouncil,
    stages: [
      { who: "The Treasury", title: "Sets the department's budget", figure: bn(year1(housing)), text: `Local government and housing are two lines of one department. Its budget for 2025-26 was ${bn(year1(housing))}.` },
      { who: "The government", title: "Sets what each council can count on", text: "A three-year settlement for 2026-27 to 2028-29 sets each council's core spending power: council tax, business rates and grants added together. The government says it rises by 2.6% a year in real terms on average." },
      { who: "Councils", title: "Raise part of it themselves", text: "Without a local referendum, a council can raise bills by up to 3% a year, plus 2% more for adult social care. Business rates are reset in 2026-27, with a safety net at 100% of a council's baseline funding level." },
      { who: "Local services", title: "Where it is spent", figure: "£180.8bn", text: "Local government across the UK spent £180.8 billion on running services in 2025-26." },
    ],
    source: { label: "GOV.UK: Local government finance policy statement 2026-27 to 2028-29", url: "https://www.gov.uk/government/publications/local-government-finance-policy-statement-2026-27-to-2028-29/local-government-finance-policy-statement-2026-27-to-2028-29" },
  },
  {
    key: "devolved", label: "The devolved nations", colour: "#C2410C", icon: IconDevolved,
    stages: [
      { who: "The Treasury", title: "Changes each block grant", text: "A block grant is not worked out from scratch each time. It changes when the UK government's spending on matching services changes. That rule is the Barnett formula." },
      { who: "Three numbers multiplied", title: "The change, how much is devolved, the population", text: "Take the change in UK government spending, multiply it by how far that service is run by the devolved governments, then by each nation's share of the population." },
      { who: "The devolved governments", title: "Decide how to spend it", figure: bn(year1(scot)), text: `Spending plans for 2025-26 were ${bn(year1(scot))} for the Scottish Government, ${bn(year1(wales))} for the Welsh Government and ${bn(year1(ni))} for the Northern Ireland Executive. They choose how to spend it in the areas they are responsible for.` },
      { who: "Not the whole picture", title: "The block grant is not all of it", text: "Their spending is not paid for by the block grant alone, because they can raise some money of their own." },
    ],
    source: { label: "HM Treasury: Statement of funding policy, June 2025", url: "https://assets.publishing.service.gov.uk/media/684859e3d0ca5d7801e4e6f6/Statement_of_Funding_Policy.pdf" },
  },
  {
    key: "pensions", label: "Pensions and benefits", colour: "#B0473E", icon: IconPension,
    stages: [
      { who: "The Treasury", title: "Forecasts it rather than capping it", figure: "£333bn", text: "Most benefits and the State Pension sit outside departmental limits because the bill depends on how many people qualify. Welfare and pensions come to about £333 billion in 2025-26, the largest slice of public spending." },
      { who: "Department for Work and Pensions", title: "Pays people directly", text: "The money goes to the person who qualifies, not through a local body. The State Pension alone is about £146 billion." },
      { who: "People", title: "Who receives it", text: "The State Pension, Universal Credit and other support for working-age people, disability and incapacity benefits, and housing support." },
    ],
    source: { label: "OBR: a brief guide to the public finances", url: "https://obr.uk/forecasts-in-depth/brief-guides-and-explainers/public-finances/" },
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

const PAGE = {
  look: "vivid",
  icon: IconCoin,
  kicker: "Where the money goes",
  title: "How government funding works",
  subtitle: "The Treasury sets the budgets, then the money has to travel: to the NHS, to schools, to councils, to Scotland, Wales and Northern Ireland, and straight to pensioners. Pick a route to follow it, then open the NHS formula and try the Barnett formula yourself.",
  lead: <MoneyRoutes routes={ROUTES} label="Pick a service to follow the money from the Treasury to the front line" />,
  chapters: [
    {
      title: "Two kinds of money",
      lede: `The government planned to spend about £${TOTAL_BN.toLocaleString("en-GB")} billion in 2025-26. It reaches people in two very different ways.`,
      colour: "#2C5F9E",
      blocks: [
        { compare: [
          { title: "Money with a limit", colour: "#2C5F9E", items: [`Each department gets a limit for several years: ${bn(DEL_NOW)} in all for 2025-26, split into day-to-day spending and investment.`, "This is where the NHS, schools, defence and councils' main grants sit.", "A department that needs more can claim it from a reserve the Treasury holds."] },
          { title: "Money that follows demand", colour: "#B0473E", items: ["Most benefits and the State Pension are not capped by a departmental limit, because the bill depends on how many people qualify.", "The Treasury forecasts the cost instead.", "Debt interest is counted separately too."] },
        ] },
        { note: "The Spending by department page shows each department's limit for 2025-26 and 2028-29." },
      ],
    },
    {
      title: "Following the NHS pound",
      lede: "NHS England decides how much each integrated care board gets. It says the aim is equal opportunity of access for equal need, and a formula turns that into a target for every area.",
      colour: BLUE,
      blocks: [
        { node: <NhsShares need={NEED} needShare={89.8} curve={CURVE} label="How NHS England weighs health need, and what an older patient counts for" /> },
        { text: [`In the general and acute model, a man aged 85 or over counts for about ${OLD_VS_YOUNG} times as much as a man aged 20 to 24. That is why an area with many older residents is allocated more per person than a younger one.`] },
        { steps: [
          { title: "Count the patients", text: "Each board's population comes from the projected number of patients registered with its GP practices." },
          { title: "Weight them by need", text: "Each person counts for more or less according to their age and sex, and for need over and above that." },
          { title: "Allow for costs and unmet need", text: "Adjustments cover costs that cannot be avoided, such as higher prices in some areas (the market forces factor), emergency ambulance costs, remoteness and some Private Finance Initiative costs. A separate part, 10.2% of the core money, adjusts for unmet need and health inequalities." },
          { title: "Move towards the target, gradually", text: "A target does not mean an instant change. Every board gets a base growth, then boards furthest above their target get less growth than the base and boards furthest below get more." },
        ] },
        { note: "Allocations for 2026/27 to 2028/29 use the same formula as last year's, with two changes: an update to the adjustment for Private Finance Initiative costs, and Continuing Healthcare moved into the community services weighting." },
      ],
    },
    {
      title: "From a national formula to a school's budget",
      lede: "For 2026-27 the national funding formula adds up £50.9 billion for mainstream schools. Three quarters of it follows the pupils.",
      colour: "#7B5BD6",
      blocks: [
        { bars: { items: [
          { label: "Every pupil's basic amount", value: 37719, text: "£37.7bn, 74.3%", colour: "#7B5BD6" },
          { label: "Pupils who need more help", value: 9192, text: "£9.2bn, 18.1%", colour: "#E0367A" },
          { label: "Each school's lump sum and sparsity", value: 3249, text: "£3.2bn, 6.4%", colour: "#0E7C86" },
          { label: "School buildings and sites", value: 598, text: "£0.6bn, 1.2%", colour: "#C88A1E" },
        ], max: 37719, note: "Shares of the £50.8 billion core total in the 2026-27 national funding formula, before the £162 million funding floor. Councils then run local formulas, so a school's actual budget can differ." } },
        { facts: [
          { label: "Primary pupil", value: "£4,064", note: "Basic amount for Reception to Year 6." },
          { label: "Years 7 to 9", value: "£5,686", note: "Basic amount for each pupil." },
          { label: "Years 10 and 11", value: "£6,410", note: "Basic amount for each pupil." },
          { label: "Every school", value: "£152,700", note: "A lump sum for each school, primary or secondary." },
        ] },
        { text: ["Deprivation takes 11.0% of the formula, low prior attainment 5.8% and English as an additional language 1.1%. The high needs money, £12.2 billion in 2026-27 with £12.0 billion going to councils, is worked out separately, and the national formula for it is not being used for 2026-27: each council's amount is based on what it had in 2025-26."] },
      ],
    },
    {
      title: "Scotland, Wales and Northern Ireland: the Barnett formula",
      lede: "The block grants change when UK government spending on comparable services changes. Try it with a change of your own.",
      colour: "#C2410C",
      blocks: [
        { node: <BarnettCalc nations={NATIONS} options={COMPARABLE} start={100} label="The Barnett formula as a calculator" /> },
        { note: "These are the population proportions and adjustment factors in the Treasury's own worked example, not this year's settlement. The Treasury sets the real ones at each Spending Review from the latest population estimates, and applies the formula to each department's programmes separately." },
        { text: ["For the Spending Review 2025 period, the Treasury says the devolved governments receive on average an extra £4.8 billion a year for day-to-day spending between 2026-27 and 2028-29 through the formula, and the UK government is providing £2.2 billion of targeted funding on top over 2026-27 to 2029-30."] },
      ],
    },
    {
      title: "Keep following the money",
      lede: "This page shows the routes. These pages show the amounts.",
      colour: "#5A4FCF",
      blocks: [
        { node: (
          <ul className="st-sources">
            <li><a href="#/departments">Spending by department</a><span>What each department is planned to spend.</span></li>
            <li><a href="#/nhs">The NHS</a><span>Waiting lists, staff and spending.</span></li>
            <li><a href="#/education">Education</a><span>Schools, pupils and results.</span></li>
            <li><a href="#/councilSpending">Council spending</a><span>What councils spend and on what.</span></li>
            <li><a href="#/devolved">Devolution</a><span>Who decides what in each nation.</span></li>
            <li><a href="#/howBudgetWorks">How the Budget works</a><span>How budgets are set and changed.</span></li>
          </ul>
        ) },
      ],
    },
  ],
  sources: [
    { label: "NHS England: Technical guide to allocation formulae and convergence, 2026/27 to 2028/29", url: "https://www.england.nhs.uk/wp-content/uploads/2025/12/allocations-2627-technical-guide-to-formulae-v2.pdf", note: "The weights, adjustments and age-cost curve in the NHS section." },
    { label: "NHS England: Allocations", url: "https://www.england.nhs.uk/allocations/", note: "That NHS England decides allocations to integrated care boards, and the three streams of money." },
    { label: "Department for Education: The national funding formula for schools and high needs, 2026 to 2027", url: "https://assets.publishing.service.gov.uk/media/69417d442d5e7e863253755a/The_national_funding_formula_for_schools_and_high_needs_-_2026_to_2027.pdf", note: "Table 3 and the high needs figures." },
    { label: "GOV.UK: Local government finance policy statement 2026-27 to 2028-29", url: "https://www.gov.uk/government/publications/local-government-finance-policy-statement-2026-27-to-2028-29/local-government-finance-policy-statement-2026-27-to-2028-29", note: "Core spending power, the business rates safety net, and the growth figure." },
    { label: "GOV.UK: Public spending statistics, July 2026", url: "https://www.gov.uk/government/statistics/public-spending-statistics-release-july-2026/public-spending-statistics-july-2026", note: "Local government spending on services in 2025-26." },
    { label: "HM Treasury: Statement of funding policy, June 2025", url: "https://assets.publishing.service.gov.uk/media/684859e3d0ca5d7801e4e6f6/Statement_of_Funding_Policy.pdf", note: "How the Barnett formula works, and the worked example in the calculator." },
    { label: "HM Treasury: Block Grant Transparency, October 2025", url: "https://assets.publishing.service.gov.uk/media/68e633dc750fcf90fa6ffef9/Block_Grant_Transparency_Explanatory_Note_October_2025.pdf", note: "The extra funding the devolved governments receive through the formula." },
    { label: "HM Treasury: Spending Review 2025", url: "https://www.gov.uk/government/publications/spending-review-2025-document/spending-review-2025-html", note: "The department budgets for 2025-26 and 2028-29." },
    { label: "Office for Budget Responsibility: a brief guide to the public finances", url: "https://obr.uk/forecasts-in-depth/brief-guides-and-explainers/public-finances/", note: "The welfare and State Pension totals." },
  ],
  checked: "15 December 2026",
};

export default function FundingFlow() {
  return <ExplainerPage {...PAGE} />;
}
