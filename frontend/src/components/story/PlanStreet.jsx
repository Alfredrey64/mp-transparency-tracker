/** @jsxImportSource react */
// The picture at the top of Planning: an application next door followed from the form to the answer, and how often that answer is yes. Every figure is passed in by the page
// (components/explainers/planning.jsx), so the words and the picture cannot disagree.
import Mark from "../Mark";
import { useReducedMotion } from "motion/react";
import { useGo } from "./useGo";
import { useStepper } from "./useStepper";
import { PlanScene } from "./PlanScene";
import "../../planstreet.css";

const STEPS = [
  { title: "The form goes in", text: "Next door applies to the council to build an extension. The council checks it against its local plan and national policy." },
  { title: "Neighbours have their say", text: "Neighbours and others are consulted. You can comment, and the council has to take comments into account." },
  { title: "A decision is made", text: "Most are decided by planning officers. Some go to a committee of councillors. Most answers are yes." },
  { title: "If the answer is no", text: "The applicant can appeal to the Planning Inspectorate. A neighbour has no equivalent right to appeal a yes." },
];

export function PlanStreet({ why, figures }) {
  const [ref, go, box] = useGo(0.2);
  const reduced = useReducedMotion();
  const still = reduced || (typeof document !== "undefined" && document.documentElement.hasAttribute("data-calm"));
  const st = useStepper(STEPS.length, go, still, 3800, box);
  const { received, decided, granted, yes, onTime, period } = figures;
  return (
    <section ref={ref} className="ps" data-go={go} aria-labelledby="h-ps">
      <h2 id="h-ps">Next door wants to build. What happens?</h2>
      <p className="ps-why">{why}</p>
      <div className="ps-stage"><PlanScene step={st.step} still={still} label={`${STEPS[st.step].title}. ${STEPS[st.step].text}`} /></div>
      <ol className="ps-steps" data-running={st.running && !still ? "1" : undefined}>
        {STEPS.map((s, i) => (
          <li key={s.title}>
            <button type="button" aria-pressed={st.step === i} onClick={() => st.pick(i)}>
              <i aria-hidden="true">{i + 1}</i>
              <b>{s.title}</b>
              <small>{s.text}</small>
            </button>
          </li>
        ))}
      </ol>
      {!still && <div className="ps-foot"><button type="button" onClick={st.toggle}>{st.running ? "Pause" : "Play"}</button></div>}

      <div className="ps-odds">
        <h3>Out of every 100 decisions, {yes} were a yes</h3>
        <ol aria-hidden="true">
          {Array.from({ length: 100 }, (_, i) => (
            <li key={i} data-yes={i < yes ? "1" : undefined} style={{ "--i": i }}>
              <svg viewBox="0 0 20 20"><path className="ps-h-wall" d="M3 9.5h14V18H3z" /><path className="ps-h-roof" d="M1 10 10 2l9 8z" /><path className="ps-h-door" d="M8.5 18v-4.5h3V18z" /></svg>
            </li>
          ))}
        </ol>
        <p>{granted} granted out of {decided} decided, {period}. {received} applications came in.</p>
        <p className="ps-slow"><b>{onTime}</b> of big developments were decided within the 13 weeks. Counting times the council and applicant agreed to extend, it was 90%.</p>
      </div>

      <div className="ps-rights">
        <div data-can="1"><span aria-hidden="true"><Mark kind="yes" size={16} /></span><b>The applicant can appeal a no</b><small>To the Planning Inspectorate.</small></div>
        <div data-can="1"><span aria-hidden="true"><Mark kind="yes" size={16} /></span><b>A neighbour can comment</b><small>Before the decision, and it must be taken into account.</small></div>
        <div data-can="0"><span aria-hidden="true"><Mark kind="no" size={16} /></span><b>A neighbour cannot appeal a yes</b><small>There is no equivalent right for objectors.</small></div>
      </div>
    </section>
  );
}
