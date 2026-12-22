/** @jsxImportSource react */
import { useReducedMotion } from "motion/react";
import { useGo } from "./useGo";
import { useStepper } from "./useStepper";
import { lowData } from "../../lib/lowData";
import "../../budgethome.css";

// What a Budget changed for households, as a street you can walk along: each measure is a thing in the picture (a signpost, a light, a letter, a pay slip, a car, a bank),
// and choosing one lights it up and explains it underneath, with when it happens. It tours by itself until someone picks one. The facts and words are the page's own.
//
//   measures  [{ key, figure, label, title, text, when?: { from, to, say } }]   `key` names the thing in the picture; `from`/`to` are months counted from October 2026

const MONTHS = 18; // October 2026 to April 2028, the stretch the "when" line covers
const MARKS = [{ at: 0, say: "Budget day" }, { at: 3, say: "Jan 2027" }, { at: 9, say: "Jul 2027" }, { at: 18, say: "Apr 2028" }];

// Where each thing stands, and the middle of the light that falls on it.
const SPOTS = { rates: [70, 205], power: [190, 185], payment: [288, 222], pay: [412, 205], fuel: [545, 232], bank: [712, 185] };

function Thing({ name, on, pick, children }) {
  return (
    <g className="bh-thing" data-on={on === name ? "1" : undefined} onClick={() => pick(name)}>
      {children}
    </g>
  );
}

function Street({ on, pick }) {
  const [x, y] = SPOTS[on];
  return (
    <svg className="bh-street" viewBox="0 0 800 300" aria-hidden="true" focusable="false">
      <rect width="800" height="300" className="bh-sky" />
      {[[40, 40], [130, 70], [250, 34], [370, 60], [480, 30], [590, 66], [665, 36], [760, 62]].map(([cx, cy]) => <circle key={cx} cx={cx} cy={cy} r="1.6" className="bh-star" />)}
      <rect y="258" width="800" height="42" className="bh-road" />
      <path d="M0 279H800" className="bh-lane" />
      <circle className="bh-glow" cx="0" cy="0" r="78" style={{ transform: `translate(${x}px, ${y}px)` }} />

      <Thing name="rates" on={on} pick={pick}>
        <rect x="66" y="176" width="8" height="82" className="bh-post" />
        <rect x="24" y="142" width="92" height="56" rx="8" className="bh-sign" />
        <path d="M58 167v-6a12 12 0 0 1 24 0v6" className="bh-shackle" />
        <rect x="55" y="166" width="30" height="24" rx="4" className="bh-lock" />
        <circle cx="70" cy="176" r="3.4" className="bh-dark" />
        <path d="M70 176v7" className="bh-keyway" />
      </Thing>

      {/* the house: its walls belong to nobody, the lit window and the letter are two of the measures */}
      <path d="M130 258V150L230 82 330 150V258Z" className="bh-wall" />
      <path d="M116 156 230 76 344 156 334 168 230 96 126 168Z" className="bh-roof" />
      <rect x="282" y="94" width="18" height="40" className="bh-wall" />
      <Thing name="power" on={on} pick={pick}>
        <rect x="160" y="160" width="60" height="54" rx="4" className="bh-window" />
        <path d="M190 160v54M160 187h60" className="bh-frame" />
        <circle cx="190" cy="180" r="9" className="bh-bulb" />
        <path d="M186 189h8M187 193h6" className="bh-frame" />
        {[[-18, -6], [-12, -18], [0, -23], [12, -18], [18, -6]].map(([dx, dy]) => <path key={`${dx}`} d={`M${190 + dx * 0.72} ${180 + dy * 0.72}L${190 + dx} ${180 + dy}`} className="bh-ray" />)}
      </Thing>
      <rect x="252" y="178" width="46" height="80" rx="3" className="bh-door" />
      <circle cx="290" cy="220" r="3" className="bh-knob" />
      <Thing name="payment" on={on} pick={pick}>
        <g className="bh-letter">
          <rect x="262" y="208" width="54" height="36" rx="3" className="bh-paper" />
          <path d="M262 210l27 18 27-18" className="bh-ink" />
          <circle cx="314" cy="208" r="13" className="bh-coin" />
          <text x="314" y="213" className="bh-mark">£</text>
        </g>
      </Thing>

      <Thing name="pay" on={on} pick={pick}>
        <circle cx="404" cy="176" r="13" className="bh-skin" />
        <path d="M386 232v-28q0-13 18-13t18 13v28z" className="bh-coat" />
        <path d="M392 232h9v26h-9zM407 232h9v26h-9z" className="bh-legs" />
        <rect x="418" y="196" width="28" height="36" rx="3" className="bh-paper" />
        <path d="M423 204h18M423 211h18M423 218h12" className="bh-ink" />
        <path d="M441 190v-22M434 175l7-8 7 8" className="bh-up" />
      </Thing>

      <Thing name="fuel" on={on} pick={pick}>
        <path d="M466 244v-16q0-7 8-8l12-3 16-20q4-5 11-5h30q7 0 11 5l14 19 12 3q8 2 8 10v15z" className="bh-car" />
        <path d="M503 215l11-15q2-3 6-3h10v18zM537 197h8q4 0 7 4l10 14h-25z" className="bh-glass" />
        {[490, 562].map((cx) => <g key={cx}><circle cx={cx} cy="245" r="13" className="bh-tyre" /><circle cx={cx} cy="245" r="5" className="bh-hub" /></g>)}
        <rect x="602" y="180" width="30" height="78" rx="4" className="bh-pump" />
        <rect x="607" y="188" width="20" height="16" rx="2" className="bh-paper" />
        <path d="M632 206h7q5 0 5 6v24q0 6-6 6" className="bh-hose" />
      </Thing>

      <Thing name="bank" on={on} pick={pick}>
        <path d="M650 146 712 110 774 146Z" className="bh-stone" />
        <rect x="654" y="146" width="116" height="12" className="bh-stone" />
        {[662, 690, 718, 746].map((cx) => <rect key={cx} x={cx} y="160" width="14" height="84" className="bh-column" />)}
        <rect x="648" y="244" width="128" height="14" className="bh-stone" />
        <text x="712" y="139" className="bh-mark">£</text>
      </Thing>
    </svg>
  );
}

function When({ when }) {
  return (
    <div className="bh-when">
      <p>{when.say}</p>
      <div className="bh-line" aria-hidden="true">
        <i style={{ left: `${(when.from / MONTHS) * 100}%`, width: `${((when.to - when.from) / MONTHS) * 100}%` }} data-open={when.open ? "1" : undefined} />
        {MARKS.map((m) => <span key={m.say} style={{ left: `${(m.at / MONTHS) * 100}%` }}>{m.say}</span>)}
      </div>
    </div>
  );
}

// The little picture that goes with a measure, where its own facts make one.
function Extra({ name }) {
  if (name === "rates") return <ul className="bh-held">{["Income tax", "National Insurance", "VAT"].map((t) => <li key={t}><b>{t}</b>no increase</li>)}</ul>;
  if (name === "payment") {
    return (
      <div className="bh-bands">
        <ol aria-label="Council tax bands: A to D get the payment">{["A", "B", "C", "D", "E", "F", "G", "H"].map((b) => <li key={b} data-gets={b <= "D" ? "1" : undefined}>{b}</li>)}</ol>
        <p>Homes in England in bands A to D get it. Your council tax bill shows your band.</p>
      </div>
    );
  }
  if (name === "pay") return <div className="bh-bars"><div><i style={{ height: "62%" }} /><span>Before</span></div><div><i data-new="1" style={{ height: `${62 * 1.039}%` }} /><span>3.9% more</span></div></div>;
  if (name === "bank") return <div className="bh-bars"><div><i style={{ height: "40%" }} /><span>3% now</span></div><div><i data-new="1" style={{ height: "80%" }} /><span>6% from 2027</span></div></div>;
  return null;
}

// `ends` on a measure is the last day it runs, as announced. After that day it is marked as ended rather than left reading as current.
export default function BudgetHome({ measures, today = new Date().toISOString().slice(0, 10) }) {
  const [ref, go] = useGo(0.3);
  const still = useReducedMotion() || lowData() || (typeof document !== "undefined" && document.documentElement.hasAttribute("data-calm"));
  const st = useStepper(measures.length, go, still, 6000);
  const on = measures[st.step].key;
  const pick = (key) => st.pick(measures.findIndex((m) => m.key === key));
  return (
    <figure ref={ref} className="bh" data-still={still ? "1" : undefined}>
      <Street on={on} pick={pick} />
      <div className="bh-picks" role="group" aria-label="Choose a change">
        {measures.map((m, i) => (
          <button key={m.key} type="button" aria-pressed={i === st.step} onClick={() => st.pick(i)}>
            <b>{m.figure}</b>
            <span>{m.label}{m.ends && today > m.ends ? " (ended)" : ""}</span>
          </button>
        ))}
      </div>
      <div className="bh-says">
        {measures.map((m, i) => (
          <div key={m.key} className="bh-say" data-on={i === st.step ? "1" : undefined}>
            <div>
              <h3>{m.title}</h3>
              <p>{m.text}</p>
              {m.ends && today > m.ends && <p className="bh-over">The date announced for the end of this has passed. It may have been extended since.</p>}
              {m.when && <When when={m.when} />}
            </div>
            <Extra name={m.key} />
          </div>
        ))}
      </div>
      {!still && <div className="bh-ctl"><button type="button" onClick={st.toggle}>{st.running ? "Pause the tour" : "Tour the changes"}</button></div>}
    </figure>
  );
}
