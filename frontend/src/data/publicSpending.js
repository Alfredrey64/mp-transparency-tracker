// How the UK public sector plans to raise and spend money in 2026-27. Shared by the Where it goes page, the pay calculator and the budget game.
// Spending, total receipts, income tax with National Insurance and VAT are from the OBR's "brief guide to the public finances" (October 2026 forecast); the other taxes are
// from the OBR's Economic and fiscal outlook, October 2026 (checked 22 December 2026). This is a curated snapshot of headline totals, not a live feed: it needs updating by
// hand whenever a new Budget or Spending Review resets these numbers.
// "Other departmental spending", "Other annually managed expenditure" and "All other taxes and income" are our own arithmetic remainders (total minus the named lines),
// not individually published lines. The "breakdown" bullets and "didYouKnow" lines are qualitative context, not additional precise figures.
export const YEAR = "2026-27";
export const TOTAL_BN = 1449;
export const PER_HOUSEHOLD = 50000;
export const RECEIPTS_BN = 1316;
export const BORROWING_BN = 133;

// Where the money comes from. The named lines, the remainder and borrowing add up to TOTAL_BN.
const NAMED = [
  { key: "incomeNi", label: "Income tax and National Insurance", short: "Income tax and NI", amountBn: 580, color: "#2F5FA8" },
  { key: "vat", label: "VAT", short: "VAT", amountBn: 186, color: "#7B4FA6" },
  { key: "corporation", label: "Corporation tax (onshore)", short: "Corporation tax", amountBn: 107, color: "#1F7A66" },
  { key: "council", label: "Council tax", short: "Council tax", amountBn: 54, color: "#A8503A" },
  { key: "rates", label: "Business rates", short: "Business rates", amountBn: 35, color: "#8A6D3B" },
  { key: "cgt", label: "Capital gains tax", short: "Capital gains tax", amountBn: 26, color: "#3C6E8F" },
  { key: "fuel", label: "Fuel duty", short: "Fuel duty", amountBn: 24, color: "#B07C14" },
];
export const MONEY_IN = [
  ...NAMED,
  { key: "otherIn", label: "All other taxes and income", short: "Other taxes and income", amountBn: RECEIPTS_BN - NAMED.reduce((n, s) => n + s.amountBn, 0), color: "#6B7A8F" },
  { key: "borrowing", label: "Borrowing", short: "Borrowing", amountBn: BORROWING_BN, color: "#4B4F58" },
];

export const CATEGORIES = [
  {
    key: "welfare",
    label: "Welfare & Pensions",
    amountBn: 353,
    color: "#B0473E",
    summary: "The single biggest slice of the budget, benefits and pensions paid directly to individuals.",
    detail:
      "Spending on pensioners, the State Pension above all, is £170bn of this. Universal Credit and the older benefits it is replacing are £97bn, and other welfare £86bn.",
    breakdown: ["Pensioner spending: £170bn", "Universal Credit and legacy benefits: £97bn", "Other welfare: £86bn"],
    didYouKnow: "Bigger than the entire Health budget, welfare and pensions alone account for roughly a quarter of everything the government spends.",
  },
  {
    key: "health",
    label: "Health",
    amountBn: 212,
    color: "#2F6F4E",
    summary: "Day-to-day running costs for the NHS and the rest of the health budget.",
    detail:
      "The large majority goes to NHS England, hospitals, GPs, mental health services, and community care. Building new hospitals counts separately, as capital investment.",
    breakdown: ["NHS England, hospitals, GPs, mental health, community care", "Public health and health protection", "Department of Health & Social Care running costs"],
    didYouKnow: "Health spending has roughly doubled in cash terms over the past 15 years, driven by an ageing population and rising treatment costs.",
  },
  {
    key: "otherAme",
    label: "Other Annually Managed Spending",
    amountBn: 246,
    color: "#8A6D3B",
    summary: "Demand-led spending that isn't fixed in advance, outside welfare and debt interest.",
    detail:
      "Mostly money councils raise and spend themselves, the wear and tear on public assets, VAT paid back to public bodies and a number of smaller items that move with need rather than a fixed departmental budget.",
    breakdown: ["Spending councils pay for themselves", "Wear and tear on public assets (depreciation)", "VAT paid back to public bodies, pension schemes, environmental levies and smaller items"],
    didYouKnow: "Unlike departmental budgets, this spending isn't capped in advance. It's forecast, and can rise or fall depending on demand.",
  },
  {
    key: "otherDept",
    label: "Other Departmental Spending",
    amountBn: 206,
    color: "#3C6E8F",
    summary: "Day-to-day running costs for every department other than health, education and defence.",
    detail:
      "Policing, courts and prisons, local government funding, the Home Office, diplomacy and international aid, and every other department's staff and running costs.",
    breakdown: ["Home Office, policing and borders", "Ministry of Justice, courts and prisons", "Local government funding", "Foreign, Commonwealth & Development Office"],
    didYouKnow: "This one catch-all category is actually bigger than the entire Education or Defence budgets: a reminder of just how many departments share it.",
  },
  {
    key: "capital",
    label: "Capital Investment",
    amountBn: 171,
    color: "#6B5B95",
    summary: "Money spent building or buying things, rather than running services day to day.",
    detail:
      "New roads, hospitals, schools and military equipment, plus loans such as student finance. This is the budget for assets that last for years, not this year's running costs.",
    breakdown: ["Transport infrastructure, roads and rail", "New NHS and school buildings", "Student loans", "Defence equipment procurement"],
    didYouKnow: "Capital spending is usually the easiest budget to cut in a squeeze, and the easiest to regret cutting, since the cost shows up years later in worn-out infrastructure.",
  },
  {
    key: "debt",
    label: "Debt Interest",
    amountBn: 124,
    color: "#7A7A7A",
    summary: "Interest paid on the government's accumulated borrowing.",
    detail:
      "Not a public service. This is the cost of past deficits. It moves with interest rates and the size of the national debt, not with any policy choice about services.",
    breakdown: ["Interest on government bonds (gilts)", "A meaningful share is index-linked, so it moves directly with inflation"],
    didYouKnow: "Debt interest now costs more than the entire Education budget: a legacy of borrowing since the 2008 financial crisis and the pandemic.",
  },
  {
    key: "education",
    label: "Education",
    amountBn: 95,
    color: "#B08A2E",
    summary: "Day-to-day running costs for schools, colleges and universities.",
    detail:
      "Covers teaching and running costs across the education system. New school buildings count separately, as capital investment.",
    breakdown: ["Schools", "Further education and skills", "Higher education, net of loan write-offs"],
    didYouKnow: "Only around 7p in every £1 the government spends goes on education.",
  },
  {
    key: "defence",
    label: "Defence",
    amountBn: 42,
    color: "#4A5A6A",
    summary: "Day-to-day running costs of the armed forces.",
    detail:
      "Salaries, training and maintaining existing equipment. Buying new equipment (ships, jets, vehicles) is largely capital spending, counted separately.",
    breakdown: ["Armed forces personnel and training", "Running and maintaining existing equipment", "New equipment is counted separately, as capital spending"],
    didYouKnow: "The government has committed to raising defence spending as a share of national income over the coming years.",
  },
];
