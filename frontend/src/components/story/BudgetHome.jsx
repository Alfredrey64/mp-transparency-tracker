/** @jsxImportSource react */
import { useReducedMotion } from "motion/react";
import { useGo } from "./useGo";
import { useStepper } from "./useStepper";
import BudgetScene from "./BudgetScenes";
import BudgetExtra from "./BudgetExtras";
import { currentRates } from "../../lib/currentRates";
import { lowData } from "../../lib/lowData";
import "../../budgethome.css";

// What a Budget changed for households: the changes listed down one side, and one large picture of whichever is chosen, with who it reaches and when it happens.
// It moves through them by itself until someone picks one. The facts and words are the page's own.
//
//   measures  [{ key, figure, label, title, text, who, colour, when?: { from, to, say } }]   `key` names the picture; `from`/`to` are months counted from October 2026

const MONTHS = 18; // October 2026 to April 2028, the stretch the "when" line covers
const MARKS = [{ at: 0, say: "Budget day" }, { at: 3, say: "Jan 2027" }, { at: 9, say: "Jul 2027" }, { at: 18, say: "Apr 2028" }];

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

// `ends` on a measure is the last day it runs, as announced. After that day it is marked as ended rather than left reading as current.
export default function BudgetHome({ measures, today = new Date().toISOString().slice(0, 10) }) {
  const [ref, go, box] = useGo(0.3);
  const still = useReducedMotion() || lowData() || (typeof document !== "undefined" && document.documentElement.hasAttribute("data-calm"));
  const st = useStepper(measures.length, go, still, 7000, box);
  const now = currentRates();
  const facts = { income: now.income && `${now.income} basic`, ni: now.ni && `${now.ni} main`, vat: now.vat && `${now.vat} VAT` };
  return (
    <figure ref={ref} className="bh" data-still={still ? "1" : undefined} data-running={st.running ? "1" : undefined}>
      <div className="bh-side">
        <div className="bh-picks" role="group" aria-label="Choose a change">
          {measures.map((m, i) => (
            <button key={m.key} type="button" aria-pressed={i === st.step} onClick={() => st.pick(i)} style={{ "--ac": m.colour }}>
              <b>{m.figure}</b>
              <span>{m.label}{m.ends && today > m.ends ? " (ended)" : ""}</span>
            </button>
          ))}
        </div>
        {!still && <div className="bh-ctl"><button type="button" onClick={st.toggle}>{st.running ? "Pause" : "Play through them"}</button></div>}
      </div>
      <div className="bh-says">
        {measures.map((m, i) => (
          <div key={m.key} className="bh-say" data-on={i === st.step ? "1" : undefined} style={{ "--ac": m.colour }}>
            <div className="bh-stage"><BudgetScene name={m.key} facts={facts} /></div>
            <div className="bh-words">
              <p className="bh-who"><span>Who it reaches</span>{m.who}</p>
              <h3>{m.title}</h3>
              <p>{m.text}</p>
              {m.ends && today > m.ends && <p className="bh-over">The date announced for the end of this has passed. It may have been extended since.</p>}
              <BudgetExtra name={m.key} />
              {m.when && <When when={m.when} />}
            </div>
          </div>
        ))}
      </div>
    </figure>
  );
}
