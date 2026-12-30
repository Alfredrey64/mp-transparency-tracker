/** @jsxImportSource react */
import FlowIcon from "./FlowIcons";
import "../../fundingroute.css";
import { useId, useState } from "react";
import { useReducedMotion } from "motion/react";
import { useGo } from "./useGo";
import { useStepper } from "./useStepper";
import "../../fundingart.css";
import Glyph from "../Glyph";

// The "how it works in detail" pictures on the funding page: the money cascading down from tier to tier, and small workings for one town, one school and one nation.
// Every word and number is passed in by the page, which takes it from the official documents it lists. Class prefix: ffd-
//   Cascade        tiers of boxes, with money falling from each tier to the next
//   TownNeed       two towns side by side: how much more the NHS formula counts a town with more older residents
//   SchoolBudget   one school's budget built up from the national funding formula's own rates
//   BarnettChain   the Barnett formula for one nation as a chain of multiplications
//   DecisionLadder the bodies that decide, one after another: who runs each, what it decides, the money it controls, how it decides and who checks it

// The route a pound takes, top to bottom: a numbered step for each pair of hands it passes through, a sentence saying what happens at that step, and a box for each body with what
// it is. Coins run down the pipe from one step to the next.
export function Cascade({ tiers, colour, label, note }) {
  const [ref, go] = useGo(0.05);
  return (
    <figure ref={ref} className="ffd ffd-cascade" data-go={go} style={{ "--cc": colour }} aria-label={label}>
      <ol className="frt">
        {tiers.map((t, i) => (
          <li key={t.label} className="frt-step" data-first={i === 0 ? "1" : undefined} data-last={i === tiers.length - 1 ? "1" : undefined}>
            <span className="frt-rail" aria-hidden="true">
              <b><Glyph text={i + 1} /></b>
              {i < tiers.length - 1 && <span className="frt-pipe"><span /></span>}
            </span>
            <div className="frt-body">
              <h3 className="frt-label">{t.label}</h3>
              {t.about && <p className="frt-about">{t.about}</p>}
              <div className="ffd-nodes" data-n={t.nodes.length}>
                {t.nodes.map((n) => (
                  <div key={n.name} className="ffd-node">
                    <span className="frt-ico"><FlowIcon name={n.name} /></span>
                    <b>{n.name}</b>
                    {n.figure && <strong>{n.figure}</strong>}
                    {n.text && <span>{n.text}</span>}
                  </div>
                ))}
              </div>
            </div>
          </li>
        ))}
      </ol>
      {note && <figcaption>{note}</figcaption>}
    </figure>
  );
}

const OLD = new Set(["65-69", "70-74", "75-79", "80-84", "85+"]);

// curve  [{ age, male, female }]  NHS England's modelled general and acute cost per head by age group; the weight of an age group is the average of the two sexes.
export function TownNeed({ curve, colour, label }) {
  const [a, setA] = useState(12);
  const [b, setB] = useState(32);
  const id = useId();
  const avg = (rows) => rows.reduce((t, r) => t + (r.male + r.female) / 2, 0) / rows.length;
  const young = avg(curve.filter((c) => !OLD.has(c.age)));
  const old = avg(curve.filter((c) => OLD.has(c.age)));
  const weight = (share) => ((1 - share / 100) * young + (share / 100) * old) / young;
  const top = weight(50);
  const towns = [["Town A", a, setA], ["Town B", b, setB]];
  return (
    <figure className="ffd ffd-town" style={{ "--cc": colour }} aria-label={label}>
      <div className="ffd-town-pair">
        {towns.map(([name, v, set]) => (
          <div key={name} className="ffd-town-card">
            <b className="ffd-town-name">{name}</b>
            <div className="ffd-people" aria-hidden="true">
              {Array.from({ length: 20 }, (_, i) => <i key={i} data-old={i < Math.round(v / 5) ? "1" : "0"} />)}
            </div>
            <label htmlFor={`${id}-${name}`}>People aged 65 or over: <b>{v}%</b></label>
            <input id={`${id}-${name}`} type="range" min="0" max="50" step="1" value={v} onChange={(e) => set(Number(e.target.value))} />
            <span className="ffd-town-bar" aria-hidden="true"><i style={{ width: `${(weight(v) / top) * 100}%` }} /></span>
            <p className="ffd-town-fig">×{weight(v).toFixed(2)}<small> hospital-care weight per resident</small></p>
          </div>
        ))}
      </div>
      <p className="ffd-town-sum" aria-live="polite">
        {a === b
          ? "Both towns have the same age mix, so the formula counts them the same per resident."
          : `Per resident, the formula counts ${a < b ? "Town B" : "Town A"} as ${(Math.max(weight(a), weight(b)) / Math.min(weight(a), weight(b))).toFixed(2)} times ${a < b ? "Town A" : "Town B"}, for hospital care alone.`}
      </p>
      <figcaption>Illustration using NHS England's modelled hospital-care cost per head by age and sex (the average of the two), with everyone under 65 counted at the average of their age groups. The real formula also weighs need over and above age.</figcaption>
    </figure>
  );
}

const money = (n) => `£${Math.round(n).toLocaleString("en-GB")}`;

// rates  { primary: { basic: [[label, amount]], fsm, fsm6 }, secondary: { basic: [...], fsm, fsm6 }, lump }
export function SchoolBudget({ rates, colour, label }) {
  const [phase, setPhase] = useState("primary");
  const [counts, setCounts] = useState({ primary: [210], secondary: [450, 300] });
  const [fsm, setFsm] = useState(20);
  const [fsm6, setFsm6] = useState(30);
  const id = useId();
  const r = rates[phase];
  const pupils = counts[phase];
  const total = pupils.reduce((t, n) => t + (Number.isFinite(n) ? n : 0), 0);
  const nFsm = Math.round((total * fsm) / 100);
  const nFsm6 = Math.max(nFsm, Math.round((total * fsm6) / 100));
  const rows = [
    ...r.basic.map(([name, amount], i) => ({ name: `Basic amount, ${name}`, n: pupils[i] || 0, rate: amount })),
    { name: "Lump sum for the school", n: 1, rate: rates.lump },
    { name: "Eligible for free school meals now", n: nFsm, rate: r.fsm },
    { name: "Eligible in the last six years", n: nFsm6, rate: r.fsm6 },
  ].map((x) => ({ ...x, sum: x.n * x.rate }));
  const sum = rows.reduce((t, x) => t + x.sum, 0);
  const setN = (i, v) => setCounts((c) => ({ ...c, [phase]: c[phase].map((n, j) => (j === i ? Math.max(0, Math.min(3000, Number.parseInt(v, 10) || 0)) : n)) }));
  return (
    <figure className="ffd ffd-school" style={{ "--cc": colour }} aria-label={label}>
      <div className="ffd-school-in">
        <div className="ffd-switch" role="group" aria-label="Type of school">
          {[["primary", "A primary school"], ["secondary", "A secondary school"]].map(([k, t]) => <button key={k} type="button" aria-pressed={phase === k} onClick={() => setPhase(k)}>{t}</button>)}
        </div>
        {r.basic.map(([name], i) => (
          <label key={name} htmlFor={`${id}-p${i}`}><span>Pupils in {name}</span>
            <input id={`${id}-p${i}`} type="number" inputMode="numeric" min="0" max="3000" value={pupils[i]} onChange={(e) => setN(i, e.target.value)} />
          </label>
        ))}
        <label htmlFor={`${id}-f`}><span>Pupils eligible for free school meals now: <b>{fsm}%</b></span>
          <input id={`${id}-f`} type="range" min="0" max="60" value={fsm} onChange={(e) => setFsm(Number(e.target.value))} />
        </label>
        <label htmlFor={`${id}-s`}><span>Pupils eligible at any time in the last six years: <b>{Math.max(fsm, fsm6)}%</b></span>
          <input id={`${id}-s`} type="range" min="0" max="80" value={Math.max(fsm, fsm6)} onChange={(e) => setFsm6(Number(e.target.value))} />
        </label>
      </div>
      <ul className="ffd-school-out" aria-live="polite">
        {rows.map((x) => (
          <li key={x.name}>
            <span>{x.name}<small>{x.n === 1 && x.name.startsWith("Lump") ? "" : `${x.n.toLocaleString("en-GB")} × ${money(x.rate)}`}</small></span>
            <span className="ffd-school-bar" aria-hidden="true"><i style={{ width: `${sum ? (x.sum / sum) * 100 : 0}%` }} /></span>
            <b>{money(x.sum)}</b>
          </li>
        ))}
        <li className="ffd-school-total"><span>These factors alone<small>{total ? `${money(sum / total)} for every pupil` : "Enter some pupils"}</small></span><span /><b>{money(sum)}</b></li>
      </ul>
      <figcaption>Only some of the formula's factors: it also pays for pupils with low prior attainment or English as an additional language, for sparse areas, for buildings, and adjusts for local costs. A council's own local formula then sets each school's actual budget.</figcaption>
    </figure>
  );
}

// nation  { key, label, colour, share, factors: [number], factorNames: [string] }
export function BarnettChain({ nations, change = 100, label }) {
  const [pick, setPick] = useState(nations[0].key);
  const n = nations.find((x) => x.key === pick) ?? nations[0];
  const steps = [
    { t: `£${change}m`, s: "change in UK government spending on a comparable service in England" },
    { t: `${(n.share * 100).toFixed(2)}%`, s: `${n.label}'s population as a share of England's` },
    ...n.factors.map((f, i) => ({ t: `${f}`, s: n.factorNames[i] })),
  ];
  const out = change * n.factors.reduce((a, b) => a * b, n.share);
  return (
    <figure className="ffd ffd-chain" style={{ "--cc": n.colour }} aria-label={label}>
      <div className="ffd-switch" role="group" aria-label="Choose a nation">
        {nations.map((x) => <button key={x.key} type="button" aria-pressed={x.key === pick} style={{ "--tc": x.colour }} onClick={() => setPick(x.key)}>{x.label}</button>)}
      </div>
      <ol className="ffd-chain-row" key={n.key}>
        {steps.map((st, i) => (
          <li key={st.s} style={{ "--i": i }}>
            {i > 0 && <span className="ffd-op" aria-hidden="true">×</span>}
            <div className="ffd-chip"><b>{st.t}</b><span>{st.s}</span></div>
          </li>
        ))}
        <li style={{ "--i": steps.length }}>
          <span className="ffd-op" aria-hidden="true">=</span>
          <div className="ffd-chip ffd-chip-out"><b>£{out.toFixed(2)}m</b><span>added to {n.label}'s block grant</span></div>
        </li>
      </ol>
      <figcaption>The worked example in the Treasury's Statement of funding policy, for a service that is fully devolved. Try your own figures in the calculator below.</figcaption>
    </figure>
  );
}

const ROWS = [
  ["who", "Who runs it"],
  ["decides", "What it decides"],
  ["money", "The money"],
  ["why", "What guides it"],
  ["how", "How it decides"],
  ["checks", "Who checks it"],
];

// One small picture for each kind of row, so the six rows can be told apart at a glance.
function RowIcon({ k }) {
  const p = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.9, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" };
  if (k === "who") return <svg {...p}><circle cx="12" cy="8" r="3.6" /><path d="M5 20c0-4 3-6.4 7-6.4s7 2.4 7 6.4" /></svg>;
  if (k === "decides") return <svg {...p}><path d="M12 4v6" /><path d="M12 10 6 15v5M12 10l6 5v5" /><circle cx="12" cy="4" r="1.2" /></svg>;
  if (k === "money") return <svg {...p} className="ffd-lad-spin"><circle cx="12" cy="12" r="8.6" /><path d="M14.6 8.6c-.4-.9-1.3-1.4-2.3-1.4-1.4 0-2.4.9-2.4 2.3V12m0 0H8.4m1.5 0v3.1c0 1-.5 1.7-1.6 2.1h7M9.9 12h3" /></svg>;
  if (k === "why") return <svg {...p}><circle cx="12" cy="12" r="8" /><path d="m15.5 8.5-2 5-5 2 2-5z" /></svg>;
  if (k === "how") return <svg {...p}><circle cx="8" cy="9" r="2.8" /><circle cx="16.5" cy="9" r="2.8" /><path d="M3 19c0-3 2.2-4.8 5-4.8M21 19c0-3-2.2-4.8-4.5-4.8M8.5 19c0-2.6 1.6-4.2 3.8-4.2" /></svg>;
  return <svg {...p}><circle cx="10.5" cy="10.5" r="6" /><path d="m15 15 5 5" /><path className="ffd-lad-tick" d="m8 10.6 1.8 1.8L13.2 8.8" /></svg>;
}

// The deciding bodies for one service, one after another. A list of the bodies sits beside a panel that shows the one in turn: it steps on by itself, and a press on any body stops it there.
// All the panels share one grid cell, so the picture stays the height of the tallest and nothing below it jumps.
export function DecisionLadder({ levels, colour, label, note }) {
  const [ref, go, box] = useGo(0.2);
  const calm = useReducedMotion();
  // On a phone the tour does not step on by itself: each step is a different height, so it would shove the page below it up and down while it is being read.
  const phone = typeof window !== "undefined" && window.matchMedia("(max-width: 860px)").matches;
  const st = useStepper(levels.length, go, calm || phone, 9000, box);
  return (
    <figure ref={ref} className="ffd ffd-lad" data-go={go} data-run={st.running ? "1" : "0"} style={{ "--cc": colour }} aria-label={label}>
      <div className="ffd-lad-grid">
        <ol className="ffd-lad-list">
          {levels.map((l, i) => (
            <li key={l.name} data-on={i === st.step ? "1" : "0"} data-done={i < st.step ? "1" : "0"}>
              <button type="button" aria-pressed={i === st.step} onClick={() => st.pick(i)}>
                <span className="ffd-lad-n"><Glyph text={i + 1} /></span>
                <span className="ffd-lad-t"><b>{l.name}</b><small>{l.level}</small></span>
              </button>
              {i < levels.length - 1 && <span className="ffd-lad-pipe" aria-hidden="true"><i /><i /></span>}
            </li>
          ))}
        </ol>
        <div className="ffd-lad-panels">
          {levels.map((l, i) => (
            <section key={l.name} className="ffd-lad-panel" data-on={i === st.step ? "1" : "0"} aria-hidden={i === st.step ? undefined : "true"}>
              <h3><span>{i + 1}</span>{l.name}<em className="ffd-lad-where" aria-hidden="true">{levels.map((_, q) => <i key={q} data-at={q === i ? "1" : "0"} data-past={q < i ? "1" : "0"} />)}</em></h3>
              <dl>
                {ROWS.filter(([k]) => l[k]).map(([k, name], r) => (
                  <div key={k} className={`ffd-lad-row ffd-lad-${k}`} style={{ "--r": r }}>
                    <dt><span className="ffd-lad-ic"><RowIcon k={k} /></span>{name}</dt>
                    <dd>{l[k]}{k === "money" && <span className="ffd-lad-coins" aria-hidden="true"><i /><i /><i /></span>}</dd>
                  </div>
                ))}
              </dl>
              <button type="button" className="ffd-lad-next" tabIndex={i === st.step ? 0 : -1} onClick={() => st.pick(i < levels.length - 1 ? i + 1 : 0)}>
                {i < levels.length - 1 ? <>Next: <b>{levels[i + 1].name}</b></> : <>Back to the start: <b>{levels[0].name}</b></>}
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </button>
            </section>
          ))}
          <span className="ffd-lad-timer" key={st.step} aria-hidden="true" />
        </div>
      </div>
      <p className="ffd-lad-ctl"><button type="button" onClick={st.toggle}>{st.running ? "Pause the tour" : "Play the tour"}</button><span>Press any body in the list to see how it decides.</span></p>
      {note && <figcaption>{note}</figcaption>}
    </figure>
  );
}
