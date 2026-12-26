/** @jsxImportSource react */
import { useState } from "react";
import { useReducedMotion } from "motion/react";
import { useGo } from "./useGo";
import { useStepper } from "./useStepper";
import { lowData } from "../../lib/lowData";
import "../../judgetest.css";

// The picture at the top of "Courts and the constitution": send something to court and see whether a judge can cancel it. Three things can be sent, and each gives a different
// journey: a minister's decision and a minister's rules can be cancelled and end in the bin; an Act of Parliament cannot, and goes back to Parliament whole with a note on it.
// It plays through the three by itself while on screen and can be picked. With calmer motion nothing moves: the picture shows how each journey ends.
// Sources for the answers are listed on the page (components/explainers/constitution.jsx).

const CASES = [
  {
    key: "decision", colour: "#4F86E0", tab: "A minister’s decision", eg: "For example, refusing a licence", answer: "Yes", from: "Government", to: "Cancelled",
    title: "The court can cancel it, if it was unlawful",
    text: "A judge looks at whether the decision broke the law. If it did, the High Court can make a quashing order, which cancels it.",
    then: "The court can send the matter back to be decided again, properly this time.",
  },
  {
    key: "rules", colour: "#9B7BE0", tab: "A minister’s rules", eg: "Regulations made under an Act", answer: "Yes", from: "Government", to: "Cancelled",
    title: "The court can cancel them, if they are unlawful",
    text: "Ministers can only make rules that an Act allows them to make. If the rules go further, or break the law, a court can quash them.",
    then: "Parliament’s Act stays. It is the minister’s rules made under it that fall.",
  },
  {
    key: "act", colour: "#E2B04A", tab: "An Act of Parliament", eg: "A law passed by Parliament", answer: "No", from: "Parliament", to: "Back to Parliament",
    title: "The court cannot strike it down",
    text: "If the Act clashes with human rights, senior courts can say so in a declaration of incompatibility. The law stays in force all the same.",
    then: "Parliament and ministers decide whether to change the law.",
  },
];

const PAPER = "M-28-36H28V36H-28Z";
const LEFT = "M-28-36H4L-6-18 6 0-6 18 4 36H-28Z";
const RIGHT = "M4-36H28V36H4L-6 18 6 0-6-18Z";

function Sheet({ kind }) {
  return (
    <>
      <path className="jt-sheet" d={PAPER} />
      <rect x="-28" y="-36" width="56" height="13" fill="var(--jc)" />
      <path className="jt-ink" d="M-18-12H18M-18-2H18M-18 8H10M-18 18H14" />
      {kind === "act" && <><circle cx="12" cy="24" r="8" fill="#B5432F" /><circle cx="12" cy="24" r="4" fill="none" stroke="#fff" strokeWidth="1.5" /></>}
    </>
  );
}

function Government() {
  return (
    <g className="jt-house">
      <path d="M-70 -92L0 -128L70 -92Z" />
      <rect x="-70" y="-92" width="140" height="12" />
      {[-56, -28, 0, 28, 56].map((x) => <rect key={x} x={x - 6} y="-80" width="12" height="70" rx="2" />)}
      <rect x="-74" y="-10" width="148" height="10" />
    </g>
  );
}

function Commons() {
  return (
    <g className="jt-house">
      <path d="M38 -150l13 26h-26zM28 -124h20v124h-20z" />
      <path d="M-70 -76h98v76h-98zM-70 -76l8-14 8 14 8-14 8 14 8-14 8 14 8-14 8 14 8-14 8 14 8-14 8 14z" />
      {[-56, -36, -16, 4].map((x) => <path key={x} className="jt-window" d={`M${x} -18v-28q6-11 12 0v28z`} />)}
      <circle className="jt-window" cx="38" cy="-104" r="7" />
    </g>
  );
}

function Scene({ c }) {
  const act = c.key === "act";
  return (
    <svg className="jt-svg" viewBox="0 0 800 300" role="img" aria-label={`${c.tab} is taken to court. ${c.title}.`}>
      <rect className="jt-floor" x="0" y="262" width="800" height="38" />
      <g transform="translate(100 262)">{act ? <Commons /> : <Government />}</g>
      {act && <g className="jt-back" transform="translate(700 262)"><Commons /></g>}

      {/* the court: an arched panel, the judge behind a high bench, and the gavel */}
      <path className="jt-arch" d="M290 262V90q0-70 110-70t110 70v172z" />
      <g className="jt-scales"><path d="M400 34v30M380 40h40M380 40l-9 18h18zM420 40l-9 18h18z" /></g>
      <g className="jt-judge">
        <path className="jt-robe" d="M338 180q4-52 47-56 43 4 47 56z" />
        <path className="jt-bands" d="M378 126h14l-2 24h-4l-1-10-1 10h-4z" />
        <circle className="jt-face" cx="385" cy="103" r="20" />
        <path className="jt-wig" d="M362 100q0-27 23-27t23 27l-3 16q-6-4-5-13 0-12-15-12t-15 12q1 9-5 13z" />
        {[-20, 20].map((dx) => [108, 119].map((y) => <circle key={`${dx}${y}`} className="jt-curl" cx={385 + dx} cy={y} r="6" />))}
        <path className="jt-eyes" d="M377 103h4M389 103h4M381 113q4 2 8 0" />
      </g>
      <path className="jt-bench" d="M282 168h236v14h-8v80H290v-80h-8z" />
      <path className="jt-panel" d="M304 196h54v50h-54zM373 196h54v50h-54zM442 196h54v50h-54z" />
      <rect className="jt-block" x="310" y="160" width="34" height="8" rx="3" />
      <g transform="translate(362 148)">
        <g className="jt-gavel">
          <path className="jt-handle" d="M0 0L-30 6" />
          <rect className="jt-head" x="-44" y="-9" width="17" height="24" rx="4" transform="rotate(-11 -35 3)" />
        </g>
      </g>
      <path className="jt-bang" d="M306 144l-10-8M318 138l-3-12M304 156h-13" />

      {/* what was sent to court. Each journey is its own animation; the last frame is what shows with calmer motion */}
      <g className="jt-move" data-end={act ? "keep" : "cut"} style={{ "--jc": c.colour }}>
        {act ? (
          <>
            <Sheet kind={c.key} />
            <g className="jt-tag"><path d="M14-48h34l-7 11 7 11H14z" /><path className="jt-mark" d="M28-43v7M28-32v.5" /></g>
          </>
        ) : (
          [["L", LEFT], ["R", RIGHT]].map(([side, d]) => (
            <g key={side} className={`jt-half jt-half-${side}`}>
              <clipPath id={`jt-${c.key}-${side}`}><path d={d} /></clipPath>
              <g clipPath={`url(#jt-${c.key}-${side})`}>
                <Sheet kind={c.key} />
                <path className="jt-cross" pathLength="1" d="M-20-22L20 26" />
                <path className="jt-cross jt-cross-2" pathLength="1" d="M20-22L-20 26" />
              </g>
              <path className="jt-edge" d={d} />
            </g>
          ))
        )}
      </g>

      {!act && (
        <g className="jt-bin">
          <path d="M662 204h76l-8 58h-60z" />
          <path className="jt-rim" d="M657 198h86v8h-86z" />
          <path className="jt-ribs" d="M684 214v38M700 214v38M716 214v38" />
        </g>
      )}
    </svg>
  );
}

export default function JudgeTest({ why }) {
  const [ref, go, box] = useGo(0.25);
  const still = useReducedMotion() || lowData();
  const st = useStepper(CASES.length, go, still, 8200, box);
  const [run, setRun] = useState(0);
  const c = CASES[st.step];
  const pick = (i) => { st.pick(i); setRun((n) => n + 1); };
  return (
    <section ref={ref} className="jt" data-go={go} data-still={still ? "1" : "0"} aria-labelledby="h-jt">
      {why && <p className="jt-why"><strong>Why it matters</strong> {why}</p>}
      <h2 id="h-jt">Can a judge cancel it?</h2>
      <p className="jt-lede">Pick something, and see what happens when it is challenged in court.</p>
      <div className="jt-tabs" role="group" aria-label="What is being challenged">
        {CASES.map((k, i) => (
          <button key={k.key} type="button" aria-pressed={i === st.step} onClick={() => pick(i)} style={{ "--jc": k.colour }}>
            <span className="jt-ico" aria-hidden="true"><svg viewBox="-34 -42 68 84" width="30" height="37"><Sheet kind={k.key} /></svg></span>
            <span className="jt-tab-t"><b>{k.tab}</b><small>{k.eg}</small></span>
          </button>
        ))}
      </div>

      <div className="jt-stage" key={`${c.key}-${run}`}>
        <div className="jt-scene"><div className="jt-inner">
          <Scene c={c} />
          <span className="jt-label" style={{ left: "12.5%" }} aria-hidden="true">{c.from}</span>
          <span className="jt-label" style={{ left: "50%" }} aria-hidden="true">A court</span>
          <span className="jt-label jt-label-end" style={{ left: "87.5%" }} aria-hidden="true">{c.to}</span>
        </div></div>
        <div className="jt-verdict" data-answer={c.answer} aria-live={st.running ? "off" : "polite"}>
          <p className="jt-answer"><b>{c.answer}</b></p>
          <div>
            <h3>{c.title}</h3>
            <p>{c.text}</p>
            <p className="jt-then">{c.then}</p>
          </div>
        </div>
      </div>

      {!still && (
        <div className="jt-ctl"><button type="button" onClick={st.toggle} aria-pressed={!st.running}>{st.running ? "Pause" : "Play all three"}</button></div>
      )}
      <p className="jt-note">The quashing orders described here are those of the courts of England and Wales. Scotland and Northern Ireland have their own courts and procedures.</p>
    </section>
  );
}
