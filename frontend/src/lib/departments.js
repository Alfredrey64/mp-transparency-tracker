// What each government department looks after, in everyday words, for the announcement pop-ups on "In the news". Matched on the department's name as GOV.UK writes it.
const ABOUT = [
  [/^prime minister/i, "The Prime Minister’s own office. It sets the government’s priorities and speaks for the government as a whole."],
  [/cabinet office/i, "Supports the Prime Minister and the Cabinet, and runs what cuts across government, such as the Civil Service."],
  [/treasury/i, "Looks after the public money: taxes, spending, borrowing and the Budget."],
  [/home office/i, "Policing, immigration and passports, and protecting the country from serious crime and terrorism."],
  [/justice/i, "Courts, prisons and probation, mainly in England and Wales."],
  [/foreign/i, "Relations with other countries, British embassies, help for Britons abroad and overseas aid."],
  [/defence/i, "The armed forces and the country’s defence."],
  [/health/i, "Health and social care in England, including the NHS."],
  [/education/i, "Schools, colleges, universities and children’s services, mainly in England."],
  [/transport/i, "Roads, railways, buses, flying and shipping, much of it in England."],
  [/environment/i, "Nature, farming, food, water and flooding, mainly in England."],
  [/housing/i, "Housing, planning and local councils in England."],
  [/energy/i, "Energy supply and bills, and cutting greenhouse gas emissions."],
  [/culture|media/i, "Broadcasting, the arts, sport, tourism and much of life online."],
  [/work and pensions/i, "Benefits, the State Pension and help into work."],
  [/business|trade|science/i, "Business, trade with other countries, science and new technology."],
  [/northern ireland|scotland|wales|advocate general/i, "Speaks for that nation inside the UK government and looks after how powers are shared with it."],
  [/attorney general/i, "The government’s chief legal adviser."],
];

export const aboutDepartment = (name) => ABOUT.find(([re]) => re.test(String(name ?? "")))?.[1] ?? null;
