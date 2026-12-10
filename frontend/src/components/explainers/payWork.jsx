/** @jsxImportSource react */
import ExplainerPage from "../story/ExplainerPage";
import Loading from "../Loading";
import LineChart from "../LineChart";
import { LoadFailedNote } from "../MpCards";
import { IconBriefcase } from "../icons";
import { useDataFile } from "../../lib/useDataFile";
import { payWork } from "../../lib/dataFiles";
import { yearTicks } from "../../lib/onsChart";
import { trendLines, yearOnYear, ratesNow, mainRates, mainRise, peopleText, pctText, money, quarterX } from "../../lib/payWorkView";

// Pay and insecure work: the legal minimum hourly pay, and how many people work on zero-hours contracts. The figures are data/payWork.json, rebuilt each day by fetch-payWork.js
// from GOV.UK's minimum wage rates page and the Office for National Statistics' workbook EMP17 (Labour Force Survey). The wording about the law is hand-kept: it comes from GOV.UK's
// zero-hours guidance for employers and its Employment Rights Act roadmap (both read on 10 December 2026), which say the new zero-hours measures are not yet in force and are expected in 2027.

const HEAD = {
  kicker: "Jobs and pay",
  title: "Pay and insecure work",
  subtitle: "The least an employer can legally pay for an hour of work, and how many people have a contract that promises them no hours at all.",
  icon: IconBriefcase,
  look: "vivid",
  checked: "10 December 2026", // the paragraphs about the law are hand-written, so the weekly content check asks for them to be read again after 60 days
};

const INK = "#C2410C";
const BLUE = "#2C7DA0";

const monthYear = (from) => new Date(`${from}-01T12:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });

function Trend({ zh }) {
  const lines = trendLines(zh.trend, INK);
  const from = Math.floor(Math.min(...lines.flatMap((l) => l.points.map((p) => p.x))));
  const to = Math.ceil(quarterX(zh.latest.period));
  const first = zh.trend[0];
  return (
    <div>
      <LineChart
        lines={lines}
        xTicks={yearTicks(from, to)}
        yFormat={(v) => `${v.toFixed(1)}m`}
        accent={INK}
        height={240}
        domainX={[from, to]}
        ariaLabel={`People on zero-hours contracts in their main job, ${first.period} to ${zh.latest.period}, in millions. ${first.period}: ${peopleText(first.people)}. ${zh.latest.period}: ${peopleText(zh.latest.people)}.`}
      />
      <p className="st-note">Millions of people, not adjusted for the time of year. There is a gap in the line because the Office for National Statistics changed how it counts between October to December 2019 and January to March 2020. Touch or hover on the chart to read a quarter.</p>
    </div>
  );
}

function build(file) {
  const mw = file.minimumWage;
  const zh = file.zeroHours;
  const { current, next } = ratesNow(mw.rows);
  const series = mainRates(mw.rows);
  const rise = mainRise(mw.rows);
  const yoy = yearOnYear(zh.trend);
  const bandChanges = series.filter((r, i) => i > 0 && r.band !== series[i - 1].band);
  const today = new Date();
  const ageTop = [...zh.age].sort((a, b) => b.pct - a.pct)[0];
  const industryTop = zh.industry[0];

  const chapters = [
    {
      title: "The minimum wage",
      lede: "By law an employer cannot pay less per hour than the rate for the worker's age. The rates are set each year and change every April.",
      colour: "#B7791F",
      blocks: [
        current && {
          facts: current.bands.map((b) => ({ label: b.band, value: money(b.rate), note: `An hour from ${monthYear(current.from)}` })),
        },
        next && { note: `Already announced for ${monthYear(next.from)}: ${next.bands.map((b) => `${money(b.rate)} for ${/^apprentice$/i.test(b.band) ? "apprentices" : b.band.toLowerCase()}`).join(", ")}.` },
        {
          bars: {
            items: series.map((r) => ({ label: `${monthYear(r.from)}, ${r.band}`, value: r.rate, text: money(r.rate), colour: new Date(`${r.from}-01`) > today ? "#9CA3AF" : "#B7791F" })),
            max: Math.max(...series.map((r) => r.rate)),
            note: `The top hourly rate each April since ${monthYear(series[0].from)}. The grey bar is announced but not yet in force.`,
          },
        },
        rise && {
          text: [
            `The top rate has risen from ${money(rise.from.rate)} in ${monthYear(rise.from.from)} to ${money(rise.rate)}, a rise of ${Math.round(rise.share * 100)}%. This is the rate in pounds at the time, before allowing for prices.`,
            bandChanges.length ? `Part of that is that more people now qualify for it. The age the top rate starts at has come down: ${bandChanges.map((r) => `from ${monthYear(r.from)} it is for "${r.band}"`).join(", and ")}.` : null,
          ].filter(Boolean),
        },
      ].filter(Boolean),
    },
    {
      title: "Zero-hours contracts",
      lede: "A zero-hours contract is a job where the employer does not promise any hours. Some people like the flexibility. Others cannot plan their money, because they do not know from one week to the next how much they will earn.",
      colour: INK,
      blocks: [
        {
          facts: [
            { label: "People on one, main job", value: peopleText(zh.latest.people), note: `${zh.latest.period}, UK` },
            { label: "Share of everyone in work", value: pctText(zh.latest.pct), note: "About one worker in " + Math.round(100 / zh.latest.pct) },
            yoy && { label: `Against ${yoy.period}`, value: `${yoy.people >= 0 ? "+" : "-"}${peopleText(Math.abs(yoy.people)).replace(" million", "m")}`, note: `${yoy.people >= 0 ? "More" : "Fewer"} people, ${yoy.share >= 0 ? "up" : "down"} ${Math.abs(Math.round(yoy.share * 1000) / 10)}%` },
          ].filter(Boolean),
        },
        { node: <Trend zh={zh} /> },
        { note: `Compare the same quarter in different years, never one quarter with the next, because the figures are not adjusted for the time of year. These are survey estimates (the Labour Force Survey), so small movements are within the margin of error. The Office for National Statistics labels the series "official statistics in development".` },
      ],
    },
    {
      title: "Who is on them",
      lede: `${ageTop.name.startsWith("16") ? "The youngest workers are" : "One age group is"} the most likely to be on a zero-hours contract: ${pctText(ageTop.pct)} of workers ${ageTop.name === "65+" ? "aged 65 and over" : `aged ${ageTop.name}`} are, against ${pctText(zh.latest.pct)} of all workers.`,
      colour: BLUE,
      blocks: [
        {
          bars: {
            items: zh.age.map((a) => ({ label: `Aged ${a.name}`, value: a.pct, text: `${pctText(a.pct)} (${peopleText(a.people)})`, colour: BLUE })),
            max: Math.max(...zh.age.map((a) => a.pct)),
            note: `The share of people in work in each age group who are on a zero-hours contract, ${zh.latest.period}. Across all ages it is ${pctText(zh.latest.pct)}.`,
          },
        },
        {
          bars: {
            items: zh.industry.map((g) => ({ label: g.name, value: g.share, text: `${pctText(g.share)} (${peopleText(g.people)})`, colour: "#7B5BD6" })),
            max: Math.max(...zh.industry.map((g) => g.share)),
            note: `Where all zero-hours workers are, by industry, ${zh.latest.period}. Each bar is the industry's share of the ${peopleText(zh.latest.people)} total. It says where the contracts are, not how common they are in each industry, because the workbook does not give each industry's own rate.`,
          },
        },
        { note: `${industryTop.name} has the most: ${pctText(industryTop.share)} of everyone on a zero-hours contract.` },
      ],
    },
    {
      title: "What the law says, and what is changing",
      lede: "Zero-hours contracts are legal today. The Employment Rights Act 2025 is changing the rules, and the government has said when.",
      colour: "#9C6B30",
      blocks: [
        {
          cards: [
            { title: "Today", text: "GOV.UK says everyone on a zero-hours contract gets their statutory employment rights, though whether they count as an employee or a worker changes which ones. An employer cannot stop someone on a zero-hours contract from working for another employer: an exclusivity clause in such a contract is not allowed." },
            { title: "Changing in 2027", text: "GOV.UK's roadmap for the Employment Rights Act 2025 lists ending the exploitative use of zero-hours contracts, and applying the same measures to agency workers, among the measures that will take effect in 2027. Its guidance for employers says the new zero-hours rules are not yet in force." },
            { title: "What this page cannot say", text: "How many people are on contracts the new rules will cover, or how many want the hours they do not get. The figures above count people who describe their main job as a zero-hours contract. Other kinds of insecure work, such as agency and gig work, are not counted here." },
          ],
        },
      ],
    },
    {
      title: "Where this meets the rest of the site",
      lede: "Pay and work are the part of the economy most people feel first.",
      colour: "#2F6B4F",
      blocks: [
        { text: [<>For wages against prices, unemployment and vacancies, see <a href="#/jobs">Jobs and pay</a>. For what care workers are paid, see <a href="#/care">Social care and childcare</a>. To see how MPs voted on laws about work and pay, see <a href="#/voting">How MPs voted</a>.</>] },
      ],
    },
  ];
  return { chapters, current, next, zh, rise };
}

export default function PayWork() {
  const { data, failed } = useDataFile(payWork);
  if (!data) return <ExplainerPage {...HEAD} chapters={[]} lead={failed ? <LoadFailedNote item="the minimum wage and zero-hours figures" /> : <Loading />} />;
  const { chapters, current, next, zh } = build(data);
  const age1 = zh.age.find((a) => a.name.startsWith("16"));
  return (
    <ExplainerPage
      {...HEAD}
      tiles={[
        current && { label: `Minimum wage, ${current.bands[0].band.toLowerCase()}`, value: money(current.bands[0].rate), colour: "#E3B04B", sub: `An hour since ${monthYear(current.from)}${next ? `. ${money(next.bands[0].rate)} from ${monthYear(next.from)}` : ""}` },
        { label: "On zero-hours contracts", value: peopleText(zh.latest.people), colour: "#FF9A62", sub: `${pctText(zh.latest.pct)} of people in work, ${zh.latest.period}` },
        age1 && { label: "Young workers on them", value: pctText(age1.pct), colour: "#6FB1FF", sub: `Of workers aged ${age1.name}, against ${pctText(zh.latest.pct)} of all workers` },
      ].filter(Boolean)}
      why={{ colour: "#B7791F", text: "The minimum wage is the floor under pay, and Parliament sets it each year. Zero-hours contracts show where work comes with no promise of hours. Both come from laws MPs and peers vote on, and the Employment Rights Act 2025 is changing the second." }}
      chapters={chapters}
      sources={[
        { label: "National Minimum Wage and National Living Wage rates (GOV.UK)", url: data.minimumWage.url, note: "The rates tables, read each day: the current rates, the next year's once announced, and every year back to April 2019." },
        { label: "EMP17: People in employment on zero hours contracts (Office for National Statistics)", url: zh.url, note: `Labour Force Survey tables 1, 2 and 6, ${zh.edition ?? "latest edition"}. Contains public sector information licensed under the Open Government Licence v3.0.` },
        { label: "Zero hours contracts: guidance for employers (GOV.UK)", url: "https://www.gov.uk/guidance/zero-hours-contracts-guidance-for-employers", note: "Source for what is already the law and for the new rules not yet being in force." },
        { label: "Implementing the Employment Rights Bill: roadmap (GOV.UK)", url: "https://www.gov.uk/government/publications/implementing-the-plan-to-make-work-pay-and-employment-rights-act/implementing-the-employment-rights-bill-roadmap-web-version", note: "Source for the 2027 timing of the zero-hours measures." },
      ]}
    />
  );
}
