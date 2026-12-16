/** @jsxImportSource react */
import { useId, useState } from "react";
import { useGo } from "./useGo";
import "../../fundingart.css";

// The pictures inside the chapters of the funding page, one or two for each service. Every word and number is passed in by the page, which takes them from the documents it lists.
//   YearBars     columns for a series of years, rising when they scroll into view
//   SplitBar     one bar split into parts, each labelled
//   RateRise     two bars, before and after, for one weekly rate
//   PerPupil     stacks of coins, one stack per school stage, as tall as the amount a pupil brings
//   CouncilLimits  how much a council tax bill can rise without a local vote, for a bill you type in

export function YearBars({ items, colour, label, note, floor = 0, dense = false }) {
  const [ref, go] = useGo(0.25);
  const top = Math.max(...items.map((i) => i.value));
  return (
    <figure ref={ref} className="ffc" data-go={go} data-dense={dense ? "" : undefined} style={{ "--cc": colour }} aria-label={label}>
      <div className="ffc-cols" style={{ "--n": items.length }}>
        {items.map((it, i) => (
          <div key={it.label} className="ffc-col" style={{ "--i": i }}>
            <b>{it.text}</b>
            <span className="ffc-bar"><i style={{ height: `${Math.max(6, ((it.value - floor) / (top - floor)) * 100)}%` }} /></span>
            <small>{it.label}</small>
            {it.sub && <em>{it.sub}</em>}
          </div>
        ))}
      </div>
      {note && <figcaption>{note}</figcaption>}
    </figure>
  );
}

export function SplitBar({ parts, label, note }) {
  const [ref, go] = useGo(0.25);
  const total = parts.reduce((a, p) => a + p.value, 0);
  return (
    <figure ref={ref} className="ffc ffc-split" data-go={go} aria-label={label}>
      <div className="ffc-sb">
        {parts.map((p, i) => (
          <span key={p.label} style={{ "--pc": p.colour, "--i": i, flexGrow: p.value }}><b>{p.text}</b><small>{Math.round((p.value / total) * 100)}%</small></span>
        ))}
      </div>
      <ul className="ffc-sb-key">
        {parts.map((p) => <li key={p.label} style={{ "--pc": p.colour }}><i aria-hidden="true" />{p.label}</li>)}
      </ul>
      {note && <figcaption>{note}</figcaption>}
    </figure>
  );
}

export function RateRise({ rows, colour, label, note }) {
  const [ref, go] = useGo(0.25);
  return (
    <figure ref={ref} className="ffc ffc-rate" data-go={go} style={{ "--cc": colour }} aria-label={label}>
      {rows.map((r, k) => (
        <div key={r.label} className="ffc-rate-row" style={{ "--k": k }}>
          <h3>{r.label}</h3>
          <div className="ffc-rate-bars">
            <span className="ffc-rate-old" style={{ width: `${(r.from / r.to) * 100}%` }}><small>Before</small><b>{r.fromText}</b></span>
            <span className="ffc-rate-new"><small>From April</small><b>{r.toText}</b></span>
          </div>
        </div>
      ))}
      {note && <figcaption>{note}</figcaption>}
    </figure>
  );
}

export function PerPupil({ items, colour, label, note, coin = 500 }) {
  const [ref, go] = useGo(0.25);
  return (
    <figure ref={ref} className="ffc ffc-pupil" data-go={go} style={{ "--cc": colour }} aria-label={label}>
      <div className="ffc-stacks">
        {items.map((it, i) => (
          <div key={it.label} className="ffc-stack" style={{ "--i": i }}>
            <b>{it.text}</b>
            <span className="ffc-coins" aria-hidden="true">
              {Array.from({ length: Math.round(it.value / coin) }, (_, k) => <i key={k} style={{ "--k": k }} />)}
            </span>
            <small>{it.label}</small>
          </div>
        ))}
      </div>
      {note && <figcaption>{note}</figcaption>}
    </figure>
  );
}

export function CouncilLimits({ core, social, start = 2000, label }) {
  const id = useId();
  const [bill, setBill] = useState(String(start));
  const v = Number.parseFloat(bill);
  const ok = Number.isFinite(v) && v >= 0;
  const a = ok ? (v * core) / 100 : 0;
  const b = ok ? (v * social) / 100 : 0;
  const money = (n) => `£${n.toFixed(2)}`;
  return (
    <figure className="ffc ffc-limit" aria-label={label}>
      <label htmlFor={id}><span>Type a yearly council tax bill (£)</span><input id={id} type="number" inputMode="decimal" min="0" step="50" value={bill} onChange={(e) => setBill(e.target.value)} /></label>
      <div className="ffc-meter" aria-live="polite">
        <span className="ffc-meter-core" style={{ flexGrow: core }}><b>{core}%</b><small>core limit</small><em>{ok ? `+${money(a)}` : "—"}</em></span>
        <span className="ffc-meter-soc" style={{ flexGrow: social }}><b>{social}%</b><small>adult social care</small><em>{ok ? `+${money(b)}` : "—"}</em></span>
      </div>
      <p className="ffc-limit-sum">{ok ? <>The most a bill of {money(v)} can rise without a local referendum is <b>{money(a + b)}</b> a year, taking it to {money(v + a + b)}, if the council uses the whole adult social care allowance.</> : "Enter a number to see the most a bill can rise."}</p>
    </figure>
  );
}

// A fixed rise in a bill, for a bill you type in: what it comes to as a percentage, and a week.
//   rise  the pounds a year added to the bill;  start  the bill shown to begin with
export function FixedRise({ rise, start, colour, label }) {
  const [v, setV] = useState(String(start));
  const id = useId();
  const n = Number.parseFloat(v);
  const ok = Number.isFinite(n) && n > 0;
  return (
    <figure className="ffc ffc-limit" data-fixed="" style={{ "--cc": colour }} aria-label={label}>
      <label htmlFor={id}><span>The police part of your annual council tax bill (£ a year)</span>
        <input id={id} type="number" inputMode="decimal" min="0" step="1" value={v} onChange={(e) => setV(e.target.value)} />
      </label>
      <div className="ffc-meter" aria-live="polite">
        <span className="ffc-meter-core" style={{ flexGrow: ok ? n : 1 }}><b>{ok ? `£${n.toFixed(2)}` : "£0"}</b><small>now</small></span>
        <span className="ffc-meter-soc" style={{ flexGrow: ok ? Math.max(rise, 1) : 1 }}><b>+£{rise}</b><small>a year</small></span>
      </div>
      <p className="ffc-limit-sum" aria-live="polite">{ok ? `A £${rise} rise takes the bill from £${n.toFixed(2)} to £${(n + rise).toFixed(2)} a year: ${((rise / n) * 100).toFixed(1)}% more, or ${Math.round((rise / 52) * 100)}p a week.` : "Enter a bill to see the rise."}</p>
    </figure>
  );
}

// The most a social rent can rise in a year: inflation plus one percentage point. For a weekly rent and an inflation figure you type in.
export function RentRise({ colour, label, extra = 1, start = 100, cpi = 3 }) {
  const [rent, setRent] = useState(String(start));
  const [inflation, setInflation] = useState(String(cpi));
  const idR = useId();
  const idC = useId();
  const r = Number.parseFloat(rent);
  const c = Number.parseFloat(inflation);
  const ok = Number.isFinite(r) && r > 0 && Number.isFinite(c) && c >= 0;
  const pct = ok ? c + extra : 0;
  const rise = ok ? (r * pct) / 100 : 0;
  return (
    <figure className="ffc ffc-limit" data-fixed="" style={{ "--cc": colour }} aria-label={label}>
      <label htmlFor={idR}><span>A social rent (£ a week)</span><input id={idR} type="number" inputMode="decimal" min="0" step="1" value={rent} onChange={(e) => setRent(e.target.value)} /></label>
      <label htmlFor={idC}><span>Inflation (CPI) for the year, in per cent</span><input id={idC} type="number" inputMode="decimal" min="0" step="0.1" value={inflation} onChange={(e) => setInflation(e.target.value)} /></label>
      <div className="ffc-meter" aria-live="polite">
        <span className="ffc-meter-core" style={{ flexGrow: ok ? r : 1 }}><b>{ok ? `£${r.toFixed(2)}` : "£0"}</b><small>now, a week</small></span>
        <span className="ffc-meter-soc" style={{ flexGrow: ok ? Math.max(rise, r / 20) : 1 }}><b>{ok ? `+£${rise.toFixed(2)}` : "+£0"}</b><small>{ok ? `at most (${pct.toFixed(1)}%)` : "at most"}</small></span>
      </div>
      <p className="ffc-limit-sum" aria-live="polite">{ok ? `Inflation of ${c}% plus ${extra} percentage point lets a rent of £${r.toFixed(2)} rise by at most ${pct.toFixed(1)}%: £${rise.toFixed(2)} a week, taking it to £${(r + rise).toFixed(2)}. That is about £${(rise * 52).toFixed(0)} more over a year.` : "Enter a rent and an inflation figure to see the most it can rise."}</p>
    </figure>
  );
}

// What a graduate repays: 9% of earnings above the threshold for their loan plan. For earnings you type in.
const PLANS = [{ key: "p1", label: "Plan 1", threshold: 26900 }, { key: "p2", label: "Plan 2", threshold: 29385 }, { key: "p4", label: "Plan 4", threshold: 33795 }, { key: "p5", label: "Plan 5", threshold: 25000 }];
export function LoanRepay({ colour, label, rate = 9 }) {
  const [plan, setPlan] = useState("p2");
  const [pay, setPay] = useState("40000");
  const id = useId();
  const pl = PLANS.find((x) => x.key === plan);
  const n = Number.parseFloat(pay);
  const ok = Number.isFinite(n) && n >= 0;
  const over = ok ? Math.max(0, n - pl.threshold) : 0;
  const year = (over * rate) / 100;
  const money = (v) => `£${Math.round(v).toLocaleString("en-GB")}`;
  return (
    <figure className="ffc ffc-limit" data-fixed="" style={{ "--cc": colour }} aria-label={label}>
      <div className="ffc-plans" role="group" aria-label="Your student loan plan">
        {PLANS.map((x) => <button key={x.key} type="button" aria-pressed={x.key === plan} onClick={() => setPlan(x.key)}>{x.label}</button>)}
      </div>
      <label htmlFor={id}><span>What you earn in a year (£)</span><input id={id} type="number" inputMode="decimal" min="0" step="500" value={pay} onChange={(e) => setPay(e.target.value)} /></label>
      <div className="ffc-meter" aria-live="polite">
        <span className="ffc-meter-core" style={{ flexGrow: ok ? Math.max(pl.threshold, 1) : 1 }}><b>{money(pl.threshold)}</b><small>{pl.label} threshold</small></span>
        <span className="ffc-meter-soc" style={{ flexGrow: Math.max(over, ok ? n / 12 : 1) }}><b>{ok ? money(over) : "—"}</b><small>earned above it</small></span>
      </div>
      <p className="ffc-limit-sum" aria-live="polite">{ok ? (over > 0 ? `On ${money(n)} a year, ${rate}% of the ${money(over)} above the ${pl.label} threshold is ${money(year)} a year, or about ${money(year / 12)} a month.` : `On ${money(n)} a year, nothing is repaid: it is below the ${pl.label} threshold.`) : "Enter what you earn to see what is repaid."}</p>
    </figure>
  );
}
