/** @jsxImportSource react */
import ExplainerPage from "../story/ExplainerPage";
import Loading from "../Loading";
import { LoadFailedNote } from "../LoadFailedNote";
import { IconCoin } from "../icons";
import MoneyArt from "../story/MoneyArt";
import MoneyTop from "../story/MoneyTop";
import CostYears from "../story/CostYears";
import DonutShare from "../story/DonutShare";
import { useDataFile } from "../../lib/useDataFile";
import { mpCosts, secondJobs } from "../../lib/dataFiles";
import { dateLong } from "../../lib/upcoming";
import { MP_SALARY } from "../../data/referenceFigures";
import "../../mpmoney.css";

// What it costs to have 650 MPs and what some of them earn outside Parliament, from two official sources and nothing else:
//   - IPSA's "Total spend" files (data/mpCosts.json, fetch-mp-costs.js, read each day): what MPs spent against their staffing, office, accommodation and travel budgets, by year.
//   - The Register of Members' Financial Interests (data/secondJobs.json, fetch-second-jobs.js, summed each day from the interests the site already holds): one-off payments received in the
//     last 12 months and ongoing paid jobs, as MPs declared them.
// MPs' basic salary is IPSA's published figure (data/referenceFigures.js). The page does not cover what the Commons and Lords cost to run, which neither source reports.

const HEAD = {
  kicker: "How MPs behave",
  title: "What MPs cost and earn",
  subtitle: "What the 650 MPs spent on staff and offices, what they are paid, and the outside payments some of them declare. Every figure is from IPSA or the Register of Members' Financial Interests.",
  icon: IconCoin,
  look: "ledger",
  narrow: true,
};

const n = (v) => Number(v ?? 0).toLocaleString("en-GB");
const m1 = (v) => `£${(v / 1e6).toLocaleString("en-GB", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}m`;
// Totals under a million are shown in whole pounds, so a £60,000 total does not read as £0.1m.
const money = (v) => (v >= 1e6 ? m1(v) : `£${Math.round(v).toLocaleString("en-GB")}`);
const k0 = (v) => `£${Math.round(v / 1000).toLocaleString("en-GB")},000`;
const pc = (a, b) => `${Math.round((a / b) * 100)}%`;
const PARTS = [
  ["staffing", "Staff pay", "#2C7DA0"],
  ["office", "Constituency office", "#C88A1E"],
  ["accommodation", "Work accommodation", "#7B5BD6"],
  ["travel", "Travel and subsistence", "#3F7D5C"],
  ["other", "Other costs", "#8A8F98"],
];

// One seat's year: the basic salary, then each kind of cost shared over the 650 seats (the same sharing the page's "about £310,000 for each seat" uses). On a dark picture, so lighter colours.
const ABOUT = {
  staffing: "Pay for the people MPs hire to work for them. MPs choose their staff; IPSA pays them.",
  office: "The constituency office budget.",
  accommodation: "The budget for work accommodation.",
  travel: "Travel and subsistence for parliamentary work.",
  other: "The other categories in IPSA's Total spend file.",
};
const SLIP = [["staffing", "Staff pay", "#6FB1FF"], ["office", "Constituency office", "#F0B14F"], ["accommodation", "Work accommodation", "#B49CFF"], ["travel", "Travel and subsistence", "#7FD3A6"], ["other", "Other costs", "#9AA6B8"]];
const perSeat = (now) => [{ label: "Basic salary", value: MP_SALARY.value, colour: "#FFD76A" }, ...SLIP.filter(([key]) => now[key] > 0).map(([key, label, colour]) => ({ label, value: now[key] / 650, colour }))];

function build(costs, jobs) {
  const [now, before] = costs.years;
  const parts = PARTS.filter(([k]) => now[k] > 0 || before[k] > 0);
  const salaryBill = 650 * MP_SALARY.value;
  const top5 = jobs.top.slice(0, 5).reduce((a, r) => a + r.total, 0);
  const parties = jobs.byParty.filter((p) => p.mps >= 8);
  const chapters = [
    {
      title: "What the offices and staff cost",
      lede: `MPs spent ${m1(now.total)} on staff, offices, accommodation and travel in ${now.year}. Most of it pays the people who work for them.`,
      colour: "#2C7DA0",
      blocks: [
        { facts: [
          { label: `Spent in ${now.year}`, value: m1(now.total), note: `About ${k0(now.total / 650)} for each of the 650 seats, from IPSA's Total spend file.` },
          { label: "Staff pay", value: pc(now.staffing, now.total), note: `${m1(now.staffing)} of it. MPs hire their staff; IPSA pays them.` },
          { label: "Year before", value: m1(before.total), note: `${before.year}, the year of the 2024 general election, when 350 MPs left and IPSA supported 2,023 of their staff.` },
        ] },
        { node: <DonutShare
          title={`Where the ${m1(now.total)} went in ${now.year}`}
          items={parts.map(([k, label, colour]) => ({ key: k, label, value: now[k], colour, about: ABOUT[k] }))}
          total={parts.reduce((a, [k]) => a + now[k], 0)}
          format={m1}
          centre={`Spent in ${String(now.year).replace(/-/g, "\u2011")}`}
          aria={`What MPs spent in ${now.year}, by kind of cost: ${parts.map(([k, label]) => `${label} ${m1(now[k])}`).join(", ")}`}
          note={`What MPs spent in ${now.year}, by kind of cost, from IPSA's Total spend file.`}
        /> },
        { node: <CostYears beforeName={before.year} afterName={now.year} items={parts.map(([k, label, colour]) => ({ label, colour, before: before[k], after: now[k], beforeText: m1(before[k]), afterText: m1(now[k]) }))} note={`Spending by kind of cost in the last two years. ${before.year} was a general election year, and the costs that followed the election were published with that year's figures.`} /> },
        { note: `IPSA's own report for ${now.year} puts staff pay at 78% of the funding it provided; the file above gives ${pc(now.staffing, now.total)}. They measure slightly differently, and both are IPSA's. This is what MPs spent against their budgets: it is not what MPs are paid, and it does not include the cost of running the Commons and the Lords.` },
      ],
    },
    {
      title: "What MPs are paid",
      lede: `An MP's basic salary is ${`£${n(MP_SALARY.value)}`} a year from 1 April 2026. IPSA decides it, not MPs.`,
      colour: "#B7791F",
      blocks: [
        { facts: [
          { label: "Basic salary", value: `£${n(MP_SALARY.value)}`, note: "IPSA's decision for 2026-27." },
          { label: "Salaries for 650 MPs", value: m1(salaryBill), note: "650 times the basic salary, before employer pension and National Insurance." },
        ] },
        { note: "Salary is separate from the staff and office money above, which IPSA says cannot top up an MP's pay. What an MP earns outside Parliament is shown next." },
      ],
    },
    {
      title: "Outside work and payments",
      lede: `${n(jobs.anyOutside)} of ${n(jobs.mps)} MPs have declared a one-off payment in the last 12 months or an ongoing paid job.`,
      colour: "#7B5BD6",
      blocks: [
        { facts: [
          { label: "One-off payments", value: m1(jobs.adHoc.total), note: `${n(jobs.adHoc.payments)} payments to ${n(jobs.adHoc.mps)} MPs, received between ${dateLong(jobs.from)} and ${dateLong(jobs.to)}.` },
          { label: "Middle MP who was paid", value: `£${n(jobs.adHoc.median)}`, note: "Half of the MPs with a payment received more than this in total, half less." },
          { label: "Ongoing paid jobs", value: n(jobs.ongoing.mps), note: "MPs with a standing paid job or agreement. The register does not give a comparable amount for these, so they are counted, not added up." },
        ] },
        { node: (
          <figure className="mm-conc">
            <figcaption><strong>The money is very uneven.</strong> The five MPs with the largest totals received {m1(top5)}, which is {pc(top5, jobs.adHoc.total)} of all the one-off payments declared.</figcaption>
            <div className="mm-conc-bar" role="img" aria-label={`The five largest totals: ${jobs.top.slice(0, 5).map((r) => `${r.name} ${money(r.total)}`).join(", ")}. Everyone else: ${money(jobs.adHoc.total - top5)}.`}>
              {jobs.top.slice(0, 5).map((r) => <i key={r.id} style={{ flexGrow: r.total, "--pc": `#${r.colour ?? "7B5BD6"}` }} title={`${r.name}: ${money(r.total)}`} />)}
              <i className="rest" style={{ flexGrow: Math.max(0, jobs.adHoc.total - top5) }} title={`The other ${jobs.adHoc.mps - 5} MPs: ${money(jobs.adHoc.total - top5)}`} />
            </div>
            <p className="mm-conc-key"><span><b>{jobs.top.slice(0, 5).map((r) => r.name.replace(/^(Sir|Dame|Dr|Ms|Mr|Mrs|Rt Hon|Lord|Lady) /, "").split(" ").slice(-1)[0]).join(", ")}</b> {pc(top5, jobs.adHoc.total)}</span><span>The other {jobs.adHoc.mps - 5} MPs who were paid <b>{pc(jobs.adHoc.total - top5, jobs.adHoc.total)}</b></span></p>
          </figure>
        ) },
        ...(parties.length ? [{ bars: { items: parties.map((p) => ({ label: p.party, value: Math.round((p.withOutside / p.mps) * 100), text: `${p.withOutside} of ${p.mps}`, colour: `#${p.colour ?? "7B5BD6"}` })), max: 100, note: "MPs who declared a one-off payment or an ongoing paid job, by party (parties with eight or more MPs). The bar shows the share of the party's MPs." } }] : []),
        { node: (
          <div className="mm-top">
            <h3 className="mm-h">The 15 MPs with the largest one-off payments declared</h3>
            <MoneyTop rows={jobs.top} />
          </div>
        ) },
        { note: "A payment is money received, not profit: costs and tax come out of it. Declaring a payment is what the rules require and is not wrongdoing. Payments below the registration threshold, or not yet registered, are not here." },
      ],
    },
    {
      title: "Where to look next",
      lede: "The same registers sit behind other pages on this site.",
      colour: "#3F7D5C",
      blocks: [
        { text: [<>See <a href="#/rankings">the MP league tables</a> for expenses and earnings side by side with voting, <a href="#/list">gifts, jobs and donations</a> for everything each MP has declared, and <a href="#/standards">conduct and standards</a> for when the rules were broken.</>] },
      ],
    },
  ];
  return { chapters };
}

export default function MpMoney() {
  const c = useDataFile(mpCosts);
  const j = useDataFile(secondJobs);
  const costs = c.data;
  const jobs = j.data;
  const ok = costs?.years?.length >= 2 && jobs?.top;
  if (!ok) return <ExplainerPage {...HEAD} chapters={[]} lead={c.failed || j.failed ? <LoadFailedNote item="the MP costs and earnings figures" /> : <Loading />} />;
  const [now] = costs.years;
  return (
    <ExplainerPage
      {...HEAD}
      lead={<MoneyArt mps={jobs.mps} anyOutside={jobs.anyOutside} byParty={jobs.byParty} members={jobs.members} total={now.total + 650 * MP_SALARY.value} perSeat={perSeat(now)} />}
      why={{ colour: "#2C7DA0", text: "MPs are paid by the public and supported by public money, and many are allowed other paid work. The two official registers say how much, so anyone can check rather than guess." }}
      {...build(costs, jobs)}
      sources={[
        { label: "IPSA, Annual budgets, costs and claims (Total spend files)", url: costs.page, note: `The spending in each file, added up by this site. Last read ${dateLong(costs.builtAt)}.` },
        { label: "IPSA, annual funding figures for MPs' parliamentary duties, 2025-26", url: "https://www.theipsa.org.uk/news/press-releases/ipsa-publishes-annual-funding-figures-for-mps-parliamentary-duties", note: "IPSA's own account of the year, published 19 November 2026." },
        { label: "IPSA, Supporting democracy: understanding our 2024-25 data", url: "https://www.theipsa.org.uk/news/supporting-democracy-understanding-our-2024-25-data", note: "The 350 MPs and 2,023 staff who left after the 2024 general election." },
        { label: MP_SALARY.source, url: MP_SALARY.url, note: "The basic salary." },
        { label: "Register of Members' Financial Interests", url: "https://www.parliament.uk/mps-lords-and-offices/standards-and-financial-interests/parliamentary-commissioner-for-standards/registers-of-interests/register-of-members-financial-interests/", note: "Category 1, Employment and earnings: the one-off payments and ongoing paid jobs MPs declare." },
      ]}
    />
  );
}
