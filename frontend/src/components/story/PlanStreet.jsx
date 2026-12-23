/** @jsxImportSource react */
// The picture at the top of Planning: an application next door followed from the form to the answer, and how often that answer is yes. Every figure is passed in by the page
// (components/explainers/planning.jsx), so the words and the picture cannot disagree.
import { useSyncExternalStore } from "react";
import { useReducedMotion } from "motion/react";
import { useGo } from "./useGo";
import { useStepper } from "./useStepper";
import "../../planstreet.css";

const STEPS = [
  { title: "The form goes in", text: "Next door applies to the council to build an extension. The council checks it against its local plan and national policy." },
  { title: "Neighbours have their say", text: "Neighbours and others are consulted. You can comment, and the council has to take comments into account." },
  { title: "A decision is made", text: "Most are decided by planning officers. Some go to a committee of councillors. Most answers are yes." },
  { title: "If the answer is no", text: "The applicant can appeal to the Planning Inspectorate. A neighbour has no equivalent right to appeal a yes." },
];

const Person = ({ x, y, fill }) => (<g transform={`translate(${x} ${y})`}><circle cx="0" cy="-20" r="7" fill="#F3C9A5" /><path d="M-10 4c0-22 20-22 20 0z" fill={fill} /></g>);

function House({ x, roof, wall }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <rect x="8" y="132" width="104" height="92" fill={wall} />
      <path d="M0 136 60 88l60 48z" fill={roof} />
      {[22, 72].map((w) => <rect key={w} className="ps-window" x={w} y="148" width="26" height="24" rx="2" />)}
      <rect x="47" y="184" width="26" height="40" rx="2" fill="#2B3654" />
    </g>
  );
}

// On a phone the whole street would be too small to read, so the view moves along it to whatever each step is about.
const NARROW = "(max-width: 600px)";
const CLOSE = ["150 0 430 260", "0 0 430 260", "160 0 430 260", "262 0 490 260"];
const watchNarrow = (tell) => {
  const q = window.matchMedia?.(NARROW);
  q?.addEventListener?.("change", tell);
  return () => q?.removeEventListener?.("change", tell);
};
const isNarrow = () => Boolean(window.matchMedia?.(NARROW)?.matches);

function Scene({ step }) {
  const narrow = useSyncExternalStore(watchNarrow, isNarrow, () => false);
  return (
    <svg viewBox={narrow ? CLOSE[step] : "0 0 760 260"} role="img" aria-label={`${STEPS[step].title}. ${STEPS[step].text}`}>
      <circle cx="702" cy="38" r="15" fill="#FFE7A8" opacity="0.9" />
      <rect x="0" y="224" width="760" height="36" fill="#1C2A45" />
      <rect x="0" y="224" width="760" height="4" fill="#3C5483" />
      <House x={18} roof="#7E5A9B" wall="#C9B8DA" />
      <Person x={53} y={170} fill="#4C7BD9" />
      <House x={176} roof="#B5533C" wall="#E9C9A8" />
      {/* the extension: a dashed outline until the council says yes */}
      <g className="ps-ext">
        <rect x="290" y="166" width="62" height="58" />
        <path d="M286 168 294 152h54l8 16z" />
        <rect x="306" y="180" width="30" height="24" className="ps-window" />
      </g>
      {/* the site notice on its post */}
      <path d="M376 224V158" stroke="#8FA3CC" strokeWidth="4" />
      <g className="ps-notice"><rect x="362" y="150" width="28" height="36" rx="3" fill="#FFD84D" /><path d="M367 160h18M367 167h18M367 174h12" stroke="#5B4400" strokeWidth="2.4" /></g>
      {/* the council */}
      <g>
        <path d="M430 116 500 82l70 34z" fill="#D9E2F4" />
        <rect x="436" y="116" width="128" height="10" fill="#B9C6E2" />
        {[446, 474, 502, 530].map((c) => <rect key={c} x={c} y="126" width="16" height="90" fill="#E7EDF9" />)}
        <rect x="430" y="216" width="140" height="8" fill="#B9C6E2" />
        <text x="500" y="246" className="ps-cap">The council</text>
      </g>
      {/* the Planning Inspectorate */}
      <g className="ps-insp">
        <rect x="642" y="142" width="92" height="82" rx="3" fill="#35507F" />
        {[652, 682, 712].map((c) => [154, 182].map((r) => <rect key={`${c}-${r}`} x={c} y={r} width="14" height="16" fill="#C9D8F6" />))}
        <circle cx="688" cy="132" r="16" fill="#E2A93B" /><path d="M681 132l5 5 9-10" fill="none" stroke="#1B2A3A" strokeWidth="3" />
        <text x="688" y="246" className="ps-cap">Inspectorate</text>
      </g>

      {step === 0 && (
        <g className="ps-letter"><rect x="-17" y="-12" width="34" height="24" rx="3" fill="#fff" /><path d="M-15 -10 0 2l15-12" fill="none" stroke="#2C5F9E" strokeWidth="2.4" /></g>
      )}
      {step === 1 && [[53, 96, 0], [236, 66, 0.35], [376, 118, 0.7]].map(([bx, by, delay]) => (
        <g key={bx} className="ps-bubble" style={{ animationDelay: `${delay}s` }}>
          <path d={`M${bx - 26} ${by - 16}h52a9 9 0 0 1 9 9v12a9 9 0 0 1-9 9h-34l-10 12 1-12h-9a9 9 0 0 1-9-9v-12a9 9 0 0 1 9-9z`} fill="#fff" />
          {[-13, 0, 13].map((d) => <circle key={d} cx={bx + d} cy={by - 1} r="3.4" fill="#4C7BD9" />)}
        </g>
      ))}
      {step === 2 && (
        <g className="ps-stamp"><g transform="rotate(-9 320 112)"><rect x="276" y="90" width="88" height="44" rx="8" fill="#1F7A5B" /><text x="320" y="121" className="ps-yes">Yes</text></g></g>
      )}
      {step === 3 && (
        <>
          <g className="ps-stamp"><g transform="rotate(-9 320 112)"><rect x="276" y="90" width="88" height="44" rx="8" fill="#A8364B" /><text x="320" y="121" className="ps-yes">No</text></g></g>
          <path className="ps-appeal" d="M330 82C420 14 580 24 668 108" />
          <path d="m656 106 16 8-2-19z" fill="#FFD98A" />
          <text x="500" y="36" className="ps-cap ps-cap-gold">Appeal</text>
        </>
      )}
    </svg>
  );
}

export function PlanStreet({ why, figures }) {
  const [ref, go] = useGo(0.2);
  const reduced = useReducedMotion();
  const still = reduced || (typeof document !== "undefined" && document.documentElement.hasAttribute("data-calm"));
  const st = useStepper(STEPS.length, go, still, 3800);
  const { received, decided, granted, yes, onTime, period } = figures;
  return (
    <section ref={ref} className="ps" data-go={go} aria-labelledby="h-ps">
      <h2 id="h-ps">Next door wants to build. What happens?</h2>
      <p className="ps-why">{why}</p>
      <div className="ps-stage" data-step={st.step}><Scene key={st.step} step={st.step} /></div>
      <ol className="ps-steps">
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
              <svg viewBox="0 0 20 20"><path d="M2 9.5 10 3l8 6.5V18H2z" /></svg>
            </li>
          ))}
        </ol>
        <p>{granted} granted out of {decided} decided, {period}. {received} applications came in.</p>
        <p className="ps-slow"><b>{onTime}</b> of big developments were decided within the 13 weeks. Counting times the council and applicant agreed to extend, it was 90%.</p>
      </div>

      <div className="ps-rights">
        <div data-can="1"><span aria-hidden="true">✓</span><b>The applicant can appeal a no</b><small>To the Planning Inspectorate.</small></div>
        <div data-can="1"><span aria-hidden="true">✓</span><b>A neighbour can comment</b><small>Before the decision, and it must be taken into account.</small></div>
        <div data-can="0"><span aria-hidden="true">✕</span><b>A neighbour cannot appeal a yes</b><small>There is no equivalent right for objectors.</small></div>
      </div>
    </section>
  );
}
