/** @jsxImportSource react */
import { useGo } from "./useGo";
import "../../watching.css";

// The two pictures under the broadcast: one session of Prime Minister's Questions in order, and the sitting week. Times and counts are from the GOV.UK guide listed on the page.

const TURNS = [
  { who: "An MP on the list", title: "The open question", text: "Asks about the Prime Minister’s engagements, then follows up on anything.", pips: 1, tone: "mp" },
  { who: "Leader of the Opposition", title: "Six questions", text: "None of them has to be sent in beforehand.", pips: 6, tone: "opp" },
  { who: "Third largest party", title: "Two questions", text: "Its leader is called after the Opposition.", pips: 2, tone: "third" },
  { who: "Other MPs", title: "One each", text: "Those with the same engagements question are simply called to ask theirs.", pips: 5, tone: "mp", more: true },
];

export function PmqsTurns() {
  const [ref, go] = useGo(0.3);
  const before = (i) => TURNS.slice(0, i).reduce((n, t) => n + t.pips, 0);
  return (
    <figure ref={ref} className="wp-pmqs" data-go={go}>
      <p className="wp-clock"><b>12 noon</b><span aria-hidden="true" /><b>12.30</b></p>
      <ol>
        {TURNS.map((t, i) => (
          <li key={t.who} data-tone={t.tone}>
            <p className="wp-turn-who">{t.who}</p>
            <h3>{t.title}</h3>
            <p className="wp-pips" aria-hidden="true">{Array.from({ length: t.pips }, (_, n) => <i key={n} style={{ "--n": before(i) + n }} />)}{t.more && <em>…</em>}</p>
            <p>{t.text}</p>
          </li>
        ))}
      </ol>
    </figure>
  );
}

// Hours on a 24-hour clock: when the House sits, and when main business stops.
const WEEK = [
  { day: "Monday", from: 14.5, to: 22, text: "2.30pm to 10pm" },
  { day: "Tuesday", from: 11.5, to: 19, text: "11.30am to 7pm" },
  { day: "Wednesday", from: 11.5, to: 19, text: "11.30am to 7pm", pmqs: true },
  { day: "Thursday", from: 9.5, to: 17, text: "9.30am to 5pm" },
  { day: "Friday", from: 9.5, to: 14.5, text: "9.30am to 2.30pm", some: true },
];
const FIRST = 9, LAST = 22.5;
const x = (h) => `${((h - FIRST) / (LAST - FIRST)) * 100}%`;

export function SittingWeek() {
  const [ref, go] = useGo(0.3);
  return (
    <figure ref={ref} className="wp-week" data-go={go}>
      <ul>
        {WEEK.map((d, i) => (
          <li key={d.day} style={{ "--i": i }}>
            <span className="wp-day">{d.day}</span>
            <span className="wp-track" aria-hidden="true">
              <i data-some={d.some ? "1" : undefined} style={{ left: x(d.from), width: `${((d.to - d.from) / (LAST - FIRST)) * 100}%` }} />
              {d.pmqs && <b style={{ left: x(12), width: `${(0.5 / (LAST - FIRST)) * 100}%` }} />}
            </span>
            <span className="wp-hours">{d.text}{d.pmqs && <em>Prime Minister’s Questions at noon</em>}{d.some && <em>13 Fridays a session</em>}</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}
