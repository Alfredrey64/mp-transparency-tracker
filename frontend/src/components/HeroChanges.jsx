// "Changing soon" as it sits in the front page's banner, under the chamber: the same three dated changes as the boxes further down smaller screens, one card each with its
// calendar, what changes and how long is left.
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
        <h2 id="h-soon"><i aria-hidden="true" />Changing soon</h2>
        <a href="#/thisWeek/changes">See everything that changes</a>
      </div>
      <ul>
        {next.map((c, i) => {
          // "in 4 days" is shown as a large 4 over the word "days"; "today" and "tomorrow" stay as words
          const wait = inWords(daysTo(c.date, today));
          const count = /^in (\d+) (\w+)$/.exec(wait);
          return (
            <li key={c.id} style={{ "--t": TOPICS[c.topic].colour, "--i": i }}>
              <a className="hc-row" href="#/thisWeek/changes">
                <span className="hc-cal"><CalendarPad change={c} today={today} seen={seen} order={i} /></span>
                <span className="hc-words">
                  <span className="hc-topic">{TOPICS[c.topic].label}</span>
                  <b>{c.title}</b>
                  {c.to && (
                    <span className="hc-figs" data-lone={c.from ? undefined : "1"}>
                      <span className="hc-sum">
                        {(c.measure ?? c.unit) && <span className="hc-measure">{c.measure ?? c.unit}</span>}
                        <span className="hc-nums">
                          {c.from ? (
                            <>
                              <span className="hc-was">{c.from}</span>
                              <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12h15M13 6l6 6-6 6" /></svg>
                              <span className="sr-only"> changing to </span>
                            </>
                          ) : null}
                          <strong>{c.to}</strong>
                        </span>
                      </span>
                      {/* a new sum with nothing before it leaves room beside it for who it is for */}
                      {!c.from && c.who && (
                        <span className="hc-reach">
                          {c.bands && (
                            <span className="hc-bands" aria-hidden="true">
                              {[..."ABCDEFGH"].map((band, n) => <i key={band} data-on={band >= c.bands[0] && band <= c.bands[1] ? "1" : undefined} style={{ "--n": n }}>{band}</i>)}
                            </span>
                          )}
                          <span>{c.who}</span>
                        </span>
                      )}
                    </span>
                  )}
                </span>
                <span className="hc-count" data-word={count ? undefined : "1"}>
                  <span className="sr-only">, {c.when ?? new Date(`${c.date}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" })}, {count ? "in " : ""}</span>
                  {count ? <><b>{count[1]}</b> <small>{count[2]}</small></> : <b>{wait[0].toUpperCase() + wait.slice(1)}</b>}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
