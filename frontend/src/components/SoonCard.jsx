// One of the front page's dated changes: a calendar whose pages flip over until the day it happens, how long there is to go, and the figure before and after.
import TopicMark from "./TopicMark";
import { TOPICS } from "../data/comingChanges";
import { daysTo, inWords, pagesTo } from "../lib/comingChanges";
import "./sooncard.css";

const month = (date) => new Date(`${date}T12:00:00Z`).toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" });
const dayOf = (date) => Number(date.slice(8));
const longDay = (date) => new Date(`${date}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

// A turning page is five strips, each hinged to the one above, so the paper can bend as it goes over. Every strip shows its own band of the same page.
const STRIPS = 5;
function Strip({ date, at = 0 }) {
  return (
    <span className="soon-strip" style={{ "--s": at }} data-end={at === STRIPS - 1 ? "1" : undefined}>
      <span className="soon-front">
        <span className="soon-face">
          <span className="soon-month">{month(date)}</span>
          <b className="soon-day">{dayOf(date)}</b>
        </span>
      </span>
      {at < STRIPS - 1 && <Strip date={date} at={at + 1} />}
    </span>
  );
}

export default function SoonCard({ change: c, today, seen, order = 0 }) {
  const wait = inWords(daysTo(c.date, today));
  // where only the month is known, the leaf shows the year in place of a day
  const whole = !c.when;
  const after = `From ${whole ? `${dayOf(c.date)} ${month(c.date)}` : month(c.date)}`;
  const pages = pagesTo(c.date, today);
  return (
    <a className={seen ? "soon is-seen" : "soon"} href="#/thisWeek/changes" style={{ "--t": TOPICS[c.topic].colour, "--card": order }}>
      <span className="soon-head">
        <span className="soon-pad" aria-hidden="true">
          <span className="soon-leaf">
            <span className="soon-face">
              <span className="soon-month">{month(c.date)}</span>
              <b className={whole ? "soon-day" : "soon-day soon-year"}>{whole ? dayOf(c.date) : c.date.slice(0, 4)}</b>
            </span>
            {pages.map((date, i) => (
              <span key={date} className="soon-page" style={{ "--page": i, zIndex: pages.length - i }}>
                {/* the shadow the turning page throws on the one below, then the page itself */}
                <span className="soon-cast" />
                <Strip date={date} />
              </span>
            ))}
          </span>
          <span className="soon-rings"><i /><i /></span>
        </span>
        <span className="soon-when">
          <span className="soon-topic"><TopicMark topic={c.topic} size={14} />{TOPICS[c.topic].label}</span>
          <b>{wait[0].toUpperCase() + wait.slice(1)}</b>
          <span className="soon-date">{c.when ?? longDay(c.date)}</span>
        </span>
      </span>
      <b className="soon-title">{c.title}</b>
      {/* kept even when empty, so the rows of neighbouring cards stay level */}
      <span className={c.to ? "soon-figs" : undefined}>
        {c.to && (
          <>
            <span className="soon-measure">{c.measure ?? c.unit}</span>
            <span className="soon-change">
              {c.from && (
                <>
                  <span className="soon-was"><small>Now</small><span>{c.from}</span></span>
                  <span className="soon-arrow"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12h15M13 6l6 6-6 6" /></svg></span>
                  <span className="sr-only">, changing to</span>
                </>
              )}
              <span className="soon-new"><small>{after}</small><b>{c.to}</b></span>
            </span>
          </>
        )}
      </span>
      <span className="soon-who"><b>Affects:</b> {c.who}</span>
    </a>
  );
}
