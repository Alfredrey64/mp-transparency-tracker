/** @jsxImportSource react */
import { useId, useState } from "react";
import { useGo } from "./useGo";
import "../../fundingart.css";

// Three pictures for the page on how government funding works.
//   MoneyRoutes   pick a service and the money's route to it is drawn as stages joined by flowing pipes
//   NhsShares     how NHS England sorts the NHS pound: the weights in the formula, and why an older patient counts for more
//   BarnettCalc   the Barnett formula as a small calculator, using the numbers in the Treasury's own worked example
// Every word and number in them is passed in by the page, which takes them from the official documents it lists.

// ---- Routes ---------------------------------------------------------------------------------------------------------------------------------------------------------------

//   routes  [{ key, label, colour, icon, stages: [{ who, title, figure, text }], source: { label, url }, note }]
export function MoneyRoutes({ routes, label }) {
  const [ref, go] = useGo(0.2);
  const [key, setKey] = useState(routes[0].key);
  const route = routes.find((r) => r.key === key) ?? routes[0];
  return (
    <figure ref={ref} className="ffl" data-go={go} style={{ "--rc": route.colour }} aria-label={label}>
      <div className="ffl-pick" role="group" aria-label="Pick where the money is going">
        {routes.map((r) => {
          const Icon = r.icon;
          return (
            <button key={r.key} type="button" aria-pressed={r.key === key} style={{ "--tc": r.colour }} onClick={() => setKey(r.key)}>
              <span className="ffl-pick-ico" aria-hidden="true"><Icon size={18} /></span>
              {r.label}
            </button>
          );
        })}
      </div>
      <ol className="ffl-pipe" key={route.key} style={{ "--n": route.stages.length }}>
        {route.stages.map((s, i) => (
          <li key={s.title} className="ffl-stage" style={{ "--i": i }}>
            <span className="ffl-who">{s.who}</span>
            <b>{s.title}</b>
            {s.figure && <strong className="ffl-fig">{s.figure}</strong>}
            <p>{s.text}</p>
            {i < route.stages.length - 1 && <span className="ffl-pipe-link" aria-hidden="true"><i /></span>}
          </li>
        ))}
      </ol>
      <p className="ffl-src">
        {route.note && <span>{route.note} </span>}
        {route.source && <a href={route.source.url} target="_blank" rel="noopener noreferrer">{route.source.label}</a>}
      </p>
    </figure>
  );
}

// ---- NHS ------------------------------------------------------------------------------------------------------------------------------------------------------------------

//   need        [{ key, label, share, colour, text }]   the parts of the health-need formula; share is a percentage of the need part and they add to 100
//   needShare   percentage of the core allocation that follows the health-need formulae (the rest is the unmet-need and inequalities adjustment)
//   curve       [{ age, male, female }]                  the modelled general and acute cost per head by age group
export function NhsShares({ need, needShare, curve, label }) {
  const [ref, go] = useGo(0.2);
  const [pick, setPick] = useState(need[0].key);
  const part = need.find((n) => n.key === pick) ?? need[0];
  const top = Math.max(...curve.flatMap((c) => [c.male, c.female]));
  const id = useId();
  return (
    <figure ref={ref} className="ffl-nhs" data-go={go} aria-label={label}>
      <div className="ffl-split" aria-hidden="true">
        <span><b>{needShare}%</b> follows health need</span>
        <span className="ffl-split-adj" style={{ width: `${100 - needShare}%` }}><b>{(100 - needShare).toFixed(1)}%</b></span>
      </div>
      <p className="ffl-split-cap">Of the core money an integrated care board gets, {needShare}% follows the formulae for health need, and {(100 - needShare).toFixed(1)}% is an adjustment for unmet need and health inequalities.</p>
      <h3 id={`${id}-n`}>Inside the health-need part: what it is aimed at</h3>
      <div className="ffl-need" role="group" aria-labelledby={`${id}-n`}>
        {need.map((n) => (
          <button key={n.key} type="button" aria-pressed={n.key === pick} style={{ "--tc": n.colour, flexGrow: n.share }} onClick={() => setPick(n.key)}>
            <span className="ffl-need-bar" aria-hidden="true" />
            <span className="ffl-need-name">{n.label}</span>
            <b>{n.share.toFixed(1)}%</b>
          </button>
        ))}
      </div>
      <p className="ffl-need-text" style={{ "--tc": part.colour }}><b>{part.label}.</b> {part.text}</p>
      <h3>Why an older patient counts for more</h3>
      <div className="ffl-curve" role="img" aria-label={`Modelled general and acute cost per head by age. A man aged 85 or over counts as ${curve[curve.length - 1].male}, a man aged 20 to 24 as ${curve[4].male}.`}>
        {curve.map((c, i) => (
          <div key={c.age} className="ffl-col" style={{ "--i": i }}>
            <span className="ffl-pair">
              <i className="ffl-m" style={{ height: `${(c.male / top) * 100}%` }} />
              <i className="ffl-f" style={{ height: `${(c.female / top) * 100}%` }} />
            </span>
            <small>{c.age}</small>
          </div>
        ))}
      </div>
      <p className="ffl-curve-key" aria-hidden="true"><i className="ffl-m" /> Men <i className="ffl-f" /> Women</p>
    </figure>
  );
}

// ---- Barnett ---------------------------------------------------------------------------------------------------------------------------------------------------------------

//   nations  [{ key, label, colour, share, factors: [number], factorText }]   share is the population proportion (a fraction); factors multiply on top (the Welsh needs factor, Northern Ireland's)
//   options  [{ value, label }]                                                  comparability choices, value is a fraction
export function BarnettCalc({ nations, options, start = 100, label }) {
  const [amount, setAmount] = useState(String(start));
  const [comp, setComp] = useState(options[0].value);
  const id = useId();
  const value = Number.parseFloat(amount);
  const ok = Number.isFinite(value);
  const rows = nations.map((n) => ({ ...n, out: ok ? value * comp * n.share * n.factors.reduce((a, b) => a * b, 1) : null }));
  const top = Math.max(0.0001, ...rows.map((r) => Math.abs(r.out ?? 0)));
  const money = (n) => `${n < 0 ? "-" : n > 0 ? "+" : ""}£${Math.abs(n).toFixed(2)}m`;
  return (
    <figure className="ffl-bar" aria-label={label}>
      <div className="ffl-bar-in">
        <label htmlFor={`${id}-a`}>
          <span>The UK government changes spending on a service in England by (£ million)</span>
          <input id={`${id}-a`} type="number" inputMode="decimal" step="10" value={amount} onChange={(e) => setAmount(e.target.value)} />
        </label>
        <label htmlFor={`${id}-c`}>
          <span>How far that service matches what the devolved governments run</span>
          <select id={`${id}-c`} value={comp} onChange={(e) => setComp(Number(e.target.value))}>
            {options.map((o) => <option key={o.label} value={o.value}>{o.label}</option>)}
          </select>
        </label>
      </div>
      <ul className="ffl-bar-out" aria-live="polite">
        {rows.map((r) => (
          <li key={r.key} style={{ "--tc": r.colour }}>
            <span className="ffl-bar-name">{r.label}</span>
            <span className="ffl-bar-track" aria-hidden="true"><i data-neg={r.out < 0 ? "1" : "0"} style={{ width: `${r.out === null ? 0 : Math.max(r.out === 0 ? 0 : 2, (Math.abs(r.out) / top) * 100)}%` }} /></span>
            <b>{r.out === null ? "Enter a number" : money(r.out)}</b>
            <small>{r.factorText}</small>
          </li>
        ))}
      </ul>
    </figure>
  );
}
