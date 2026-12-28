// "Changing soon" as it sits in the front page's banner, under the chamber: the same three dated changes as the boxes further down smaller screens, one quiet row each.
import { useState } from "react";
import CalendarPad from "./CalendarPad";
import { useSeen } from "../lib/useSeen";
import { CHANGES, TOPICS } from "../data/comingChanges";
import { wageChanges, splitChanges, daysTo, inWords } from "../lib/comingChanges";
import payWork from "../data/payWork.json";
import "./sooncard.css";
import "./herochanges.css";

export default function HeroChanges() {
  const [today] = useState(() => new Date());
  const [ref, seen] = useSeen("0px");
  const next = splitChanges([...CHANGES, ...wageChanges(payWork)], today).coming.slice(0, 3);
  return (
    <div className="hc" ref={ref}>
      <div className="hc-head">
        <h2 id="h-soon">Changing soon</h2>
        <a href="#/thisWeek/changes">See everything that changes</a>
      </div>
      <ul>
        {next.map((c, i) => {
          const wait = inWords(daysTo(c.date, today));
          return (
            <li key={c.id}>
              <a className="hc-row" href="#/thisWeek/changes" style={{ "--t": TOPICS[c.topic].colour }}>
                <span className="hc-cal"><CalendarPad change={c} today={today} seen={seen} order={i} /></span>
                <span className="hc-words">
                  <b>{c.title}</b>
                  <span className="hc-meta">
                    <span className="hc-wait">{wait[0].toUpperCase() + wait.slice(1)}</span>
                    <span className="sr-only">, {c.when ?? new Date(`${c.date}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" })}. </span>
                    {c.to && (
                      <span className="hc-figs">
                        {c.from ? <><span>{c.from}</span><i aria-hidden="true">→</i><span className="sr-only"> changing to </span></> : null}
                        <strong>{c.to}</strong>
                        <small>{c.measure ?? c.unit}</small>
                      </span>
                    )}
                  </span>
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
