/** @jsxImportSource react */
// The pictures on the page about ministers' later jobs: the revolving door with the four people whose cases follow it, the one committee splitting into two bodies,
// the two-year limit played out on one of those cases, and every application the committee dealt with.
import { useEffect, useState } from "react";
import { useActs } from "../../lib/useActs";
import { showAnchor } from "../../lib/showAnchor";
import { caseId } from "../../lib/caseId";
import "./stage.css";
import "./door.css";

// One person at a time goes through. On the left is the job they held in government; the door turns, their face crosses over, and the table underneath fills in
// line by line with how the same things look at the company. Last comes what the committee said, and what goes through the door with them.
const CARRIED = [
  { title: "Contacts", text: "People in government who will take their call", icon: "M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM3 20c0-4 2.500-6 6-6s6 2 6 6M17 11.500a3 3 0 1 0-1-5.800M17 14.500c2.500.4 4 2.200 4 5.500" },
  { title: "Inside knowledge", text: "What ministers were planning, and why", icon: "M12 3a6 6 0 0 0-3.500 10.900V17h7v-3.100A6 6 0 0 0 12 3zM9.500 20.500h5" },
  { title: "How decisions get made", text: "Who to approach, and at what point", icon: "M4 6h5v5H4zM15 13h5v5h-5zM9 8.500h4a4 4 0 0 1 4 4v.5" },
];
const Glyph = ({ d, size = 20 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;

// Fine line drawings for the top of each side, all in one hand: what the place is, drawn rather than labelled.
const DRAWINGS = {
  // a government building: pediment, columns, steps and a flag
  facade: ["M20 52 100 14l80 38z", "M28 58h144", "M40 62v52M52 62v52", "M74 62v52M86 62v52", "M114 62v52M126 62v52", "M148 62v52M160 62v52", "M24 118h152", "M14 126h172", "M100 14V3M100 3h16l-4 4 4 4h-16"],
  // a black front door with its fanlight, number and lamp, set in brickwork
  door: ["M62 126V40a38 38 0 0 1 76 0v86", "M72 126V48a28 28 0 0 1 56 0v78", "M72 50h56M100 20v30M80 28l20 22 20-22", "M96 92a4 4 0 1 0 8 0 4 4 0 1 0-8 0", "M50 126h100M44 134h112", "M14 44h36M14 60h24M14 76h36M14 92h24M14 108h36", "M150 44h36M162 60h24M150 76h36M162 92h24M150 108h36"],
  // office towers
  towers: ["M18 130V62h38v68", "M56 130V18l46 14v98", "M102 130V48h40v82", "M142 130V78h34v52", "M68 40v8M68 60v8M68 80v8M68 100v8M88 46v8M88 66v8M88 86v8M88 106v8", "M30 76h14M30 92h14M30 108h14M114 64h16M114 82h16M114 100h16M152 94h14M152 110h14", "M4 130h192"],
  // a newspaper, folded
  paper: ["M30 30h118v96H42a12 12 0 0 1-12-12z", "M148 50h22v64a12 12 0 0 1-12 12", "M46 46h86", "M46 60h40v32H46z", "M96 62h36M96 74h36M96 86h36", "M46 104h86M46 114h62"],
  // a satellite circling the earth
  orbit: ["M100 40a34 34 0 1 0 0 68 34 34 0 1 0 0-68z", "M68 66c18 8 46 8 64 0M68 84c18 8 46 8 64 0M100 40c-16 18-16 50 0 68M100 40c16 18 16 50 0 68", "M26 104C44 60 120 22 178 30", "M150 12l18 18M144 18l18 18M166 6l10 10-8 8-10-10z", "M138 24l10 10-8 8-10-10z"],
};
const Drawing = ({ kind }) => (
  <svg className="rd-art" viewBox="0 0 200 140" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {DRAWINGS[kind].map((d, i) => <path key={i} d={d} pathLength="1" style={{ "--i": i }} />)}
  </svg>
);

// Who is on each side of the door: the office left, and the organisations joined. A logo is shown only where the site holds the organisation's own.
const ORGS = {
  "George Osborne": {
    gov: { art: "facade", tone: "treasury", list: [{ name: "HM Treasury", what: "The government\u2019s finance ministry" }] },
    pri: { art: "towers", tone: "ink", list: [{ name: "BlackRock", what: "Investment manager", mark: "/logos/blackrock-com.png" }, { name: "Evening Standard", what: "London newspaper", mark: "/logos/standard-co-uk.png" }] },
  },
  "David Cameron": {
    gov: { art: "door", tone: "downing", list: [{ name: "10 Downing Street", what: "The Prime Minister\u2019s office" }] },
    pri: { art: "towers", tone: "greensill", list: [{ name: "Greensill Capital", what: "A lender that collapsed in 2021" }] },
  },
  "Boris Johnson": {
    gov: { art: "door", tone: "downing", list: [{ name: "10 Downing Street", what: "The Prime Minister\u2019s office" }] },
    pri: { art: "paper", tone: "mail", list: [{ name: "Daily Mail", what: "A national newspaper", mark: "/logos/dailymail-co-uk.png" }] },
  },
  "George Freeman MP": {
    gov: { art: "facade", tone: "science", list: [{ name: "Science, Innovation and Technology", what: "A government department" }] },
    pri: { art: "orbit", tone: "orbit", list: [{ name: "A satellite-data firm", what: "Works with data gathered from space" }] },
  },
};

function Side({ side, person, filled }) {
  const gov = side === "gov";
  const org = ORGS[person.name]?.[side];
  return (
    <div className="rd-pass" data-side={side} data-filled={filled ? "1" : "0"}>
      <div className="rd-hero" data-tone={org?.tone}>
        <p className="rd-tag"><i>{gov ? "Before" : "After"}</i>{gov ? "Working for the public" : "Working for a company"}</p>
        {org && <Drawing kind={org.art} />}
        <ul className="rd-orgs" data-count={org?.list.length}>
          {org?.list.map((o, i) => (
            <li key={o.name} style={{ "--i": i }}>
              {o.mark && <span className="rd-mark" aria-hidden="true"><img src={o.mark} alt="" width="42" height="42" decoding="async" /></span>}
              <span><b>{o.name}</b><em>{o.what}</em></span>
            </li>
          ))}
        </ul>
      </div>
      <span className="rd-slot" aria-hidden="true">
        <img src={person.photo} alt="" width="100" height="100" decoding="async" />
      </span>
      <p className="rd-pass-job">
        <span>{person.name}</span>
        <b>{gov ? person.was : person.now}</b>
      </p>
    </div>
  );
}

// The same questions asked of both jobs, so the answers read straight across.
const rows = (p) => [
  ["When", p.years, p.started ? `From ${p.started}` : "After leaving office"],
  ["Who pays", "Taxpayers", "The company"],
  ["Who they answer to", "Parliament and the public", "Their employer"],
];
const VERDICT = { yes: "M8 12.500l2.800 2.800 5.200-5.800", part: "M12 7.500v5.500M12 16.500v.1", no: "M8.500 8.500l7 7M15.500 8.500l-7 7" };

// How each move reads as a sentence.
const SENTENCE = {
  "George Osborne": "George Osborne went from running the Treasury to advising BlackRock and editing the Evening Standard.",
  "David Cameron": "David Cameron went from Prime Minister to advising Greensill Capital.",
  "Boris Johnson": "Boris Johnson went from Prime Minister to writing a column for the Daily Mail.",
  "George Freeman MP": "George Freeman went from science minister to advising a satellite-data firm.",
};

export function Door({ people }) {
  const { ref, seen, at, pick, running, calm } = useActs(people.length, { every: 7, calmStart: 0 });
  // each person starts on the government side and crosses a moment later
  const [crossed, setCrossed] = useState(-1);
  useEffect(() => {
    if (!seen || calm) return undefined;
    const id = window.setTimeout(() => setCrossed(at), 900);
    return () => { window.clearTimeout(id); setCrossed(-1); };
  }, [at, seen, calm]);
  const over = calm || crossed === at;
  const p = people[at];
  const [answer, tone] = p.checked ?? [];
  return (
    <figure ref={ref} className="dg dg-frame rd" data-over={over ? "1" : "0"} data-go={running ? "1" : "0"}>
      <div className="rd-pick" role="group" aria-label="Whose move to show">
        {people.map((q, k) => (
          <button key={q.name} type="button" aria-pressed={k === at} onClick={() => pick(k)}>
            <img src={q.photo} alt="" width="34" height="34" loading="lazy" decoding="async" />
            <span>{q.name}</span>
            {k === at && running && <i className="rd-timer" aria-hidden="true" />}
          </button>
        ))}
      </div>
      <div className="rd-scene" key={p.name}>
        <Side side="gov" person={p} filled={!over} />
        <div className="rd-door" aria-hidden="true">
          <span className="rd-canopy" />
          <span className="rd-drum">
            <span className="rd-spin">{[0, 1, 2, 3].map((k) => <i key={k} style={{ "--k": k }} />)}</span>
            <i className="rd-post" />
          </span>
          <span className="rd-floor" />
        </div>
        <Side side="pri" person={p} filled={over} />
        <span className="rd-walker" aria-hidden="true"><span><img src={p.photo} alt="" width="84" height="84" decoding="async" /></span></span>
      </div>

      <dl className="rd-ledger" key={`l-${p.name}`}>
        {rows(p).map(([term, was, now], i) => (
          <div key={term} style={{ "--i": i }}>
            <dt>{term}</dt>
            <dd data-side="gov"><span className="sr-only">In government: </span>{was}</dd>
            <dd data-side="pri"><span className="sr-only">At the company: </span><b>{now}</b></dd>
          </div>
        ))}
      </dl>

      {answer && (
        <div className="rd-verdict" data-tone={tone} key={`v-${p.name}`}>
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d={VERDICT[tone]} /></svg>
          <p><span>Did they clear it with the committee first?</span><b>{answer}</b></p>
          <button type="button" className="rd-read" onClick={() => showAnchor(caseId(p.name))}>Read what happened<svg aria-hidden="true" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M6 13l6 6 6-6" /></svg></button>
        </div>
      )}

      <div className="rd-carry">
        <p>What goes through the door with them</p>
        <ul>{CARRIED.map((c, i) => <li key={c.title} style={{ "--i": i }}><Glyph d={c.icon} size={24} /><b>{c.title}</b><span>{c.text}</span></li>)}</ul>
      </div>
      <figcaption aria-live="polite">{SENTENCE[p.name] ?? `${p.name}: ${p.was}, then ${p.now}.`}</figcaption>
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
  <svg width="56" height="50" viewBox="0 0 52 48" fill="currentColor" aria-hidden="true"><path d="M0 14L26 0l26 14z" /><rect x="4" y="16" width="44" height="4" rx="1.500" />{[9, 23, 37].map((x) => <rect key={x} x={x} y="22" width="6" height="18" rx="1.500" />)}<rect x="1" y="42" width="50" height="5" rx="1.500" /></svg>
);

const OldFace = () => (
  <div className="aco-face">
    <Hall />
    <b>ACOBA</b>
    <span>Advisory Committee on Business Appointments</span>
    <small>One committee for both, from 1975</small>
  </div>
);

const AdviserMark = () => <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="10" cy="7.500" r="4" /><path d="M3 21c0-4.500 3-7 7-7 1.400 0 2.700.3 3.700 1" /><path d="M14 18.500l2.500 2.500 5-5.500" /></svg>;
const ShieldMark = () => <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 2.500l8 3v6c0 5-3.400 8.500-8 10-4.600-1.500-8-5-8-10v-6z" /><path d="M8.500 12l2.500 2.500 4.500-5" /></svg>;

export function Replaced() {
  const { ref, seen, at, pick } = useActs(2, { every: 2.6, once: true });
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
          {/* Each side is one card with two faces: half of the old committee on the front, the body that took over on the back. */}
          {[
            ["m", <AdviserMark key="m" />, "Independent Adviser on Ministerial Standards", <span key="n" className="aco-note"><strong>61</strong> applications in its first reporting year, 2025 to 26</span>],
            ["c", <ShieldMark key="c" />, "Civil Service Commission", <span key="n" className="aco-note">Takes their applications now</span>],
          ].map(([side, mark, name, note]) => (
            <div key={side} className="aco-flip" data-side={side}>
              <div className="aco-turn">
                <div className="aco-front" aria-hidden="true"><OldFace /></div>
                <div className="aco-new" aria-hidden={at !== 1}>
                  <span className="aco-mark">{mark}</span>
                  <b>{name}</b>
                  {note}
                </div>
              </div>
            </div>
          ))}
          <span className="aco-beam" aria-hidden="true" />
          <p className="aco-stamp" aria-hidden="true"><b>Abolished</b><span>13 October 2025</span></p>
          {at === 0 && <p className="sr-only">One committee, the Advisory Committee on Business Appointments, for both groups.</p>}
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
