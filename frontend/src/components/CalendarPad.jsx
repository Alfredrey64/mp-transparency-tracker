// The little calendar showing the day a change happens, with the pages before it peeling away.
import CalendarPages from "./CalendarPages";
import { TOPICS } from "../data/comingChanges";
import { pagesTo } from "../lib/comingChanges";

const month = (date) => new Date(`${date}T12:00:00Z`).toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" });

export default function CalendarPad({ change: c, today, seen, order = 0 }) {
  // where only the month is known, the leaf shows the year in place of a day
  const whole = !c.when;
  return (
    <span className="soon-pad" aria-hidden="true">
      <span className="soon-leaf">
        <span className="soon-face">
          <span className="soon-month">{month(c.date)}</span>
          <b className={whole ? "soon-day" : "soon-day soon-year"}>{whole ? Number(c.date.slice(8)) : c.date.slice(0, 4)}</b>
        </span>
      </span>
      <CalendarPages dates={pagesTo(c.date, today)} colour={TOPICS[c.topic].colour} seen={seen} order={order} />
      <span className="soon-rings"><i /><i /></span>
    </span>
  );
}
