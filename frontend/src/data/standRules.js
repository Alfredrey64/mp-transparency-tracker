// What it takes to stand, for the How to stand page. Each rule was read on 26 December 2026 in the Act or rules linked here. Nothing official
// publishes these as data, so the weekly content check asks for them to be read again when due (scripts/hand-kept.mjs).
import { LIMITS } from "./spendLimits";

const LAW = "https://www.legislation.gov.uk";

export const ROLES = {
  councillor: {
    label: "Councillor",
    title: "Stand for your council",
    line: "Decides local things: bins, roads, planning, care.",
    where: "These are the rules for councils in England. Scotland, Wales and Northern Ireland set their own.",
    must: [
      { id: "age", text: "I am 18 or over" },
      { id: "citizen", text: "I am a British, Irish, EU or Commonwealth citizen", small: "Some EU and Commonwealth citizens do not qualify: it depends on your right to be here." },
      { id: "local", text: "I have at least one local link", small: "On the voting register there, or for the past 12 months you have lived there, worked mainly there, or owned or rented land or premises there." },
    ],
    barred: [
      "Working for that council, in most paid jobs",
      "A prison sentence of three months or more, even suspended, in the last five years",
      "A bankruptcy or debt relief restrictions order",
      "Being on the sex offenders register, or under certain related court orders",
    ],
    barredSource: `${LAW}/ukpga/1972/70/section/80`,
    mustSource: `${LAW}/ukpga/1972/70/section/79`,
    signers: ["Proposer", "Seconder"],
    signersText: "Two people on the voting register for your ward sign your nomination paper.",
    extra: "You also sign a consent form in front of a witness, and give your home address. You can ask for it not to be published.",
    signersSource: `${LAW}/uksi/2006/3304/schedule/2/paragraph/6`,
    deposit: 0,
    depositText: "Standing for a council costs nothing to enter.",
    spend: { fixed: 960, perVoter: 0.08, voters: { min: 1000, max: 20000, step: 500, start: 6000 }, source: `${LAW}/ukpga/1983/2/section/76` },
    job: [
      ["Speak for your ward", "Take up residents' problems and put their case to the council."],
      ["Make decisions", "Vote on the council's budget, services and local plans."],
      ["Check decisions", "Question what the council's leaders have decided."],
    ],
    pay: "Councillors are not paid a salary. In England each council sets one basic allowance, the same for every councillor.",
    paySource: `${LAW}/uksi/2003/1021/regulation/4`,
    guide: ["GOV.UK: Become a councillor", "https://www.gov.uk/become-councillor"],
  },
  mp: {
    label: "MP",
    title: "Stand for Parliament",
    line: "Votes on the laws of the whole UK and questions the government.",
    where: "These rules are the same across the UK.",
    must: [
      { id: "age", text: "I am 18 or over" },
      { id: "citizen", text: "I am a British, Irish or Commonwealth citizen", small: "Some Commonwealth citizens do not qualify: it depends on your right to be here." },
      { id: "job", text: "I do not hold a job that bars MPs", small: "Civil servants, police officers, members of the regular armed forces and many judges have to leave first." },
    ],
    barred: [
      "Being a civil servant, police officer or member of the regular armed forces",
      "Holding certain judicial and public offices",
      "Serving a prison sentence of more than a year",
      "Sitting in a parliament outside the Commonwealth, other than Ireland's",
    ],
    barredSource: `${LAW}/ukpga/1975/24/section/1`,
    mustSource: `${LAW}/ukpga/2006/22/section/17`,
    signers: ["Proposer", "Seconder", ...Array(8).fill("Supporter")],
    signersText: "Ten people on the voting register for the seat sign your nomination paper. You do not have to live there yourself.",
    extra: "You stand for a registered party that has agreed to it, or as an Independent.",
    signersSource: `${LAW}/ukpga/1983/2/schedule/1/paragraph/7`,
    deposit: 500,
    depositText: "You pay £500 when you hand in your papers. You get it back if you win more than 5% of the votes.",
    depositSource: `${LAW}/ukpga/1983/2/schedule/1/paragraph/53`,
    spend: { fixed: LIMITS.candidateFixed, perVoter: LIMITS.perVoter.county, borough: LIMITS.perVoter.borough, voters: { min: 50000, max: 100000, step: 1000, start: 72000 }, source: `${LAW}/ukpga/1983/2/section/76` },
    job: [
      ["Speak for your seat", "Help constituents and raise their concerns, whoever they voted for."],
      ["Make law", "Debate, amend and vote on bills."],
      ["Hold ministers to account", "Ask questions and sit on committees."],
    ],
    guide: ["GOV.UK: Types of election", "https://www.gov.uk/elections-in-the-uk"],
  },
};

// Council election days, counted back in working days (Local Elections (Principal Areas) Rules 2006, Schedule 2, rule 1).
export const COUNCIL_DATES = [
  { label: "The election is announced", days: 25 },
  { label: "Your papers must be in, by 4pm", days: 19 },
];
export const DATES_SOURCE = `${LAW}/uksi/2006/3304/schedule/2/paragraph/1`;
// Days after the result to send in what you spent (Representation of the People Act 1983, section 81).
export const RETURN_DAYS = 35;
export const RETURN_SOURCE = `${LAW}/ukpga/1983/2/section/81`;

export const spendLimit = (spend, voters, borough = false) => spend.fixed + (borough && spend.borough ? spend.borough : spend.perVoter) * voters;
// The deposit is lost unless a candidate polls more than one twentieth of the votes.
export const depositReturned = (percent) => percent > 5;
