/** @jsxImportSource react */
// The pictures on the page about ministers' later jobs: the revolving door with the four people whose cases follow it, the one committee splitting into two bodies,
// the two-year limit played out on one of those cases, and every application the committee dealt with.
import { useState } from "react";
import { useInView } from "../../lib/useInView";
import { useCalm } from "../../lib/useCalm";
import { useActs } from "../../lib/useActs";
import { showAnchor } from "../../lib/showAnchor";
import { caseId } from "../../lib/caseId";
import "./stage.css";
import "./door.css";

// Where each of the four sits round the door, clockwise from the top right.
const SEATS = [{ x: 73, y: 27, turn: 45 }, { x: 73, y: 73, turn: 135 }, { x: 27, y: 73, turn: 225 }, { x: 27, y: 27, turn: 315 }];
const TURN = 20; // seconds for one full turn of the door

// A person as a card to press: who they are, the job in government, and the job afterwards. Pressing it goes to what happened, further down the page.
function Mover({ p, lit, setLit }) {
  return (
    <li>
      <button type="button" className="rd-card" data-lit={lit === p.name ? "1" : undefined} onClick={() => showAnchor(caseId(p.name))}
        onMouseEnter={() => setLit(p.name)} onMouseLeave={() => setLit(null)} onFocus={() => setLit(p.name)} onBlur={() => setLit(null)}
        aria-label={`${p.name}: ${p.was}, then ${p.now}. Read what happened.`}>
        <span className="rd-face"><img src={p.photo} alt="" width="56" height="56" loading="lazy" decoding="async" /></span>
        <span className="rd-words">
          <b>{p.name}</b>
          <span className="rd-was">{p.was}</span>
          <span className="rd-now">{p.now}</span>
        </span>
        <svg className="rd-go" aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M6 13l6 6 6-6" /></svg>
      </button>
    </li>
  );
}

// The same four ride round the door itself. Its left half is government and its right half industry: a rim turns from one colour to the other, and a pound sign
// appears, as a face crosses over. Holding the pointer over the door stops it, so that a face can be pressed.
export function Door({ people }) {
  const calm = useCalm();
  const [watch, seen] = useInView(0.2);
  const [lit, setLit] = useState(null);
  const [a, b, c, d] = people;
  return (
    <figure ref={watch} className="dg dg-frame rd" data-go={seen || calm ? "1" : "0"} style={{ "--turn": `${TURN}s` }}>
      <div className="rd-stage">
        <ul className="rd-side" data-side="left"><Mover p={a} lit={lit} setLit={setLit} /><Mover p={c} lit={lit} setLit={setLit} /></ul>
        <div className="rd-middle" aria-hidden="true">
        <div className="rd-door">
          <div className="rd-turn">
            <i className="rd-wing" /><i className="rd-wing" data-w="2" />
            {people.map((p, k) => (
              <span key={p.name} className="rd-seat" data-side={SEATS[k].x > 50 ? "ind" : "gov"} style={{ left: `${SEATS[k].x}%`, top: `${SEATS[k].y}%` }}>
                <span className="rd-rider" data-lit={lit === p.name ? "1" : undefined} onClick={() => showAnchor(caseId(p.name))}>
                  <span className="rd-photo" style={{ animationDelay: `${-(SEATS[k].turn / 360) * TURN}s` }}><img src={p.photo} alt="" width="64" height="64" loading="lazy" decoding="async" /></span>
                  <em style={{ animationDelay: `${-(SEATS[k].turn / 360) * TURN}s` }}>£</em>
                </span>
              </span>
            ))}
            <i className="rd-hub" />
          </div>
        </div>
        <p className="rd-halves"><span data-side="gov">Government</span><span data-side="ind">Industry</span></p>
        </div>
        <ul className="rd-side" data-side="right"><Mover p={b} lit={lit} setLit={setLit} /><Mover p={d} lit={lit} setLit={setLit} /></ul>
      </div>
      <figcaption>Nothing stops the same person passing through, in either direction. Press a person to read what happened.</figcaption>
    </figure>
  );
}

// 817 applications in ACOBA's last four years, every one of them a tick: not one refused. The two figures are written out above the dots, where they can be read.
function Dots({ cols, step, r, className, ...rest }) {
  const rows = Math.ceil(817 / cols);
  return (
    <svg className={className} viewBox={`0 0 ${cols * step} ${rows * step}`} {...rest}>
      {Array.from({ length: 817 }, (_, n) => (
        <circle key={n} cx={step / 2 + (n % cols) * step} cy={step / 2 + Math.floor(n / cols) * step} r={r} fill="#3F7D5C" opacity="0.85" style={{ animation: `stDot 0.4s ease-out ${(n % cols) * 14 + Math.floor(n / cols) * 9}ms backwards` }} />
      ))}
    </svg>
  );
}

export function Ticks() {
  return (
    <>
      <div className="st-ticks-head"><span><b>817</b>approved or cleared</span><span><b>0</b>refused</span></div>
      <Dots className="st-trail-wide" cols={41} step={20} r={7} role="img" aria-label="817 dots, one for each application, all green: none was refused" />
      <Dots className="st-trail-tall" cols={26} step={13.5} r={4.6} aria-hidden="true" />
    </>
  );
}

// The committee gave way to two bodies. One card stands for it, shared between both kinds of applicant, until it splits down the middle into the two that do the work now.
const Sheet = () => (
  <svg width="22" height="26" viewBox="0 0 22 26"><path d="M2 1h12l7 7v15a2 2 0 0 1-2 2H2a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1z" fill="#fff" /><path d="M14 1v7h7z" fill="#C9D3E6" /><path d="M5 13h12M5 17h12M5 21h8" stroke="#8A97B6" strokeWidth="1.8" strokeLinecap="round" /></svg>
);
const Person = ({ two }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    {two ? <><circle cx="8" cy="8" r="4" /><path d="M1 21c0-5 3-7.5 7-7.5s7 2.5 7 7.5z" /><circle cx="17.500" cy="9" r="3.200" /><path d="M16 13.500c4 0 7 2.200 7 7h-6.200c0-3-.800-5-2.400-6.400a7 7 0 0 1 1.600-.600z" /></>
      : <><circle cx="12" cy="8" r="5" /><path d="M3 22c0-6 4-9 9-9s9 3 9 9z" /></>}
  </svg>
);

const Hall = () => (
  <svg width="40" height="36" viewBox="0 0 52 48" fill="currentColor" aria-hidden="true"><path d="M0 14L26 0l26 14z" /><rect x="4" y="16" width="44" height="4" rx="1.500" />{[9, 23, 37].map((x) => <rect key={x} x={x} y="22" width="6" height="18" rx="1.500" />)}<rect x="1" y="42" width="50" height="5" rx="1.500" /></svg>
);

const OldBody = () => (
  <>
    <Hall />
    <b>ACOBA</b>
    <span>Advisory Committee on Business Appointments</span>
    <small>One committee advised both, from 1975</small>
  </>
);

export function Replaced() {
  const { ref, seen, at, pick } = useActs(2, { every: 3.2, once: true });
  return (
    <figure ref={ref} className="dg dg-frame aco" data-at={at} data-go={seen ? "1" : "0"}>
      <div className="dg-tabs" role="group" aria-label="Before and after ACOBA was abolished">
        <button type="button" aria-pressed={at === 0} onClick={() => pick(0)}>Until October 2025</button>
        <button type="button" aria-pressed={at === 1} onClick={() => pick(1)}>Now</button>
      </div>
      <div className="aco-grid">
        {[["m", "Former ministers", false], ["c", "Former civil servants and special advisers", true]].map(([side, label, two]) => (
          <div key={side} className="aco-col" data-side={side}>
            <p className="aco-who"><Person two={two} /><span>{label}</span></p>
            <span className="aco-lane" aria-hidden="true">{[0, 1, 2].map((i) => <i key={i} style={{ "--i": i }}><Sheet /></i>)}</span>
          </div>
        ))}
        <div className="aco-bodies">
          <div className="aco-new" data-side="m" aria-hidden={at !== 1}>
            <b>Independent Adviser on Ministerial Standards</b>
            <span><strong>61</strong> applications in its first reporting year, 2025 to 26</span>
          </div>
          <div className="aco-new" data-side="c" aria-hidden={at !== 1}>
            <b>Civil Service Commission</b>
            <span>Takes their applications now</span>
          </div>
          <div className="aco-old" data-side="m" aria-hidden={at !== 0}><OldBody /></div>
          <div className="aco-old" data-side="c" aria-hidden="true"><OldBody /></div>
        </div>
      </div>
      <p className="dg-say" aria-live="polite">{at === 0 ? "Before: one committee advised both groups on the jobs they wanted to take." : "ACOBA was abolished on 13 October 2025. Its work was split in two."}</p>
    </figure>
  );
}

// The two-year limit, played out on a real case. Each step lights in turn as a line runs along from leaving office; the old committee's reach ends at the second.
const STEPS = [
  { when: "July 2016", title: "Leaves office", text: "David Cameron stops being Prime Minister.", zone: "in" },
  { when: "July 2018", title: "Two years pass", text: "The committee's reach over him ends.", zone: "gate" },
  { when: "August 2018", title: "Joins Greensill", text: "He becomes a paid adviser to Greensill Capital.", zone: "out" },
  { when: "2020", title: "Lobbies ministers", text: "He asks the Treasury to help the firm. No rule is broken.", zone: "out" },
];

export function Cutoff() {
  const { ref, seen, at, replay, calm } = useActs(STEPS.length, { every: 1.5, once: true });
  return (
    <figure ref={ref} className="dg dg-frame cut" data-go={seen ? "1" : "0"} style={{ "--at": at }}>
      <div className="cut-head">
        <img src="/people/david-cameron.webp" alt="" width="52" height="52" loading="lazy" decoding="async" />
        <p><b>The two-year limit, in one real case</b><span>After two years, the old committee had no say at all.</span></p>
        {!calm && <button type="button" onClick={replay} disabled={at !== STEPS.length - 1}>Play again</button>}
      </div>
      <div className="cut-zones" aria-hidden="true"><span data-zone="in">The committee could advise</span><span data-zone="out">Outside the rules</span></div>
      <ol className="cut-track">
        <li className="cut-line" role="presentation" aria-hidden="true"><i /></li>
        {STEPS.map((s, i) => (
          <li key={s.when} className="cut-step" data-zone={s.zone} data-on={i <= at ? "1" : "0"}>
            <span className="cut-dot" aria-hidden="true">
              {s.zone === "gate"
                ? <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M6 3h12M6 21h12M7 3v3.500c0 2.500 5 3.500 5 5.500s-5 3-5 5.500V21M17 3v3.500c0 2.500-5 3.500-5 5.500s5 3 5 5.500V21" /></svg>
                : <i />}
            </span>
            <span className="cut-card"><time>{s.when}</time><b>{s.title}</b><span>{s.text}</span></span>
          </li>
        ))}
      </ol>
    </figure>
  );
}
