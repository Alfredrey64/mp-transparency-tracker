// "Who decides what gets debated?" on How Parliament works. Every fact here was read on Parliament's own pages on 8 December 2026 (listed at the foot of the section): Erskine May
// 19.10, 19.11 and 21.34; the MPs' Guide to Procedure; the parliament.uk glossary; and the Commons Library briefing "House Business Committee" (SN06394, 2015).
import { useGo } from "./story/useGo";
import "../agendapower.css";

// Time set aside in each session. The government has every other sitting, which is not a fixed number, so it is drawn as a block and not as squares.
const SET_ASIDE = [
  { key: "opp", n: 17, count: "17 days", who: "The official Opposition", what: "picks what is debated" },
  { key: "third", n: 3, count: "3 days", who: "The third largest party", what: "picks what is debated" },
  { key: "back", n: 27, count: "At least 27 days", who: "Backbenchers", what: "through the Backbench Business Committee" },
  { key: "pmb", n: 13, count: "13 Fridays", who: "Private Members’ Bills", what: "bills from MPs who are not ministers" },
  { key: "est", n: 3, count: "3 days", who: "Spending (Estimates) days", what: "subjects recommended by the backbench committee" },
];
// Where each row's squares start in the whole run, so they appear one after another.
const FROM = SET_ASIDE.map((_, i) => SET_ASIDE.slice(0, i).reduce((sum, row) => sum + row.n, 0));

const WEEK = [
  { title: "Agreed behind the scenes", body: "The party whips and the Leader and Shadow Leader of the House negotiate the day to day business. Parliament calls this “the usual channels”." },
  { title: "Announced on Thursday", body: "The Leader of the House, a government minister, sets out the business for the week ahead." },
  { title: "Questioned by MPs", body: "In about an hour of business questions, MPs can ask about it and suggest topics for debate." },
];

const DOORS = [
  { title: "Urgent question", decides: "The Speaker decides", body: "A minister is made to answer that day on something very recent and important." },
  { title: "Emergency debate", decides: "The Speaker, then the House", body: "Up to three hours on an urgent matter of national or major local importance." },
  { title: "Petition debate", decides: "The Petitions Committee", body: "At 100,000 signatures a petition is considered for a debate, held on Mondays in Westminster Hall." },
  { title: "Westminster Hall", decides: "A ballot by the Speaker’s Office", body: "Short debates asked for by MPs, in a second room. Nothing can be voted on there." },
  { title: "Committee inquiry", decides: "The committee itself", body: "Select committees choose what to look into, take evidence and report, leaving room for urgent events." },
];

const STORY = [
  { year: "2009", text: "A reform committee recommends a House Business Committee to draft each week’s agenda and put it to MPs." },
  { year: "2010", text: "The Commons backs setting one up in the next Parliament, and the new coalition government promises it." },
  { year: "2013", text: "The government decides not to bring it forward, saying there is no agreement on how it should work." },
  { year: "2019", text: "During Brexit, MPs vote to take control of the timetable themselves on several days." },
];

const SOURCES = [
  ["Erskine May, who controls the House’s time", "https://erskinemay.parliament.uk/section/15013/basis-and-nature-of-the-governments-control"],
  ["Erskine May, choosing amendments", "https://erskinemay.parliament.uk/section/15135/selection-of-amendments"],
  ["Erskine May, taking over the timetable in 2019", "https://erskinemay.parliament.uk/section/16755/the-end-of-indicative-votes-by-a-casting-vote"],
  ["MPs’ Guide to Procedure", "https://guidetoprocedure.parliament.uk/"],
  ["Parliament on programme motions", "https://www.parliament.uk/site-information/glossary/programme-motion/"],
  ["Parliament on the usual channels", "https://www.parliament.uk/site-information/glossary/usual-channels/"],
  ["Commons Library: House Business Committee", "https://commonslibrary.parliament.uk/research-briefings/sn06394/"],
];

function Picture({ className, children, ...rest }) {
  const [ref, go] = useGo();
  return <div ref={ref} data-go={go} className={className} {...rest}>{children}</div>;
}

function Days() {
  return (
    <Picture className="agp-days">
      <div className="agp-gov">
        <span className="agp-gov-who">The government</span>
        <span className="agp-gov-what">Every sitting not set aside below, and it can put its own business in any order it likes</span>
      </div>
      <p className="agp-sub">Set aside for others in each session of Parliament</p>
      <ul className="agp-rows">
        {SET_ASIDE.map((row, r) => (
          <li key={row.key} data-who={row.key}>
            <span className="agp-label"><b>{row.count}</b> {row.who}<em>{row.what}</em></span>
            <span className="agp-squares" aria-hidden="true">
              {Array.from({ length: row.n }, (_, i) => <i key={i} style={{ "--i": FROM[r] + i }} />)}
            </span>
          </li>
        ))}
      </ul>
    </Picture>
  );
}

function Week() {
  return (
    <Picture className="agp-week">
      <ol>
        {WEEK.map((step, i) => (
          <li key={step.title} style={{ "--i": i }}>
            <span className="agp-step" aria-hidden="true">{i + 1}</span>
            <b>{step.title}</b>
            <span>{step.body}</span>
          </li>
        ))}
      </ol>
    </Picture>
  );
}

const CLOCK = <svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.2" /><path d="M8 4.6V8l2.4 1.6" /></svg>;

function Clocks() {
  return (
    <Picture className="agp-clocks">
      <div className="agp-house" data-house="commons">
        <p><b>Commons</b> The government can set how long each stage gets</p>
        <ol>
          <li><span>Second reading</span></li>
          <li className="agp-stamp"><span>Programme motion: the timetable is voted on</span></li>
          <li className="agp-timed">{CLOCK}<span>Committee</span></li>
          <li className="agp-timed">{CLOCK}<span>Report</span></li>
          <li className="agp-timed">{CLOCK}<span>Third reading</span></li>
        </ol>
      </div>
      <div className="agp-house" data-house="lords">
        <p><b>Lords</b> The government cannot limit debating time</p>
        <ol>
          <li><span>Second reading</span></li>
          <li><span>Committee</span></li>
          <li><span>Report</span></li>
          <li><span>Third reading</span></li>
        </ol>
      </div>
      <p className="agp-note"><b>And which changes get a vote?</b> MPs can propose amendments, but the Speaker (or whoever is chairing) chooses which are debated, and is not expected to say why.</p>
    </Picture>
  );
}

export default function AgendaPower() {
  return (
    <section className="agp" aria-labelledby="agenda-h">
      <h2 id="agenda-h">Who decides what gets debated?</h2>
      <p className="agp-intro">Mostly the government. In principle the Commons controls its own time, but its rules hand most of it to ministers, with set days kept back for everyone else.</p>

      <h3>Who gets the days</h3>
      <Days />

      <h3>How next week is set</h3>
      <Week />

      <h3>A bill’s timetable</h3>
      <Clocks />

      <h3>Other ways onto the agenda</h3>
      <Picture className="agp-doors">
        <ul>
          {DOORS.map((d, i) => (
            <li key={d.title} style={{ "--i": i }}>
              <b>{d.title}</b>
              <span>{d.body}</span>
              <em>{d.decides}</em>
            </li>
          ))}
        </ul>
      </Picture>

      <h3>Could it be different?</h3>
      <p className="agp-intro">The rules are the Commons’ own, so a majority of MPs can change them. That is why this power lasts only while the government can win votes there.</p>
      <Picture className="agp-story">
        <ol>
          {STORY.map((s, i) => (
            <li key={s.year} style={{ "--i": i }}><b>{s.year}</b><span>{s.text}</span></li>
          ))}
        </ol>
      </Picture>

      <p className="agp-sources">
        Sources, read 8 December 2026: {SOURCES.map(([name, url], i) => <span key={url}><a href={url} target="_blank" rel="noreferrer">{name}</a>{i < SOURCES.length - 1 ? "; " : "."}</span>)}
      </p>
    </section>
  );
}
