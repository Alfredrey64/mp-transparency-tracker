/** @jsxImportSource react */
import MoneyFlow from "../MoneyFlow";

// Where the money for MPs' staff and offices goes, as a flow: public money in on the left, the five kinds of cost on the right. The figures are IPSA's, read daily
// (data/mpCosts.json). The words about each budget come from IPSA's own pages, named under each one. The flow component calls its amounts "bn"; here they are millions.
const GUIDE = ["IPSA: a guide to MPs’ staffing and business costs", "https://www.theipsa.org.uk/a-guide-to-mps-business-costs"];
const FACTS = ["IPSA: key facts about IPSA", "https://www.theipsa.org.uk/myths-about-mps-business-costs"];
const HOMES = ["IPSA: why do MPs need an accommodation budget?", "https://www.theipsa.org.uk/news/why-do-mps-need-an-accommodation-budget"];
const KINDS = [
  {
    key: "staffing", label: "Staff pay", color: "#2C7DA0", sources: [GUIDE, FACTS],
    what: "Pay for the people who work for MPs, such as caseworkers and researchers.",
    how: ["MPs choose and manage their staff, and IPSA pays the staff directly. It is not money paid to the MP.", "Payroll is published after the year has ended, as one total for each MP."],
  },
  {
    key: "office", label: "Constituency office", color: "#C88A1E", sources: [GUIDE, FACTS],
    what: "The cost of running an office, usually in the MP’s own constituency.",
    how: ["It is where local people can reach their MP and where their cases are worked on.", "Some suppliers, of stationery and computer equipment for instance, send their bills straight to IPSA. Other costs are claimed."],
  },
  {
    key: "accommodation", label: "Work accommodation", color: "#7B5BD6", sources: [HOMES, GUIDE],
    what: "Somewhere to stay for MPs who have to work in two places: their constituency and Westminster.",
    how: ["MPs with seats outside London can rent a second place, stay in hotels up to a nightly limit, or claim the extra running costs of a second home they own.", "IPSA does not pay mortgages or mortgage interest. MPs for London seats do not get this budget."],
  },
  {
    key: "travel", label: "Travel and subsistence", short: "Travel", color: "#3F7D5C", sources: [GUIDE, FACTS],
    what: "Journeys made for parliamentary work, such as between the constituency and Westminster.",
    how: ["Every claim has to be for parliamentary work and give value for money. Some meals and similar costs can be claimed while travelling.", "For security reasons IPSA does not publish the details of individual journeys."],
  },
  {
    key: "other", label: "Other costs", color: "#8A8F98", sources: [GUIDE],
    what: "What IPSA’s spending file lists outside the four main budgets.",
    how: ["It is the smallest line in an ordinary year, and was far larger in the year of the 2024 general election."],
  },
];

export default function CostFlow({ now, before, page }) {
  const say = (v) => `£${v.toLocaleString("en-GB", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}m`;
  const millions = (v) => Math.round(v / 1e4) / 100;
  const kinds = KINDS.filter((k) => now[k.key] > 0);
  const total = millions(kinds.reduce((a, k) => a + now[k.key], 0));
  const file = ["IPSA: annual budgets, costs and claims (Total spend files)", page];
  const changed = (was, is) => ({ title: "Compared with the year before", parts: [[before.year, millions(was)], [now.year, millions(is)]], note: "In the money of each year, not adjusted for inflation." });
  const model = {
    in: [{ key: "public", label: "Public money, paid through IPSA", short: "Public money", amountBn: total, color: "#3D6CB9" }],
    out: kinds.map((k) => ({ key: k.key, label: k.label, shortName: k.short ?? k.label, amountBn: millions(now[k.key]), color: k.color })),
    total,
    household: Math.round((total * 1e6) / 650),
    householdLabel: "For each of the 650 seats",
    units: [["bn", "£ millions"], ["pence", "Out of each £1"], ["household", "For each seat"]],
    period: now.year,
    say,
    howIn: "How it is paid out",
    title: `Where the ${say(total)} went in ${now.year}`,
    intro: "Public money for MPs’ staff, offices, accommodation and travel. The thicker the ribbon, the more money. Press a ribbon or a label to find out what it covers.",
    foot: "MPs’ own salaries are separate and are not in this picture.",
    details: {
      public: {
        what: "Money from taxpayers that IPSA, the Independent Parliamentary Standards Authority, pays out so that MPs can employ staff, run an office and do the job.",
        how: ["IPSA has decided MPs’ pay and what they can claim since 2010. It is independent of Parliament, so MPs do not set these themselves.",
          "Each MP has budgets for each financial year. Staff are paid directly, and other costs are paid to the supplier or paid back to whoever paid first.",
          "A claim must be for parliamentary work, and the MP is responsible for every one. IPSA publishes claims every two months."],
        lists: [{ title: "Where it went", parts: kinds.map((k) => [k.label, millions(now[k.key])]) }, changed(before.total, now.total)],
        sources: [file, FACTS, GUIDE],
      },
      ...Object.fromEntries(kinds.map((k) => [k.key, { what: k.what, how: k.how, lists: [changed(before[k.key], now[k.key])], sources: [file, ...k.sources] }])),
    },
  };
  return <MoneyFlow model={model} />;
}
