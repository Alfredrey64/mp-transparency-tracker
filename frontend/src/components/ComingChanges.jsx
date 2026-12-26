import { useState } from "react";
import TopicMark from "./TopicMark";
import { useDataFile } from "../lib/useDataFile";
import { councilsIndex } from "../lib/dataFiles";
import { nextElectionDay } from "../lib/electionDay";
import { CHANGES, TOPICS } from "../data/comingChanges";
import { wageChanges, pollingChange, splitChanges, byMonth, daysTo, inWords } from "../lib/comingChanges";
import { formatDate } from "../lib/format";
import { glide } from "../lib/scrollBehavior";
import payWork from "../data/payWork.json";
import "../comingchanges.css";

const monthName = (key, style = "long") => new Date(`${key}-15T12:00:00Z`).toLocaleDateString("en-GB", { month: style, year: style === "long" ? "numeric" : undefined, timeZone: "UTC" });
const dayOf = (date) => Number(date.slice(8));

// The subject a change belongs to: its drawing in white on a disc of its colour, and its name.
function Tag({ topic }) {
  return <span className="wn-tag"><i><TopicMark topic={topic} size={14} /></i>{TOPICS[topic].label}</span>;
}

// Old figure above, new figure large below it, so the change reads at a glance.
function Figures({ change }) {
  if (!change.to) return null;
  return (
    <p className="wn-figures">
      {change.from && <><span className="wn-was"><span className="wn-sr">from </span><s>{change.from}</s></span><i aria-hidden="true" /><span className="wn-sr"> to </span></>}
      <strong>{change.to}</strong>
      {change.unit && <small>{change.unit}</small>}
    </p>
  );
}

function Card({ change, today }) {
  const days = daysTo(change.date, today);
  return (
    <li className="wn-item" style={{ "--t": TOPICS[change.topic].colour }}>
      {/* the date on the line; where only the month is fixed it shows the month alone */}
      <span className="wn-date" aria-hidden="true">
        <b>{change.when ? monthName(change.date.slice(0, 7), "short") : dayOf(change.date)}</b>
        <small>{change.when ? change.date.slice(0, 4) : monthName(change.date.slice(0, 7), "short")}</small>
      </span>
      <article className="wn-card" id={`wn-${change.id}`} data-figures={change.to ? "1" : undefined}>
        <div className="wn-body">
          <p className="wn-meta"><Tag topic={change.topic} /><span className="wn-when"><span className="wn-day">{change.when ?? formatDate(change.date)}{days > 0 && ", "}</span>{days > 0 && inWords(days)}</span></p>
          <h3>{change.title}</h3>
          <p className="wn-line">{change.line}</p>
          <p className="wn-foot">
            <span><b>Who it touches:</b> {change.who}</span>
            {change.href ? <a href={change.href}>See the details</a> : <a href={change.source[1]} target="_blank" rel="noreferrer">{change.source[0]}</a>}
          </p>
        </div>
        <Figures change={change} />
      </article>
    </li>
  );
}

export default function ComingChanges() {
  const [topic, setTopic] = useState("all");
  const [today] = useState(() => new Date());
  const { data } = useDataFile(councilsIndex);
  const all = [...CHANGES, ...wageChanges(payWork), ...pollingChange(data ? nextElectionDay(data.index, today) : null)];
  const { coming, done } = splitChanges(all, today);
  const shown = topic === "all" ? coming : coming.filter((c) => c.topic === topic);
  const past = topic === "all" ? done : done.filter((c) => c.topic === topic);
  const months = byMonth(shown);
  const kinds = Object.keys(TOPICS).filter((k) => coming.some((c) => c.topic === k) || done.some((c) => c.topic === k));
  const next = coming[0];
  const sameDay = next ? coming.filter((c) => c.date === next.date).length : 0;
  const jump = (key) => document.getElementById(`wn-m-${key}`)?.scrollIntoView({ behavior: glide(), block: "start" });

  // twelve months from this one, each with a dot for every change in it
  const strip = Array.from({ length: 12 }, (_, i) => {
    const d = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() + i, 15));
    const key = d.toISOString().slice(0, 7);
    return { key, items: shown.filter((c) => c.date.startsWith(key)) };
  });

  return (
    <div className="wn">
      {next && (
        <section className="wn-next" aria-label="The next change" style={{ "--t": TOPICS[next.topic].colour }}>
          <p className="wn-count"><b>{daysTo(next.date, today)}</b><span>{daysTo(next.date, today) === 1 ? "day to go" : "days to go"}</span></p>
          <div className="wn-next-what">
            <Tag topic={next.topic} />
            <h2>Next: {next.title.charAt(0).toLowerCase() + next.title.slice(1)}</h2>
            <p>{next.when ?? formatDate(next.date)}.{sameDay > 1 && ` ${sameDay - 1} more on the same day.`}</p>
          </div>
          <Figures change={next} />
        </section>
      )}

      <div className="wn-filters" role="group" aria-label="Show changes about">
        <button type="button" aria-pressed={topic === "all"} onClick={() => setTopic("all")}>Everything</button>
        {kinds.map((k) => (
          <button key={k} type="button" aria-pressed={topic === k} style={{ "--t": TOPICS[k].colour }} onClick={() => setTopic(k)}>
            <i><TopicMark topic={k} size={15} /></i>{TOPICS[k].label}
          </button>
        ))}
      </div>

      <ol className="wn-strip" aria-label="The next twelve months">
        {strip.map((m) => (
          <li key={m.key} data-has={m.items.length ? "1" : undefined}>
            <button type="button" disabled={!m.items.length} onClick={() => jump(m.key)} aria-label={`${monthName(m.key)}: ${m.items.length} ${m.items.length === 1 ? "change" : "changes"}`}>
              {/* one block for each change, stacked, in its subject's colour */}
              <span className="wn-stack" aria-hidden="true">{m.items.map((c) => <i key={c.id} style={{ background: TOPICS[c.topic].colour }} />)}</span>
              <b>{monthName(m.key, "short")}</b>
              <small>{m.key.endsWith("-01") || m === strip[0] ? m.key.slice(0, 4) : " "}</small>
            </button>
          </li>
        ))}
      </ol>

      {months.length === 0 && <p className="wn-none">Nothing dated is coming up under this heading yet.</p>}
      <div className="wn-list" key={topic}>
      {months.map((m) => (
        <section key={m.key} id={`wn-m-${m.key}`} className="wn-month" aria-labelledby={`h-wn-${m.key}`}>
          <h2 id={`h-wn-${m.key}`}>{monthName(m.key)}</h2>
          <ol className="wn-cards">{m.items.map((c) => <Card key={c.id} change={c} today={today} />)}</ol>
        </section>
      ))}

      </div>

      {past.length > 0 && (
        <details className="wn-done">
          <summary>Already changed in the last few months ({past.length})</summary>
          <ol className="wn-cards">{past.map((c) => <Card key={c.id} change={c} today={today} />)}</ol>
        </details>
      )}

      <p className="wn-source">These are the main dated changes we have found, not every one. Each links to the official page, where you can check the detail and whether it applies across the whole UK.</p>
    </div>
  );
}
