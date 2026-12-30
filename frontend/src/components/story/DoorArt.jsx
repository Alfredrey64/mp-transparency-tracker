/** @jsxImportSource react */
// The pictures on the page about ministers' later jobs: the revolving door with the four people whose cases follow it, the one committee splitting into two bodies,
// the two-year limit played out on one of those cases, and every application the committee dealt with.
import { useEffect, useState } from "react";
import { useActs } from "../../lib/useActs";
import { showAnchor } from "../../lib/showAnchor";
import { caseId } from "../../lib/caseId";
import "./stage.css";
import "./door.css";

// One person at a time goes through. On the left is the pass they held in government; the door turns, their face crosses over, and the pass on the right fills in
// with the job they took afterwards. The line underneath is what the worry is about: the things that cannot be handed back at the door.
const CARRIED = ["Contacts", "Inside knowledge", "How decisions get made"];

// a small picture for each fact on a pass
const ICONS = {
  calendar: "M7 3v4M17 3v4M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z",
  pound: "M16 6.500C14.500 4 9 4 9 8.500c0 3 1 4-.5 9.500M7 12h7M7 18.500h10",
  people: "M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM3 20c0-4 2.500-6 6-6s6 2 6 6M17 11.500a3 3 0 1 0-1-5.800M17 14.500c2.500.4 4 2.200 4 5.500",
  check: "M12 3l8 3v6c0 4.800-3.200 8-8 9.500C7.200 20 4 16.800 4 12V6zM8.500 12l2.500 2.500 4.500-5",
};
const Fact = ({ icon }) => <svg className="rd-fact-ico" width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICONS[icon]} /></svg>;

// Who is on each side of the door, for the top of each pass: the office left, and the organisations joined, each a panel in its own colours. `what` says what it is in a few
// words, `crest` is the large shape cut off by the corner, and a logo is shown only where the site holds the organisation's own.
const ORGS = {
  "George Osborne": {
    gov: [{ name: "HM Treasury", what: "The government\u2019s finance ministry", crest: "£", tone: "treasury", does: ["The Budget", "Taxes", "Spending"] }],
    pri: [{ name: "BlackRock", what: "Investment manager", mark: "/logos/blackrock-com.png", tone: "blackrock" }, { name: "Evening Standard", what: "London newspaper", mark: "/logos/standard-co-uk.png", tone: "standard" }],
  },
  "David Cameron": {
    gov: [{ name: "10 Downing Street", what: "The Prime Minister\u2019s office", crest: "10", tone: "downing", does: ["Cabinet", "New laws", "Security"] }],
    pri: [{ name: "Greensill Capital", what: "Lender that collapsed in 2021", crest: "G", tone: "greensill", does: ["Lending"] }],
  },
  "Boris Johnson": {
    gov: [{ name: "10 Downing Street", what: "The Prime Minister\u2019s office", crest: "10", tone: "downing", does: ["Cabinet", "New laws", "Security"] }],
    pri: [{ name: "Daily Mail", what: "National newspaper", mark: "/logos/dailymail-co-uk.png", tone: "mail", does: ["A paid column"] }],
  },
  "George Freeman MP": {
    gov: [{ name: "Science, Innovation and Technology", what: "The government department", crest: "DSIT", tone: "science", does: ["Research", "Tech rules", "Funding"] }],
    pri: [{ name: "A satellite-data firm", what: "Works with data from space", crest: "orbit", tone: "orbit", does: ["Satellite data"] }],
  },
};
const Orbit = () => <svg viewBox="0 0 120 120" width="150" height="150" fill="none" stroke="currentColor"><ellipse cx="60" cy="60" rx="56" ry="22" transform="rotate(-24 60 60)" strokeWidth="1.5" /><ellipse cx="60" cy="60" rx="40" ry="14" transform="rotate(-24 60 60)" strokeWidth="1" /><circle cx="60" cy="60" r="17" strokeWidth="1.5" /><circle cx="108" cy="33" r="5" fill="currentColor" stroke="none" /></svg>;

function Brand({ side, name }) {
  const list = ORGS[name]?.[side] ?? [];
  return (
    <div className="rd-brand" data-count={list.length}>
      {list.map((o, i) => (
        <span key={o.name} className="rd-org" data-tone={o.tone} style={{ "--i": i }}>
          <span className="rd-crest" data-long={o.crest?.length > 2 ? "1" : undefined} aria-hidden="true">{o.crest === "orbit" ? <Orbit /> : o.crest ?? (o.mark ? <img src={o.mark} alt="" width="150" height="150" decoding="async" /> : null)}</span>
          {o.mark && <span className="rd-mark" aria-hidden="true"><img src={o.mark} alt="" width="42" height="42" decoding="async" /></span>}
          <span className="rd-org-name">{o.name}</span>
          <span className="rd-org-what">{o.what}</span>
          {o.does && <span className="rd-does">{o.does.map((d) => <i key={d}>{d}</i>)}</span>}
        </span>
      ))}
    </div>
  );
}

function Pass({ side, person, filled, onRead }) {
  const gov = side === "gov";
  const facts = gov
    ? [["In the job", person.years, "calendar"], ["Paid by", "Taxpayers", "pound"], ["Answers to", "Parliament and the public", "people"]]
    : [["Started", person.started, "calendar"], ["Paid by", "The company", "pound"], ["Cleared first?", person.checked?.[0], "check", person.checked?.[1]]];
  return (
    <div className="rd-pass" data-side={side} data-filled={filled ? "1" : "0"}>
      <span className="rd-clip" aria-hidden="true" />
      <div className="rd-band">
        <p className="rd-pass-head"><i>{gov ? "Before" : "After"}</i><span>{gov ? "Working for the public" : "Working for a company"}</span></p>
        <Brand side={side} name={person.name} />
      </div>
      <span className="rd-slot" aria-hidden="true">
        <img src={person.photo} alt="" width="100" height="100" decoding="async" />
      </span>
      <p className="rd-pass-job">
        <span>{person.name}</span>
        <b>{gov ? person.was : person.now}</b>
      </p>
      <dl className="rd-facts">
        {facts.map(([term, value, icon, tone]) => value ? <div key={term} data-tone={tone}><Fact icon={icon} /><dt>{term}</dt><dd>{value}</dd></div> : null)}
      </dl>
      <div className="rd-foot">
        {gov ? <span className="rd-left" aria-hidden="true">Left the job</span>
          : <button type="button" className="rd-read" onClick={onRead} tabIndex={filled ? 0 : -1}>Read what happened<svg aria-hidden="true" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M6 13l6 6 6-6" /></svg></button>}
      </div>
    </div>
  );
}

// How each move reads as a sentence.
const SENTENCE = {
  "George Osborne": "George Osborne went from running the Treasury to advising BlackRock and editing the Evening Standard.",
  "David Cameron": "David Cameron went from Prime Minister to advising Greensill Capital.",
  "Boris Johnson": "Boris Johnson went from Prime Minister to writing a column for the Daily Mail.",
  "George Freeman MP": "George Freeman went from science minister to advising a satellite-data firm.",
};

export function Door({ people }) {
  const { ref, seen, at, pick, running, calm } = useActs(people.length, { every: 5.6, calmStart: 0 });
  // each person starts on the government side and crosses a moment later
  const [crossed, setCrossed] = useState(-1);
  useEffect(() => {
    if (!seen || calm) return undefined;
    const id = window.setTimeout(() => setCrossed(at), 1100);
    return () => { window.clearTimeout(id); setCrossed(-1); };
  }, [at, seen, calm]);
  const over = calm || crossed === at;
  const p = people[at];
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
        <Pass side="gov" person={p} filled={!over} />
        <div className="rd-door" aria-hidden="true">
          <span className="rd-canopy" />
          <span className="rd-drum">
            <span className="rd-spin">{[0, 1, 2, 3].map((k) => <i key={k} style={{ "--k": k }} />)}</span>
            <i className="rd-post" />
          </span>
          <span className="rd-floor" />
        </div>
        <Pass side="pri" person={p} filled={over} onRead={() => showAnchor(caseId(p.name))} />
        <span className="rd-walker" aria-hidden="true"><span><img src={p.photo} alt="" width="84" height="84" decoding="async" /></span></span>
      </div>
      <div className="rd-carry">
        <p>What goes through the door with them</p>
        <ul>{CARRIED.map((c, i) => <li key={c} style={{ "--i": i }}>{c}</li>)}</ul>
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
