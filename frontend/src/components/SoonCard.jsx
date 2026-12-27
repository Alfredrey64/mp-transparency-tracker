// One of the front page's dated changes, as drawn on a phone: a calendar leaf, how long there is to go, and the figure before and after.
import TopicMark from "./TopicMark";
import { TOPICS } from "../data/comingChanges";
import { daysTo, inWords } from "../lib/comingChanges";
import { formatDate } from "../lib/format";
import "./sooncard.css";

const month = (date) => new Date(`${date}T12:00:00Z`).toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" });

export default function SoonCard({ change: c, today }) {
  const wait = inWords(daysTo(c.date, today));
  // where only the month is known, the leaf shows the year in place of a day
  const whole = !c.when;
  const after = c.from ? `From ${whole ? `${Number(c.date.slice(8))} ${month(c.date)}` : month(c.date)}` : null;
  return (
    <a className="soon" href="#/thisWeek/changes" style={{ "--t": TOPICS[c.topic].colour }}>
      <span className="soon-head">
        <span className="soon-leaf" aria-hidden="true">
          <span>{month(c.date)}</span>
          <b className={whole ? undefined : "soon-year"}>{whole ? Number(c.date.slice(8)) : c.date.slice(0, 4)}</b>
        </span>
        <span className="soon-when">
          <span className="soon-topic"><TopicMark topic={c.topic} size={14} />{TOPICS[c.topic].label}</span>
          <b>{wait[0].toUpperCase() + wait.slice(1)}</b>
          <span className="sr-only">, {c.when ?? formatDate(c.date)}</span>
        </span>
      </span>
      <b className="soon-title">{c.title}</b>
      {c.to && (
        <span className="soon-change">
          {c.from && (
            <>
              <span className="soon-was"><small>Now</small><span>{c.from}</span></span>
              <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12h15M13 6l6 6-6 6" /></svg>
              <span className="sr-only">, changing to</span>
            </>
          )}
          <span className="soon-new">{after && <small>{after}</small>}<b>{c.to}</b></span>
          {c.unit && <span className="soon-unit">{c.unit}</span>}
        </span>
      )}
      <span className="soon-who"><b>Affects:</b> {c.who}</span>
    </a>
  );
}
