import { useReducedMotion } from "motion/react";
import { COLORS } from "../theme";
import { longDate } from "../lib/councils";
import { useInView } from "../lib/useInView";
import CountUp from "./CountUp";
import "../electionroad.css";

// "When councils next vote": a countdown to the next election, then every date as a row down a timeline, with a bar as long as the number of seats up that day. Rows stack at every
// width, so nothing ever has to scroll sideways. The bars fill one after another when the box scrolls into view.
const fmt = (n) => Math.round(n).toLocaleString("en-GB");
const DAY = 86400000;

export default function ElectionRoad({ dates, today = new Date() }) {
  const [ref, seen] = useInView(0.2);
  const still = useReducedMotion();
  const go = seen || still ? "1" : "0";
  if (!dates?.length) return null;
  const total = dates.reduce((n, d) => n + d.seats, 0);
  const max = Math.max(...dates.map((d) => d.seats));
  const next = dates[0];
  const days = Math.max(0, Math.ceil((new Date(`${next.date}T00:00:00Z`).getTime() - today.getTime()) / DAY));

  return (
    <div ref={ref} className="er" data-go={go} style={{ "--paper": COLORS.paper, "--card": COLORS.paperCard, "--ink": COLORS.ink, "--soft": COLORS.inkSoft, "--line": COLORS.hairline }}>
      <div className="er-next">
        <div className="er-days">
          <b>{days === 0 ? "Today" : <CountUp value={days} />}</b>
          {days > 0 && <span>{days === 1 ? "day to go" : "days to go"}</span>}
        </div>
        <div className="er-next-text">
          <span className="er-tag">Next elections</span>
          <b className="er-date">{longDate(next.date)}</b>
          <span className="er-sub">{fmt(next.seats)} seats on {next.councils} {next.councils === 1 ? "council" : "councils"}, {Math.round((next.seats / total) * 100)}% of all the seats listed below</span>
        </div>
      </div>

      <ol className="er-road" aria-label="Every election date, and the seats up on each">
        {dates.map((d, i) => (
          <li key={d.date} className="er-stop" data-first={i === 0 ? "1" : undefined} data-most={d.seats === max ? "1" : undefined} style={{ "--i": i, "--frac": (d.seats / max).toFixed(3) }}>
            <span className="er-when">
              <strong>{longDate(d.date)}</strong>
              <span>{d.councils} {d.councils === 1 ? "council" : "councils"}{i === 0 ? " · next" : ""}</span>
            </span>
            <span className="er-bar" aria-hidden="true"><i /></span>
            <span className="er-seats"><b>{fmt(d.seats)}</b> seats</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
