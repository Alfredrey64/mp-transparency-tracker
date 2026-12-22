// What each ribbon of the money diagram (components/MoneyFlow.jsx) stands for, shown when it is pressed. The words come from the pages named under each entry, fetched 22 December 2026.
// The £bn lists are copied from the Office for Budget Responsibility's October 2026 forecast (tables 5.5, A.5 and A.7) and HM Treasury's Spending Review 2025 (tables 5.3, 5.4, 5.7
// and 5.14), so they belong to that Budget: a test holds them to the totals in publicSpending.js. Tax rates are not typed here. They are read from taxSeries.json by key, so a
// change the site records shows up by itself.

const OBR = "https://obr.uk/forecasts-in-depth";
const EFO = ["OBR: Economic and fiscal outlook, October 2026", "https://obr.uk/efo/economic-and-fiscal-outlook-october-2026/"];
const GUIDE = ["OBR: A brief guide to the public finances", `${OBR}/brief-guides-and-explainers/public-finances/`];
const SR = ["HM Treasury: Spending Review 2025", "https://www.gov.uk/government/publications/spending-review-2025-document/spending-review-2025-html"];
const tax = (name, slug) => [`OBR: ${name}`, `${OBR}/tax-by-tax-spend-by-spend/${slug}/`];
const SR_NOTE = "Plans set in June 2025. They count a little differently from the picture, so they do not add up to exactly the same figure.";

export const DETAILS = {
  incomeNi: {
    what: "Two taxes on what people earn. Income tax is charged on wages, pensions, self-employed profits, savings interest, rent and dividends. National Insurance is charged on earnings only, and employers pay it too.",
    how: [
      "Most employees never send anything themselves. Their employer works out both taxes and passes them to HMRC before paying wages. This is called Pay As You Earn, or PAYE.",
      "The self-employed and some others work it out on a Self Assessment tax return, usually paying the January after the tax year ends.",
    ],
    rates: [
      ["Income you can have before paying income tax", "incomeTax.allowance", "gbp"],
      ["Basic rate of income tax", "incomeTax.basic", "pct"],
      ["Higher rate", "bands.higherRate", "pct"],
      ["Higher rate starts at", "incomeTax.higherStarts", "gbp"],
      ["Top rate", "incomeTax.top", "pct"],
      ["Top rate starts at", "incomeTax.topStarts", "gbp"],
      ["National Insurance for employees", "ni.employee", "pct"],
      ["Employees, on pay above the upper limit", "ni.employeeAbove", "pct"],
      ["National Insurance paid by employers", "ni.employer", "pct"],
      ["National Insurance for the self-employed", "ni.selfEmployed", "pct"],
    ],
    ratesNote: "England, Wales and Northern Ireland. Scotland sets its own income tax rates.",
    lists: [{ parts: [["Income tax taken from pay (PAYE)", 302.5], ["Income tax through Self Assessment", 63.4], ["National Insurance", 214.2]] }],
    link: ["/taxRates/pay", "See what you would pay on your own salary"],
    sources: [tax("Income tax", "income-tax"), tax("National Insurance contributions", "national-insurance-contributions-nics"), EFO],
  },
  vat: {
    what: "A tax added to the price of most things people buy.",
    how: [
      "Shops and other businesses include it in their prices and send it to HMRC. It is charged on the value each business adds along the way, so the same value is not taxed twice.",
      "Most food and children’s clothes have no VAT. Some things, such as postage stamps and financial services, are exempt. A lower rate covers a few goods, such as children’s car seats.",
    ],
    rates: [["Standard rate", "vat.standard", "pct"], ["Home gas and heating", "vat.gas", "pct"], ["Home electricity", "vat.electricity", "pct"]],
    lists: [],
    sources: [tax("VAT", "vat"), ["GOV.UK: VAT rates", "https://www.gov.uk/vat-rates"]],
  },
  corporation: {
    what: "A tax on the profits of companies and some other organisations, after their running costs and allowances, such as for investment, are taken off.",
    how: ["Companies work out their own profit and tax on a Company Tax Return and pay HMRC. Oil and gas firms also pay under separate rules, counted here with the other taxes."],
    rates: [["Main rate, on profits over £250,000", "corp.main", "pct"], ["Small profits rate, on £50,000 or less", "corp.small", "pct"]],
    ratesNote: "Profits in between get a sliding relief.",
    lists: [],
    sources: [tax("Onshore corporation tax", "onshore-corporation-tax"), ["GOV.UK: Corporation Tax rates", "https://www.gov.uk/corporation-tax-rates"]],
  },
  council: {
    what: "A yearly bill on homes, which pays towards local services.",
    how: [
      "Your council sends the bill. Each home is in a band from A to H, set by what it was worth on 1 April 1991 (2003 in Wales), and each council sets its own charge.",
      "There are discounts, such as for living alone, and help for people on low incomes. It pays for about a quarter of what councils spend day to day.",
    ],
    rates: [["Average Band D bill in England, a year", "councilTax.bandD", "gbp"]],
    lists: [],
    link: ["/councils", "Look up your council"],
    sources: [tax("Council tax", "council-tax"), ["GOV.UK: How Council Tax works", "https://www.gov.uk/council-tax"]],
  },
  rates: {
    what: "A yearly tax on shops, offices, pubs, warehouses, factories and other buildings that are not homes.",
    how: [
      "The council sends the bill in February or March. It is the property’s “rateable value”, based on what it could be rented for, multiplied by a figure the government sets.",
      "Some businesses get relief that lowers the bill.",
    ],
    rates: [
      ["Small business, per £1 of rateable value", "rates.small", "p"],
      ["Standard, per £1", "rates.standard", "p"],
      ["Small shops, hospitality and leisure", "rates.rhlSmall", "p"],
      ["Larger shops, hospitality and leisure", "rates.rhlStandard", "p"],
      ["Rateable value of £500,000 or more", "rates.highValue", "p"],
    ],
    ratesNote: "England only. Scotland, Wales and Northern Ireland set their own.",
    lists: [],
    sources: [["GOV.UK: Introduction to business rates", "https://www.gov.uk/introduction-to-business-rates"], ["GOV.UK: Estimate your business rates", "https://www.gov.uk/calculate-your-business-rates"]],
  },
  cgt: {
    what: "A tax on the profit made when something that has gone up in value is sold or given away, such as shares or a second home. Your main home is usually exempt.",
    how: ["People report the gain and pay HMRC, through Self Assessment or, for a home, through an online property account. Companies pay corporation tax on their gains instead."],
    rates: [
      ["Gains you can make each year before paying", "cgt.aea", "gbp"],
      ["Basic-rate taxpayers", "cgt.basic", "pct"],
      ["Higher-rate taxpayers", "cgt.higher", "pct"],
      ["Selling your own business (lifetime limit £1m)", "cgt.badr", "pct"],
    ],
    lists: [],
    sources: [tax("Capital gains tax", "capital-gains-tax"), ["GOV.UK: Capital Gains Tax", "https://www.gov.uk/capital-gains-tax"]],
  },
  fuel: {
    what: "A tax on petrol, diesel and other fuels used in vehicles or for heating.",
    how: ["It is a fixed number of pence on each litre, already inside the price at the pump. VAT is then charged on top of the fuel and the duty together."],
    rates: [["Petrol, per litre", "fuel.petrol", "litre"], ["Diesel, per litre", "fuel.diesel", "litre"]],
    lists: [],
    sources: [tax("Fuel duties", "fuel-duties"), ["GOV.UK: Tax on shopping and services", "https://www.gov.uk/tax-on-shopping/fuel-duty"]],
  },
  otherIn: {
    what: "Everything else: many smaller taxes, and some money that is not tax at all.",
    how: ["The largest line, “gross operating surplus”, is mostly an accounting entry for the wear and tear on public assets. Nobody pays it: the same amount is counted again in spending."],
    rates: [],
    lists: [{ parts: [
      ["Gross operating surplus", 86.3], ["Interest and dividends received", 43.6], ["VAT refunded between public bodies", 31.3], ["Stamp duty and other taxes on buying property", 16.5],
      ["Environmental levies", 14.3], ["Alcohol duty", 12.8], ["Vehicle excise duty (car tax)", 9.4], ["Insurance premium tax", 9.2], ["Inheritance tax", 9.1], ["Tobacco duty", 7.4],
      ["Everything else, including air passenger duty", 64.3],
    ] }],
    link: ["/taxRates", "See the rate of each tax"],
    sources: [EFO],
  },
  borrowing: {
    what: "The gap between what the public sector spends and what it collects in the same year. It is also called the deficit.",
    how: [
      "The government borrows by selling bonds, known as gilts, and takes in savings through National Savings and Investments (NS&I). It pays interest on both.",
      "What is borrowed this year adds to the debt, and the interest on the debt appears on the other side of the picture.",
    ],
    rates: [],
    lists: [{ parts: [["To cover day-to-day costs", 41], ["To pay for investment", 92]] }],
    sources: [GUIDE, EFO],
  },
  welfare: {
    what: "Money paid to people, not spent running a service: the State Pension and benefits.",
    how: [
      "Whoever qualifies is paid, so the total is a forecast and not a fixed budget.",
      "The State Pension rises each April by the highest of prices, average earnings or 2.5%, known as the triple lock. The government has announced a changed version from April 2030.",
    ],
    rates: [],
    lists: [{ parts: [
      ["Pensioners", 169.8, "State Pension, Pension Credit, pensioners’ housing benefit and Winter Fuel Payment"],
      ["Universal Credit and the benefits it replaces", 96.9, "For people on low incomes or out of work, including help with rent, children and ill health"],
      ["Disability benefits", 50.2, "Personal Independence Payment, Disability Living Allowance and Attendance Allowance, towards the extra costs of disability"],
      ["Child Benefit", 13.7, "A payment for each child in a family"],
      ["Everything else", 22.0, "Including social security in Northern Ireland"],
    ] }],
    sources: [EFO, GUIDE, tax("Universal credit", "welfare-spending-universal-credit"), tax("Disability benefits", "welfare-spending-disability-benefits")],
  },
  health: {
    what: "The day-to-day cost of the health service in England. New hospitals and equipment are counted in Investment.",
    how: [
      "The Treasury sets the Department of Health and Social Care a budget for several years, and most of it goes on to the NHS in England.",
      "Scotland, Wales and Northern Ireland pay for their own health services out of their grants, counted in Other departments.",
    ],
    rates: [],
    lists: [{ title: "Plans for 2026-27", parts: [["NHS England", 204.9], ["The rest of the department", 6.1]], note: SR_NOTE }],
    link: ["/nhs", "How the NHS is doing"],
    sources: [SR, GUIDE],
  },
  otherAme: {
    what: "Spending that is not planned department by department in advance, apart from welfare and debt interest. Much of it is money councils raise and spend themselves, and accounting entries.",
    how: [
      "It is forecast, not fixed, and rises or falls with what actually happens.",
      "Public service pensions, for NHS staff, teachers, the armed forces and civil servants, barely show here: the figure is what is paid out after taking off what members and employers pay in.",
    ],
    rates: [],
    lists: [{ parts: [
      ["Spending councils pay for themselves", 81.5], ["Wear and tear on public assets (depreciation)", 69.5], ["VAT paid back to public bodies", 27.0], ["Funded public sector pension schemes", 18.8],
      ["Environmental levies", 17.6], ["Company and other tax credits", 11.6], ["Scottish Government’s own demand-led spending", 8.0], ["BBC", 4.4], ["Everything else, after sums taken off", 8.0],
    ] }],
    sources: [EFO, tax("Public service pension payments", "public-service-pension-payments-net")],
  },
  otherDept: {
    what: "The day-to-day costs of every department other than health, education and defence: police, courts, prisons, transport, diplomacy and more.",
    how: [
      "The Treasury gives each department a budget for several years at a Spending Review.",
      "A large part is the grants to Scotland, Wales and Northern Ireland, which pay for their own health services, schools and much else.",
    ],
    rates: [],
    lists: [{ title: "Largest plans for 2026-27", parts: [
      ["Scottish Government", 42.7], ["Home Office, including police grants and borders", 20.9], ["Welsh Government", 18.4], ["Northern Ireland Executive", 16.3], ["Local government in England", 15.4],
      ["Justice: courts, prisons and probation", 12.6], ["Work and Pensions (running costs, not benefits)", 10.8], ["Transport", 8.1], ["Foreign Office, including aid", 6.6], ["HM Revenue and Customs", 6.4],
      ["Environment, Food and Rural Affairs", 4.8],
    ], note: SR_NOTE }],
    sources: [SR],
  },
  capital: {
    what: "Money for things that last, such as roads, railways, hospitals, schools and military equipment, and some loans.",
    how: [
      "Departments get a separate investment budget for several years, which cannot simply be spent on running costs.",
      "Councils and public corporations, such as Transport for London, invest some too.",
    ],
    rates: [],
    lists: [
      { title: "Who does the investing", parts: [["Government departments", 127.7], ["Public corporations", 16.9], ["Councils, from their own funds", 10.8], ["Student loans", 1.4], ["Everything else", 13.9]] },
      { title: "Largest department plans for 2026-27", parts: [
        ["Defence", 25.9], ["Transport, without HS2", 17.0], ["Science, Innovation and Technology", 15.1], ["Health and Social Care", 14.0], ["Housing and Communities", 9.8], ["Education", 8.3],
        ["Energy, without Sizewell C", 8.0], ["HS2", 7.1], ["Scottish Government", 7.1],
      ], note: SR_NOTE },
    ],
    sources: [GUIDE, EFO, SR],
  },
  debt: {
    what: "Interest on money borrowed over many years. It pays for no service.",
    how: [
      "Much of it goes to holders of government bonds (gilts). Some gilts are tied to inflation, so they cost more when prices rise faster.",
      "It also covers interest to NS&I savers, and interest the Bank of England pays on money it created to buy bonds, known as quantitative easing.",
    ],
    rates: [],
    lists: [],
    sources: [GUIDE, tax("Debt interest", "debt-interest-central-government-net")],
  },
  education: {
    what: "The day-to-day cost of education in England, mostly schools. New school buildings are counted in Investment.",
    how: [
      "The Treasury sets the Department for Education a budget for several years. Most of it is the core budget for schools.",
      "Scotland, Wales and Northern Ireland pay for their own schools out of their grants, counted in Other departments.",
    ],
    rates: [],
    lists: [{ title: "Plans for 2026-27", parts: [["Core schools budget", 67.0], ["The rest of the department", 31.3]], note: SR_NOTE }],
    link: ["/education", "How schools are doing"],
    sources: [SR, GUIDE],
  },
  defence: {
    what: "The day-to-day cost of the armed forces: pay, training and keeping equipment running. It is UK-wide.",
    how: [
      "The Treasury sets the Ministry of Defence a budget for several years.",
      "Buying ships, aircraft and vehicles is mostly counted in Investment: the plan for 2026-27 has £25.9bn of that on top.",
    ],
    rates: [],
    lists: [],
    link: ["/defence", "Defence in more detail"],
    sources: [SR, GUIDE],
  },
};
