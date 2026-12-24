/** @jsxImportSource react */
// The pictures on How political funding rules work: a gift you can send through the checks yourself, who may and may not give, the 30 days a party has, and how the
// reporting limits work. The figures are the Electoral Commission's, as the page's sources list them.
import Mark from "../Mark";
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
        <h3><span aria-hidden="true"><Mark kind="yes" /></span> May give</h3>
        <ul>{YES.map(([Icon, title, text], i) => <li key={title} style={{ "--i": i }}><i aria-hidden="true"><Icon size={22} /></i><b>{title}</b><small>{text}</small></li>)}</ul>
      </section>
      <section data-side="no">
        <h3><span aria-hidden="true"><Mark kind="no" /></span> May not give</h3>
        <ul>{NO.map(([title, text], i) => <li key={title} style={{ "--i": i }}><i aria-hidden="true"><Mark kind="no" size={16} /></i><b>{title}</b><small>{text}</small></li>)}</ul>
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

// One block of the ring for each day, from the top and going round.
const arc = (i) => {
  const at = (deg) => [120 + 82 * Math.sin((deg * Math.PI) / 180), 120 - 82 * Math.cos((deg * Math.PI) / 180)].map((n) => n.toFixed(2)).join(" ");
  return `M${at(i * 12 + 1.6)}A82 82 0 0 1 ${at((i + 1) * 12 - 1.6)}`;
};

export function ThirtyDays() {
  const [ref, go] = useGo(0.25);
  return (
    <div ref={ref} className="gr-clock" data-go={go}>
      <svg viewBox="0 0 240 240" role="img" aria-label="A ring of 30 days, the time a party has to accept or return a gift">
        {Array.from({ length: 30 }, (_, i) => <path key={i} d={arc(i)} className="gr-day" data-last={i === 29 ? "1" : undefined} style={{ "--i": i }} />)}
        {[[1, 6, 0], [10, 114, 0], [20, 234, 0], [30, 354, 0]].map(([day, deg]) => (
          <text key={day} className="gr-daynum" x={120 + 104 * Math.sin((deg * Math.PI) / 180)} y={124 - 104 * Math.cos((deg * Math.PI) / 180)}>{day}</text>
        ))}
        <text x="120" y="128" className="gr-big">30</text>
        <text x="120" y="154" className="gr-small">days to decide</text>
      </svg>
      <ol>
        {DAYS.map((d, i) => {
          const Icon = d.icon;
          return <li key={d.title} style={{ "--i": i, "--c": d.colour }}><i aria-hidden="true"><Icon size={24} /></i><span>{d.at}</span><b>{d.title}</b><p>{d.text}</p></li>;
        })}
      </ol>
      <p className="gr-duty">The party’s registered treasurer is responsible for making sure all this happens, and for keeping records that show how the checks were done.</p>
    </div>
  );
}

/* ---- Where a gift that cannot be kept goes --------------------------------------------------------------------------------------------------- */

const Person = () => <g><circle cx="34" cy="38" r="11" fill="#f1c7a2" /><path d="M14 78c0-30 40-30 40 0z" fill="#2C5F9E" /></g>;
const Bank = () => <g><path d="M10 40L34 24l24 16z" fill="#d9d3c2" /><path d="M16 42h6v30h-6zM31 42h6v30h-6zM46 42h6v30h-6z" fill="#8a94a6" /><rect x="10" y="72" width="48" height="6" rx="2" fill="#8a94a6" /></g>;
const Treasury = () => <g><rect x="10" y="30" width="48" height="48" rx="5" fill="#5E4B8B" /><circle cx="34" cy="54" r="13" fill="#e9bd52" /><text x="34" y="60" style={{ font: '800 17px "Figures", sans-serif', textAnchor: "middle" }} fill="#4a3305">£</text><rect x="6" y="78" width="56" height="5" rx="2" fill="#3f3360" /></g>;
const Office = () => <g><rect x="182" y="34" width="44" height="44" rx="4" fill="#9a3f55" />{[190, 208].map((x) => [42, 56].map((y) => <rect key={`${x}-${y}`} x={x} y={y} width="10" height="9" rx="1.5" fill="#ffe2a0" />))}<rect x="178" y="78" width="52" height="5" rx="2" fill="#6d2b3c" /></g>;

const ROUTES = [
  { title: "If the donor is known", text: "Return it to them within 30 days of receiving it.", to: Person, label: "Back to the donor" },
  { title: "If the donor is unknown", text: "Return it within 30 days to the person who transferred it, or to the financial institution that was used.", to: Bank, label: "Back the way it came" },
  { title: "If neither can be found", text: "Send it to the Electoral Commission, which pays it into the Consolidated Fund, managed by HM Treasury.", to: Treasury, label: "To the public purse" },
];

export function SentBack() {
  const [ref, go] = useGo(0.25);
  return (
    <ol ref={ref} className="gr-back" data-go={go}>
      {ROUTES.map((r, i) => {
        const To = r.to;
        return (
          <li key={r.title} style={{ "--i": i }}>
            <svg viewBox="0 0 240 92" aria-hidden="true">
              <To /><Office />
              <path className="gr-way" d="M172 62C140 62 104 62 72 62" />
              <path d="M80 55l-10 7 10 7" fill="none" stroke="#9a3f55" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              <g className="gr-gift"><rect x="-11" y="-9" width="22" height="18" rx="3" fill="#e9bd52" /><rect x="-13" y="-13" width="26" height="7" rx="2" fill="#f4d37d" /><rect x="-3" y="-13" width="6" height="22" fill="#9a3f55" /></g>
            </svg>
            <em>{r.label}</em>
            <b>{r.title}</b>
            <p>{r.text}</p>
          </li>
        );
      })}
    </ol>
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
