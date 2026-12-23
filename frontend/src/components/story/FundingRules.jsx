/** @jsxImportSource react */
// The pictures on How political funding rules work: a gift you can send through the checks yourself, who may and may not give, the 30 days a party has, and how the
// reporting limits work. The figures are the Electoral Commission's, as the page's sources list them.
import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";
import { useGo } from "./useGo";
import { ENDS, GIVERS, giftRoute } from "../../lib/giftRoute";
import { IconCoin, IconLedger, IconGroup, IconRegister, IconSearch, IconVote } from "../icons";
import "../../fundingrules.css";

function useStill() {
  const reduced = useReducedMotion();
  return reduced || (typeof document !== "undefined" && document.documentElement.hasAttribute("data-calm"));
}

const pounds = (n) => `£${n.toLocaleString("en-GB")}`;
const AMOUNTS = [100, 400, 500, 600, 2000, 5000, 11000, 12000, 25000, 100000];
const CHECKS = [
  { q: "More than £500?", note: "Smaller gifts are not covered" },
  { q: "Allowed to give?", note: "Checked every time, within 30 days" },
  { q: "More than £11,180 this year?", note: "All from one source, added up" },
];

const Parcel = () => (
  <svg viewBox="0 0 48 48" aria-hidden="true">
    <rect x="7" y="18" width="34" height="24" rx="4" fill="#e9bd52" />
    <rect x="5" y="13" width="38" height="9" rx="3" fill="#f4d37d" />
    <rect x="21" y="13" width="6" height="29" fill="#9a3f55" />
    <path d="M24 13C16 13 13 4 19 4c4 0 5 5 5 9 0-4 1-9 5-9 6 0 3 9-5 9z" fill="none" stroke="#9a3f55" strokeWidth="3.4" strokeLinejoin="round" />
  </svg>
);

// One trip of the parcel through the checks. It is remade whenever the gift changes, so it always starts from the beginning.
function Trip({ route, amount, still }) {
  const last = route.stop + 2; // step 0 is the start, then one step for each check, then the landing
  const [step, setStep] = useState(still ? last : 0);
  useEffect(() => {
    if (still) return undefined;
    const ids = Array.from({ length: last }, (_, i) => setTimeout(() => setStep(i + 1), 250 + i * 850));
    return () => ids.forEach(clearTimeout);
  }, [last, still]);
  const done = step >= last;
  const at = Math.max(0, Math.min(step - 1, route.stop));
  return (
    <div className="gr-trip" data-done={done ? "1" : undefined}>
      <div className="gr-track" style={{ "--at": at }}>
        <span className="gr-rail" aria-hidden="true" />
        <span className="gr-parcel" data-end={done ? route.end : undefined} aria-hidden="true"><Parcel /><b>{pounds(amount)}</b></span>
        <ol>
          {CHECKS.map((c, i) => {
            const said = step >= i + 1 && i <= route.stop ? (route.answers[i] ? "yes" : "no") : undefined;
            return (
              <li key={c.q} data-said={said} data-skipped={i > route.stop ? "1" : undefined}>
                <span className="gr-gate"><em>{said === "yes" ? "Yes" : said === "no" ? "No" : "?"}</em></span>
                <b>{c.q}</b>
                <small>{c.note}</small>
              </li>
            );
          })}
        </ol>
      </div>
      <ul className="gr-ends">
        {Object.entries(ENDS).map(([key, end]) => (
          <li key={key} data-end={key} data-on={done && route.end === key ? "1" : undefined}><b>{end.title}</b><small>{end.short}</small></li>
        ))}
      </ul>
    </div>
  );
}

export function GiftSorter({ why, figures }) {
  const [ref, go] = useGo(0.15);
  const still = useStill();
  const [giver, setGiver] = useState("voter");
  const [amount, setAmount] = useState(25000);
  const [goes, setGoes] = useState(0);
  const route = giftRoute(giver, amount);
  const send = (g, a) => { setGiver(g); setAmount(a); setGoes((n) => n + 1); };
  return (
    <section ref={ref} className="gr" aria-labelledby="h-gr">
      <h2 id="h-gr">Send a party a gift</h2>
      <p className="gr-why">{why}</p>
      <div className="gr-pick">
        <fieldset>
          <legend>Who is giving?</legend>
          <div>
            {GIVERS.map((g) => <button key={g.key} type="button" aria-pressed={g.key === giver} onClick={() => send(g.key, amount)}><b>{g.label}</b>{g.note && <small>{g.note}</small>}</button>)}
          </div>
        </fieldset>
        <label>
          <span>How much this year? <b>{pounds(amount)}</b></span>
          <input type="range" min="0" max={AMOUNTS.length - 1} step="1" value={AMOUNTS.indexOf(amount)} aria-valuetext={pounds(amount)} onChange={(e) => send(giver, AMOUNTS[Number(e.target.value)])} />
          <span className="gr-marks" aria-hidden="true"><i>£100</i><i>£100,000</i></span>
        </label>
      </div>
      {go === "1" && <Trip key={`${giver}-${amount}-${goes}`} route={route} amount={amount} still={still} />}
      {go !== "1" && <div className="gr-wait" />}
      <p className="gr-say" aria-live="polite"><b>{ENDS[route.end].title}.</b> {route.say}</p>
      <div className="gr-foot">
        <span>A party in Great Britain. Northern Ireland has its own rules.</span>
        {!still && <button type="button" onClick={() => send(giver, amount)}>Send it again</button>}
      </div>
      <ul className="gr-figs">
        {figures.map((f) => <li key={f.label}><b>{f.value}</b><span>{f.label}</span><em>{f.sub}</em></li>)}
      </ul>
    </section>
  );
}

/* ---- Who may give ----------------------------------------------------------------------------------------------------------------------------- */

const YES = [
  [IconVote, "People on a UK electoral register", "Including overseas electors, and gifts left in a will."],
  [IconLedger, "UK companies that do business here", "Registered in the UK and carrying on business in it."],
  [IconGroup, "Trade unions and building societies", "UK-registered, and friendly or industrial and provident societies."],
  [IconRegister, "Partnerships, parties and associations", "UK limited liability partnerships doing business here, parties registered in Great Britain and UK unincorporated associations."],
];
const NO = [
  ["A company registered abroad", "It is not on the list."],
  ["A person on no UK electoral register", "Wherever they live, they must be on one."],
  ["A charity", "Charity law does not allow political donations."],
  ["Anyone who cannot be identified", "A gift with no name to check goes back."],
];

export function WhoMayGive() {
  const [ref, go] = useGo(0.2);
  return (
    <div ref={ref} className="gr-door" data-go={go}>
      <section data-side="yes">
        <h3><span aria-hidden="true">✓</span> May give</h3>
        <ul>{YES.map(([Icon, title, text], i) => <li key={title} style={{ "--i": i }}><i aria-hidden="true"><Icon size={22} /></i><b>{title}</b><small>{text}</small></li>)}</ul>
      </section>
      <section data-side="no">
        <h3><span aria-hidden="true">✕</span> May not give</h3>
        <ul>{NO.map(([title, text], i) => <li key={title} style={{ "--i": i }}><i aria-hidden="true">✕</i><b>{title}</b><small>{text}</small></li>)}</ul>
      </section>
    </div>
  );
}

/* ---- The 30 days ------------------------------------------------------------------------------------------------------------------------------ */

const DAYS = [
  { at: "Day 1", title: "The gift arrives", text: "The party receives a donation worth more than £500.", colour: "#2C5F9E", icon: IconCoin },
  { at: "Straight away", title: "Check who it is from", text: "Take all reasonable steps to know who really gave it and whether they may. Every time, even for a donor who gave before.", colour: "#5E4B8B", icon: IconSearch },
  { at: "By day 30", title: "Accept it, or return it", text: "A permissible gift can be kept. Anything else must be back within the 30 days, or it counts as accepted.", colour: "#A9701F", icon: IconLedger },
  { at: "Each quarter", title: "Report it, if large enough", text: "Reports go to the Electoral Commission, which publishes them in a register.", colour: "#1F7A6E", icon: IconRegister },
];

export function ThirtyDays() {
  const [ref, go] = useGo(0.25);
  return (
    <div ref={ref} className="gr-clock" data-go={go}>
      <svg viewBox="0 0 200 200" role="img" aria-label="A clock of 30 days, the time a party has to accept or return a gift">
        <circle cx="100" cy="100" r="78" className="gr-dial" />
        <circle cx="100" cy="100" r="78" className="gr-sweep" pathLength="100" transform="rotate(-90 100 100)" />
        {Array.from({ length: 30 }, (_, i) => <line key={i} className="gr-tick" style={{ "--i": i }} x1="100" y1="12" x2="100" y2={i === 29 ? 30 : 18} transform={`rotate(${(i + 1) * 12} 100 100)`} />)}
        <text x="100" y="108" className="gr-big">30</text>
        <text x="100" y="132" className="gr-small">days to decide</text>
      </svg>
      <ol>
        {DAYS.map((d, i) => {
          const Icon = d.icon;
          return <li key={d.title} style={{ "--i": i, "--c": d.colour }}><i aria-hidden="true"><Icon size={22} /></i><span>{d.at}</span><b>{d.title}</b><p>{d.text}</p></li>;
        })}
      </ol>
      <p className="gr-duty">The party’s registered treasurer is responsible for making sure all this happens, and for keeping records that show how the checks were done.</p>
    </div>
  );
}

/* ---- What gets reported ----------------------------------------------------------------------------------------------------------------------- */

// The Commission's own example: £12,000 in March passes the first limit, so £3,000 in July is measured against the smaller one.
export function ReportingExample() {
  const [ref, go] = useGo(0.3);
  const scale = (n) => `${(n / 15000) * 100}%`;
  return (
    <figure ref={ref} className="gr-report" data-go={go}>
      <figcaption>The Commission’s example: one company gives twice in a year.</figcaption>
      <div className="gr-gauge">
        <p><b>March: £12,000</b> <span>The first limit is £11,180</span></p>
        <div role="img" aria-label="£12,000 is over the first limit of £11,180, so it is reported"><u style={{ "--w": scale(12000) }} /><s style={{ left: scale(11180) }} /></div>
        <em>Over it, so it is reported</em>
      </div>
      <div className="gr-gauge">
        <p><b>July: £3,000</b> <span>The limit is now £2,230</span></p>
        <div role="img" aria-label="£3,000 is over the later limit of £2,230, so it is reported too"><u style={{ "--w": `${(3000 / 4000) * 100}%` }} /><s style={{ left: `${(2230 / 4000) * 100}%` }} /></div>
        <em>Over it, so it is reported too</em>
      </div>
    </figure>
  );
}

const QUARTERS = [["January to March", "30 April"], ["April to June", "30 July"], ["July to September", "30 October"], ["October to December", "30 January"]];

export function ReportingYear() {
  const [ref, go] = useGo(0.3);
  return (
    <ol ref={ref} className="gr-year" data-go={go} aria-label="The four quarterly reports and when each is due">
      {QUARTERS.map(([span, due], i) => <li key={span} style={{ "--i": i }}><span>{span}</span><i aria-hidden="true" /><b>Report due {due}</b></li>)}
    </ol>
  );
}
