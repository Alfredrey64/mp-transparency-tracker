import { useMemo, useState } from "react";
import { useDataFile } from "../lib/useDataFile";
import { councilsIndex } from "../lib/dataFiles";
import { PAGE_PADDING, TEXT_WIDTH, COLORS, FONT_BODY } from "../theme";
import { PageHeader } from "./shared";
import { LoadFailedNote } from "./LoadFailedNote";
import Loading from "./Loading";
import CouncilFinder from "./CouncilFinder";
import CountUp from "./CountUp";
import { IconPollingDay, IconNorthernIreland } from "./icons";
import PartyFlag from "./PartyFlag";
import { nextElectionDay, road } from "../lib/electionDay";
import { partyColourByName } from "../lib/careerTimeline";
import { PARTIES } from "../data/devolvedElections";
import { DEADLINES } from "../data/voteSteps";
import { NATION_RULES, DAY_NOTES, NI_GUIDE } from "../data/electionDayNotes";
import "../electionday.css";

const NATION_COLOUR = { England: "#D4432F", Scotland: "#2A6FDB", Wales: "#1E9E5F", "Northern Ireland": "#C97400" };
const GROUP_COLOUR = { "No overall control": "#8A8FA8", "A partnership of parties": "#B0734A" };
const colourOf = (group) => GROUP_COLOUR[group] ?? partyColourByName(group);
// Each nation's flag. Northern Ireland has no official one of its own, so it has the banner the site already draws for it.
const NationFlag = ({ name }) => (
  <span className="ed-flag" aria-hidden="true">{name === "Northern Ireland" ? <IconNorthernIreland /> : <PartyFlag kind={name.toLowerCase()} />}</span>
);
// The smaller groups together, kept pale so they are not taken for any one of them.
const REST = "#C9CCD8";
const fmt = (n) => Math.round(n).toLocaleString("en-GB");
const plural = (n, word) => `${fmt(n)} ${word}${n === 1 ? "" : "s"}`;
// A share of the councils, never rounded to nothing when there is at least one.
const share = (n, all) => (n && all ? `${n / all < 0.005 ? "<1" : Math.round((n / all) * 100)}%` : "");
const shortDay = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const REGISTER = "https://www.gov.uk/register-to-vote";

// The road to polling day: today, the three deadlines and the day itself, evenly spaced, filled as far as today has got.
function Road({ day }) {
  const { stops } = road(day.date, DEADLINES);
  const points = [...stops, { label: "Polling day", date: day.date, days: day.days, passed: false, colour: "#F2B134" }];
  const done = points.filter((p) => p.passed).length;
  // Today sits between the last deadline that has gone and the next one.
  const fill = day.days === 0 ? 1 : Math.max(done / points.length, 0.035);
  return (
    <div className="ed-road-wrap" style={{ "--fill": fill }}>
      {day.days > 0 && <span className="ed-today" aria-hidden="true">Today</span>}
    <ol className="ed-road" aria-label="Key dates before polling day">
      {points.map((p, i) => (
        <li key={p.label} data-passed={p.passed ? "1" : "0"} data-last={i === points.length - 1 ? "1" : "0"} style={{ "--c": p.colour, "--i": i }}>
          <span className="ed-pin" aria-hidden="true" />
          <span className="ed-road-date">{shortDay(p.date)}</span>
          <span className="ed-road-label">{p.label}</span>
          <span className="ed-road-days">{p.passed ? "Closed" : p.days === 0 ? "Today" : `In ${plural(p.days, "day")}`}</span>
        </li>
      ))}
    </ol>
    </div>
  );
}

// A ballot paper that fills itself in the way voters there do it: one cross, or numbers in order of choice.
function BallotPaper({ mark, small = false }) {
  const digits = ["M2 4.500 6 1v14", "M1 4c1.500-4 10-4 9 1.500C9.500 9 3 11.500 1 15h10", "M1.500 2.500C6-1 12 2 9 6L6 7.500c6-.500 6 8 0 8-2 0-3.500-.800-4.500-2"];
  // Which row gets which number: second choice at the top, first in the middle.
  const order = [1, 0, 2];
  return (
    <svg className="ed-paper" data-small={small ? "1" : undefined} viewBox="0 0 160 132" aria-hidden="true" focusable="false">
      <rect className="ed-sheet" x="3" y="3" width="154" height="126" rx="9" />
      {[0, 1, 2].map((row) => (
        <g key={row} transform={`translate(0 ${16 + row * 36})`}>
          <circle className="ed-face" cx="24" cy="14" r="8" />
          <rect className="ed-name" x="40" y="6" width={[62, 48, 56][row]} height="6" rx="3" />
          <rect className="ed-party" x="40" y="17" width={[38, 44, 30][row]} height="4" rx="2" />
          <rect className="ed-box" x="118" y="0" width="28" height="28" rx="4" />
          {mark === "cross" && row === 1 && (
            <g className="ed-ink"><path pathLength="1" d="M123 5l18 18" /><path pathLength="1" style={{ "--d": "0.35s" }} d="M141 5l-18 18" /></g>
          )}
          {mark === "numbers" && (
            <g className="ed-ink" transform="translate(126 6)"><path pathLength="1" style={{ "--d": `${order[row] * 0.45}s` }} d={digits[order[row]]} /></g>
          )}
        </g>
      ))}
    </svg>
  );
}

// One row for each kind of control, with its bar measured against the biggest. The rows share out whatever height the box has.
function ControlRows({ nation }) {
  const top = nation.control.slice(0, 6);
  const rest = nation.control.slice(6).reduce((n, c) => n + c.count, 0);
  const rows = rest ? [...top, { group: "Others", count: rest, colour: REST }] : top;
  const most = Math.max(...rows.map((r) => r.count));
  const all = nation.control.reduce((n, c) => n + c.count, 0);
  return (
    <ul className="ed-run">
      {rows.map((r, i) => (
        <li key={r.group} style={{ "--c": r.colour ?? colourOf(r.group), "--w": r.count / most, "--i": i }}>
          <span className="ed-run-name">{r.group}</span>
          <em aria-hidden="true"><i /></em>
          <span className="ed-run-fig"><b>{r.count}</b><small>{share(r.count, all)}</small></span>
        </li>
      ))}
    </ul>
  );
}

// The outgoing assembly or parliament, one dot for each seat as it was last won.
function Chamber({ vote }) {
  const seats = Object.entries(vote.last.seats).sort((a, b) => b[1] - a[1]);
  const dots = seats.flatMap(([key, n]) => Array.from({ length: n }, () => PARTIES[key]?.colour ?? "#9a9aa6"));
  return (
    <section className="ed-chamber" aria-label={vote.body}>
      <h4>Also on the ballot: the {vote.body}</h4>
      <p>All {vote.seats} seats are elected, on a separate ballot paper. Last time, in {vote.last.id}, they were won like this.</p>
      <div className="ed-dots" aria-hidden="true">{dots.map((c, i) => <i key={i} style={{ background: c, "--i": i }} />)}</div>
      <ul className="ed-key">
        {seats.map(([key, n]) => <li key={key}><i style={{ background: PARTIES[key]?.colour }} aria-hidden="true" /><span>{PARTIES[key]?.label ?? key}</span><b>{n}</b></li>)}
      </ul>
    </section>
  );
}

function CouncilList({ councils }) {
  return <ul className="ed-names">{councils.map((c) => <li key={c.id}><a href={`#/councils/${c.id}`}>{c.name}</a></li>)}</ul>;
}

function NationPanel({ nation, day }) {
  const rules = NATION_RULES[nation.name];
  const notes = DAY_NOTES.filter((n) => n.date === day.date && n.nation === nation.name);
  const ni = nation.name === "Northern Ireland";
  return (
    <div className="ed-shown" key={nation.name} style={{ "--nc": NATION_COLOUR[nation.name] }}>
    <div className="ed-panel">
      <div className="ed-how">
        <h3>How you vote in {nation.name}</h3>
        <BallotPaper mark={rules.mark} />
        <p>{rules.how}</p>
        <ul className="ed-facts">
          <li><b>{rules.age}+</b><span>the age you can vote in these elections</span></li>
          <li><b>{rules.id ? "Photo ID" : "No ID"}</b><span>{rules.id ? "take it to the polling station" : "needed at the polling station"}</span></li>
        </ul>
        <p className="ed-links">
          {ni ? <a href={NI_GUIDE} target="_blank" rel="noreferrer">How to mark your paper, from the Electoral Office</a> : <a href={REGISTER} target="_blank" rel="noreferrer">Register to vote on gov.uk</a>}
          <a href="#/howtovote">Our voting guide</a>
        </p>
        {ni && <p className="ed-small">Northern Ireland keeps its own register and sets its own deadlines, so the dates above are for England, Scotland and Wales.</p>}
      </div>

      <div className="ed-what">
        {nation.parliament && <Chamber vote={nation.parliament} />}
        {nation.councils.length > 0 ? (
          <section aria-label={`Councils in ${nation.name}`}>
            <h4>Who runs the {plural(nation.councils.length, "council")} voting now</h4>
            {nation.control.length > 1 ? <ControlRows nation={nation} /> : <p>{nation.control[0].group === "No overall control" ? "No single party has a majority on any of them." : `All are recorded as ${nation.control[0].group}.`}</p>}
            {/* A short list is simply shown; a long one waits to be asked for. */}
            {nation.councils.length <= 12 ? <CouncilList councils={nation.councils} /> : (
              <details className="ed-list">
                <summary className="ons-tap">See which councils vote</summary>
                <CouncilList councils={nation.councils} />
              </details>
            )}
            {nation.notVoting > 0 && <p className="ed-small">{plural(nation.notVoting, "other council")} in {nation.name} {nation.notVoting === 1 ? "is" : "are"} not voting that day{nation.name === "England" && day.londonSitsOut ? ", including every London borough" : ""}.</p>}
          </section>
        ) : (
          <p className="ed-small">No council in {nation.name} is voting that day.</p>
        )}
      </div>
    </div>
    {notes.length > 0 && (
      <div className="ed-notes">
        {notes.map((n) => (
          <aside key={n.title} className="ed-note">
            <h4>{n.title}</h4>
            <p>{n.text}</p>
            <a href={n.href} target="_blank" rel="noreferrer">{n.source}</a>
          </aside>
        ))}
      </div>
    )}
    </div>
  );
}

export default function ElectionDay() {
  const { data, failed } = useDataFile(councilsIndex);
  const day = useMemo(() => (data ? nextElectionDay(data.index) : null), [data]);
  const [picked, setPicked] = useState(null);
  const voting = day ? day.nations.filter((n) => n.councils.length || n.parliament) : [];
  const nation = voting.find((n) => n.name === picked) ?? voting[0];

  return (
    <div style={{ maxWidth: 1000, margin: "0 auto", padding: PAGE_PADDING }}>
      <PageHeader icon={IconPollingDay} kicker="Your say" title="Next election day" subtitle="The next big day of voting: what is being elected, whether you have a say, and what to do before then." />
      {failed && <LoadFailedNote item="the council data" />}
      {!failed && !data && <Loading compact />}
      {data && !day && <p style={{ fontFamily: FONT_BODY, color: COLORS.inkSoft, maxWidth: TEXT_WIDTH }}>No election date is set at the moment.</p>}
      {day && (
        <>
          <section className="ed-hero" aria-label="Countdown to polling day">
            <p className="ed-count">
              <span className="ed-n">{day.days === 0 ? "Today" : <CountUp value={day.days} format={fmt} duration={1.2} />}</span>
              <span className="ed-t">{day.days === 0 ? "is polling day" : `${day.days === 1 ? "day" : "days"} until polling day,`} <strong>{day.dateText}</strong></span>
            </p>
            <Road day={day} />
            <p className="ed-hero-note">Deadline dates are worked out from the usual working-day rule. The official timetable, published nearer the time, is the one that counts.</p>
          </section>

          <section aria-labelledby="h-ballot" className="ed-ballots">
            <h2 id="h-ballot">What is being elected</h2>
            <p className="ed-lead">{plural(day.seats, "council seat")} across {plural(day.councils, "council")}. Choose where you live.</p>
            <div className="ed-nations" role="group" aria-label="Choose a nation">
              {voting.map((n) => (
                <button key={n.name} type="button" className="ed-nation" aria-pressed={n.name === nation.name} onClick={() => setPicked(n.name)} style={{ "--nc": NATION_COLOUR[n.name] }}>
                  <NationFlag name={n.name} />
                  <strong>{n.name}</strong>
                  <span className="ed-big">{fmt(n.councils.length)}</span>
                  <span>{n.councils.length === 1 ? "council" : "councils"}, {plural(n.seats, "seat")}</span>
                  {n.parliament && <span className="ed-plus">Plus the {n.parliament.seats}-seat Assembly</span>}
                </button>
              ))}
            </div>
            <NationPanel nation={nation} day={day} />
          </section>

          <CouncilFinder data={data} title="Does your area vote?" />
          <nav className="ed-more" aria-label="More on voting">
            {[["#/howtovote", "How to vote"], ["#/myBallot", "Who is on my ballot"], ["#/localElections", "Every council election date"], ["#/howElectionsWork", "How the voting systems work"]].map(([href, label]) => (
              <a key={href} className="ons-tap" href={href}>{label}</a>
            ))}
          </nav>
        </>
      )}
    </div>
  );
}
