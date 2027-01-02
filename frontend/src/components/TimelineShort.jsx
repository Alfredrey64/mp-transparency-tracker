/** @jsxImportSource react */
import { Fragment, useMemo } from "react";
import { spellsOf, yearsByFamily } from "../lib/governmentSpells";
import "./timelineshort.css";

const SHADES = {
  Whig: "#C77700", Tory: "#23407A", Coalition: "#7B4BB7", Conservative: "#1565C0", Peelite: "#3E7F6F", Liberal: "#A87F00",
  "Liberal (Coalition)": "#7F6416", Labour: "#C8102E", "National Government": "#6E4B9E", "Conservative (Coalition)": "#3A74C4",
};

const yearsWord = (n) => (n === 0 ? "Under a year" : n === 1 ? "1 year" : `${n} years`);

// Three centuries on a few screens: one upright bar, a length of it for each spell one party was in charge, longer for a longer spell. Every Prime Minister in a spell can be
// pressed to go to that government in the full timeline.
//   governments: sorted by year; eras: [{ key, label, range, from, to }]; Face: draws a Prime Minister's picture; onPick(government).
export default function TimelineShort({ governments, eras, Face, onPick }) {
  const spells = useMemo(() => spellsOf(governments), [governments]);
  const totals = useMemo(() => yearsByFamily(spells), [spells]);
  const all = totals.reduce((s, t) => s + t.years, 0);
  const eraOf = (year) => eras.find((e) => year >= e.from && year <= e.to);

  return (
    <div className="tls">
      <section className="tls-sum" aria-labelledby="tls-sum-h">
        <h2 id="tls-sum-h">Who has been in charge since {spells[0].from}</h2>
        <div className="tls-share" aria-hidden="true">{totals.map((t) => <i key={t.key} style={{ flexGrow: t.years, "--p": t.colour }} />)}</div>
        <ul>
          {totals.map((t) => (
            <li key={t.key} style={{ "--p": t.colour }}><i aria-hidden="true" /><b>{t.years}</b><span>years<br />{t.label}</span></li>
          ))}
        </ul>
        <p>Counted in calendar years, {all} in all. The bar below runs from the first Prime Minister to today: longer pieces are longer spells.</p>
      </section>

      <ol className="tls-list">
        {spells.map((s, i) => {
          const era = eraOf(s.from);
          const heading = era && era !== eraOf(spells[i - 1]?.from ?? -1);
          const colour = SHADES[s.party] ?? "#5B6784";
          return (
            <Fragment key={`${s.from}-${s.party}-${i}`}>
              {heading && <li className="tls-era"><h3>{era.label}<span>{era.range}</span></h3></li>}
              <li className="tls-spell" style={{ "--p": colour, "--h": `${Math.min(280, Math.max(0, s.years * 8))}px` }} data-last={i === spells.length - 1 ? "1" : undefined}>
                <span className="tls-year">{s.from}</span>
                <span className="tls-tube" aria-hidden="true"><b>{s.years || "<1"}</b><small>{s.years === 1 || s.years === 0 ? "year" : "years"}</small></span>
                <div className="tls-card">
                  <p><b>{s.party}</b><span>{s.from} to {s.to ?? "now"}, {yearsWord(s.years).toLowerCase()}</span></p>
                  <ul>
                    {s.governments.map((g) => (
                      <li key={`${g.year}-${g.pm}`}>
                        <button type="button" onClick={() => onPick(g)}>
                          <span className="tls-face" aria-hidden="true"><Face name={g.pm} color={colour} size={34} /></span>
                          <span className="tls-name"><b>{g.pm}</b> <small>{g.year}</small></span>
                          <span className="sr-only">, see this government in the full timeline</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            </Fragment>
          );
        })}
      </ol>
    </div>
  );
}
