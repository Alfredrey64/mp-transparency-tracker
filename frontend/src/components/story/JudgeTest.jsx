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

// Stone, honey stone and oak, shared by the drawings below.
function Paints() {
  return (
    <defs>
      <linearGradient id="jt-stone" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#F2F3F8" /><stop offset="0.6" stopColor="#CDD1E2" /><stop offset="1" stopColor="#99A0BE" /></linearGradient>
      <linearGradient id="jt-honey" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#F0DCA8" /><stop offset="0.6" stopColor="#D4B877" /><stop offset="1" stopColor="#A6874D" /></linearGradient>
      <linearGradient id="jt-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9A6231" /><stop offset="0.5" stopColor="#734620" /><stop offset="1" stopColor="#4C2D13" /></linearGradient>
      <linearGradient id="jt-leather" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8E2F3A" /><stop offset="1" stopColor="#571820" /></linearGradient>
    </defs>
  );
}

// A government building: steps, a row of columns in front of lit doors, a pediment and a flag.
function Government() {
  return (
    <g>
      <path className="jt-pole" d="M0 -138v-38" />
      <path className="jt-flag" d="M1 -176q12 -5 24 0t22 0v18q-10 5 -22 0t-24 0z" />
      <rect fill="#4B5378" x="-66" y="-88" width="132" height="72" />
      {[-42, -14, 14, 42].map((x) => <path key={x} className="jt-window" d={`M${x - 7} -16v-44q7 -12 14 0v44z`} />)}
      <path fill="url(#jt-stone)" d="M-78 -100L0 -140L78 -100Z" />
      <path className="jt-line" d="M-62 -103L0 -134L62 -103" />
      <circle cx="0" cy="-114" r="8" fill="#E2B04A" stroke="#8A6420" strokeWidth="1.5" />
      <rect fill="url(#jt-stone)" x="-80" y="-100" width="160" height="13" />
      {Array.from({ length: 19 }, (_, i) => <rect key={i} className="jt-dentil" x={-75 + i * 8.1} y="-92" width="4" height="4" />)}
      {[-58, -29, 0, 29, 58].map((x) => (
        <g key={x}>
          <rect fill="url(#jt-stone)" x={x - 9} y="-87" width="18" height="6" rx="1.5" />
          <rect fill="url(#jt-stone)" x={x - 6} y="-81" width="12" height="62" />
          <path className="jt-line" d={`M${x - 2} -78v56M${x + 2} -78v56`} />
          <rect fill="url(#jt-stone)" x={x - 9} y="-20" width="18" height="6" rx="1.5" />
        </g>
      ))}
      <rect fill="url(#jt-stone)" x="-76" y="-14" width="152" height="5" />
      <rect fill="url(#jt-stone)" x="-82" y="-9" width="164" height="5" />
      <rect fill="url(#jt-stone)" x="-88" y="-4" width="176" height="5" />
    </g>
  );
}

// The Houses of Parliament: the long front with its tall windows and pinnacles, and the clock tower.
function Commons() {
  return (
    <g>
      <rect fill="url(#jt-honey)" x="-86" y="-74" width="124" height="74" />
      {Array.from({ length: 16 }, (_, i) => <rect key={i} fill="url(#jt-honey)" x={-86 + i * 8} y="-79" width="4.5" height="6" />)}
      {[-86, -55, -24, 7, 38].map((x) => <path key={x} fill="url(#jt-honey)" d={`M${x - 4} 0v-92l4 -16l4 16v92z`} />)}
      <path fill="url(#jt-honey)" d="M-34 -74v-32l10 -30l10 30v32z" />
      {[-76, -66, -45, -35, -14, -4, 17, 27].map((x) => (
        <g key={x}>
          <path className="jt-window" d={`M${x} -42v-20q3 -7 6 0v20z`} />
          <path className="jt-window" d={`M${x} -10v-18q3 -7 6 0v18z`} />
        </g>
      ))}
      <path className="jt-line" d="M-86 -38H38M-86 -5H38" />
      <rect fill="url(#jt-honey)" x="40" y="-150" width="32" height="150" />
      <path className="jt-line" d="M48 -112v108M56 -112v108M64 -112v108" />
      <rect fill="url(#jt-honey)" x="36" y="-158" width="40" height="40" />
      <circle cx="56" cy="-138" r="15" fill="#FBF5E2" stroke="#7A5C25" strokeWidth="2.5" />
      {Array.from({ length: 12 }, (_, i) => <path key={i} stroke="#7A5C25" strokeWidth="1.2" d="M56 -151v3" transform={`rotate(${i * 30} 56 -138)`} />)}
      <path fill="none" stroke="#2A2F4A" strokeWidth="2" strokeLinecap="round" d="M56 -138v-10M56 -138l7 4" />
      <path fill="url(#jt-honey)" d="M38 -158h36l-4 -12H42z" />
      {[46, 56, 66].map((x) => <path key={x} className="jt-window" d={`M${x - 3} -160v-6q3 -5 6 0v6z`} />)}
      <path fill="#5E6B8F" d="M42 -170L56 -206L70 -170Z" />
      <path className="jt-pole" d="M56 -206v-10" />
      <circle cx="56" cy="-217" r="3" fill="#E2B04A" />
      <rect fill="url(#jt-honey)" x="-92" y="-4" width="170" height="5" />
    </g>
  );
}

// The court: an arched alcove between two columns, the judge in the middle of a tall chair, and the bench in front. A High Court judge hearing this sort of case wears a
// black gown with red tabs; the wig is kept so that a judge is known at a glance. British courts do not use gavels, so it is the court's seal that comes down.
function Court() {
  return (
    <g>
      <path className="jt-arch" d="M286 262V92q0-76 114-76t114 76v170z" />
      <path className="jt-arch-in" d="M300 262V96q0-64 100-64t100 64v166z" />
      {[290, 510].map((x) => (
        <g key={x}>
          <rect fill="url(#jt-wood)" x={x - 8} y="92" width="16" height="170" />
          <path className="jt-carve" d={`M${x - 3} 100v150M${x + 3} 100v150`} />
          <rect className="jt-brass" x={x - 11} y="86" width="22" height="8" rx="2" />
        </g>
      ))}
      <circle cx="400" cy="38" r="19" fill="#2B2350" stroke="#E2B04A" strokeWidth="2.5" />
      <path className="jt-scales" d="M400 27v21M391 48h18M388 31h24M388 31l-5 10h10zM412 31l-5 10h10z" />
      {/* the chair, centred on the judge */}
      <path fill="url(#jt-wood)" stroke="#C99B52" strokeWidth="2" d="M346 172V84q0-22 22-22q10-14 32-14t32 14q22 0 22 22v88z" />
      <path fill="url(#jt-leather)" d="M357 168V88q0-13 14-13q9-10 29-10t29 10q14 0 14 13v80z" />
      {[[371, 92], [429, 92], [364, 120], [436, 120]].map(([x, y]) => <circle key={`${x}-${y}`} className="jt-brass" cx={x} cy={y} r="2.4" />)}
      {[346, 454].map((x) => <circle key={x} className="jt-brass" cx={x} cy="80" r="6" />)}
      <g className="jt-judge">
        <path className="jt-robe" d="M356 172q4-42 44-46 40 4 44 46z" />
        <path className="jt-tabs-red" d="M384 127l11 4-4 30-9-3zM416 127l-11 4 4 30 9-3z" />
        <path className="jt-bands" d="M393 124h14l-2 22h-4l-1-9-1 9h-4z" />
        <circle className="jt-face" cx="400" cy="103" r="20" />
        <path className="jt-wig" d="M377 100q0-28 23-28t23 28l-3 16q-6-4-5-13 0-12-15-12t-15 12q1 9-5 13z" />
        {[-20, 20].map((dx) => [108, 119].map((y) => <circle key={`${dx}${y}`} className="jt-curl" cx={400 + dx} cy={y} r="6" />))}
        <path className="jt-eyes" d="M392 103h4M404 103h4M396 113q4 2.5 8 0" />
      </g>
      {/* the bench */}
      <rect fill="url(#jt-wood)" x="276" y="180" width="248" height="82" />
      <rect fill="url(#jt-wood)" stroke="#C99B52" strokeWidth="2" x="268" y="166" width="264" height="16" rx="4" />
      <path className="jt-carve" d="M272 188H528M272 252H528" />
      {[290, 364, 438].map((x) => (
        <g key={x}>
          <rect className="jt-panel" x={x} y="196" width="72" height="50" rx="4" />
          <rect className="jt-panel-in" x={x + 8} y="204" width="56" height="34" rx="2" />
        </g>
      ))}
      <circle className="jt-brass" cx="400" cy="221" r="13" />
      <path fill="none" stroke="#5A3A10" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" d="M400 213v15M394 228h12M392 216h16M392 216l-3 6h6zM408 216l-3 6h6z" />
      <rect fill="url(#jt-wood)" stroke="#C99B52" strokeWidth="1.5" x="272" y="256" width="256" height="8" rx="2" />
    </g>
  );
}

function Scene({ c }) {
  const act = c.key === "act";
  return (
    <svg className="jt-svg" viewBox="0 0 800 300" role="img" aria-label={`${c.tab} is taken to court. ${c.title}.`}>
      <Paints />
      <rect className="jt-floor" x="0" y="262" width="800" height="38" />
      <path className="jt-tiles" d={`M0 274H800M0 288H800${Array.from({ length: 21 }, (_, i) => `M${i * 40} 262l${(i - 10) * 7} 38`).join("")}`} />
      <path className="jt-route" d="M188 168C230 108 270 118 300 130" />
      <path className="jt-route" d={act ? "M506 134C550 110 580 112 608 130" : "M506 134C580 80 660 110 694 190"} />
      <g transform="translate(100 262)">{act ? <Commons /> : <Government />}</g>
      {act && <g className="jt-back" transform="translate(700 262)"><Commons /></g>}
      <Court />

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

      {/* the court's order: its seal comes down on a decision or a rule. Nothing comes down on an Act. */}
      {!act && (
        <g transform="translate(478 132)">
          <circle className="jt-ripple" r="34" />
          <g className="jt-stamp">
            <circle cx="0" cy="-44" r="11" fill="url(#jt-wood)" stroke="#C99B52" strokeWidth="1.5" />
            <path fill="url(#jt-wood)" d="M-6 -36h12l4 18h-20z" />
            <rect className="jt-brass" x="-19" y="-19" width="38" height="11" rx="3" />
            <rect x="-17" y="-8" width="34" height="5" rx="2" fill="#A32A24" />
          </g>
        </g>
      )}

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
          <p className="jt-answer">
            <span className="sr-only">{c.answer}. </span>
            <svg viewBox="0 0 96 96" aria-hidden="true"><circle cx="48" cy="48" r="44" /><text x="48" y="60.5" textAnchor="middle">{c.answer}</text></svg>
          </p>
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
