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

// One small street scene for each way back. Flat shapes only: Safari draws SVG filters at low resolution.
const Ground = () => (
  <g>
    <rect width="280" height="128" fill="#f6eef0" />
    <circle cx="46" cy="66" r="50" fill="#efe2e5" />
    <circle cx="234" cy="66" r="50" fill="#efe2e5" />
    <rect y="108" width="280" height="20" fill="#e6d6da" />
    <path d="M0 108h280" stroke="#cfb7bd" strokeWidth="1.4" />
  </g>
);
// The party's office: rosette over the door, flag on the roof.
const Office = () => (
  <g>
    <path d="M236 40V18" stroke="#5a2432" strokeWidth="2" strokeLinecap="round" />
    <path d="M237 19c8-4 11 4 20 0v13c-9 4-12-4-20 0z" fill="#c9566f" />
    <rect x="208" y="40" width="56" height="68" rx="3" fill="#9a3f55" />
    <rect x="204" y="38" width="64" height="7" rx="2" fill="#6d2b3c" />
    {[217, 247].map((x) => [52, 70].map((y) => (
      <g key={`${x}-${y}`}><rect x={x - 3} y={y} width="13" height="12" rx="2" fill="#ffe2a0" /><path d={`M${x + 3.5} ${y}v12M${x - 3} ${y + 6}h13`} stroke="#c99a4a" strokeWidth="1" /></g>
    )))}
    <path d="M227 108V93a9 9 0 0 1 18 0v15z" fill="#4c1d2a" />
    <circle cx="241" cy="99" r="1.5" fill="#e9bd52" />
    <circle cx="236" cy="63" r="6.5" fill="#fff" /><circle cx="236" cy="63" r="3" fill="#9a3f55" />
    <path d="M233 68l-3 9 5-3 3 4 1-9z" fill="#fff" />
  </g>
);
const Person = () => (
  <g>
    <ellipse cx="46" cy="109" rx="30" ry="4" fill="#cfb7bd" />
    <path d="M22 108V92c0-15 11-22 24-22s24 7 24 22v16z" fill="#2C5F9E" />
    <path d="M38 71l8 13 8-13z" fill="#fff" />
    <path d="M46 80l-3 4 3 18 3-18z" fill="#1d416f" />
    <rect x="40" y="62" width="12" height="11" rx="5" fill="#e3ac84" />
    <circle cx="46" cy="50" r="16" fill="#f1c7a2" />
    <path d="M29 50c-2-24 36-24 34-1-3-9-10-7-18-10-5 5-13 4-16 11z" fill="#4a3325" />
    <circle cx="40.5" cy="52" r="1.7" fill="#3a2a20" /><circle cx="51.5" cy="52" r="1.7" fill="#3a2a20" />
    <path d="M41 59q5 3.500 10 0" fill="none" stroke="#a0603f" strokeWidth="1.6" strokeLinecap="round" />
    <path d="M28 106V93M64 106V93" stroke="#1d416f" strokeWidth="1.6" />
  </g>
);
const Bank = () => (
  <g>
    <ellipse cx="46" cy="109" rx="40" ry="4" fill="#cfb7bd" />
    <path d="M8 56L46 34l38 22z" fill="#f3eee2" stroke="#8a94a6" strokeWidth="2" strokeLinejoin="round" />
    <circle cx="46" cy="48" r="6" fill="#e9bd52" /><circle cx="46" cy="48" r="3" fill="none" stroke="#a9701f" strokeWidth="1.2" />
    <rect x="10" y="56" width="72" height="7" fill="#8a94a6" />
    {[17, 32, 54, 69].map((x) => <g key={x}><rect x={x} y="63" width="7" height="36" fill="#d9d3c2" /><path d={`M${x + 2.5} 65v32M${x + 4.6} 65v32`} stroke="#b9b09a" strokeWidth="0.9" /></g>)}
    <path d="M40 99V82a6 6 0 0 1 12 0v17z" fill="#47556b" />
    <rect x="8" y="99" width="76" height="5" fill="#8a94a6" /><rect x="4" y="104" width="84" height="5" rx="1.5" fill="#6f7a8d" />
  </g>
);
const Treasury = () => (
  <g>
    <ellipse cx="46" cy="109" rx="38" ry="4" fill="#cfb7bd" />
    <path d="M14 108V46a32 20 0 0 1 64 0v62z" fill="#5E4B8B" />
    <path d="M14 46a32 20 0 0 1 64 0z" fill="#4a3a70" />
    <path d="M46 26V16" stroke="#3f3360" strokeWidth="2" /><circle cx="46" cy="14" r="3" fill="#e9bd52" />
    <circle cx="46" cy="66" r="19" fill="#e9bd52" stroke="#a9701f" strokeWidth="2.400" />
    <circle cx="46" cy="66" r="13.500" fill="none" stroke="#fbe3a0" strokeWidth="1.400" />
    <text x="46" y="74" style={{ font: '800 22px "Public Sans", system-ui, sans-serif', textAnchor: "middle" }} fill="#5a3d06">£</text>
    {[22, 34, 52, 64].map((x) => <rect key={x} x={x} y="90" width="6" height="18" fill="#7a67a8" />)}
    <rect x="8" y="107" width="76" height="4" rx="1.5" fill="#3f3360" />
  </g>
);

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
            <svg viewBox="0 0 280 128" aria-hidden="true">
              <Ground />
              <To /><Office />
              <path className="gr-way" d="M212 70C190 28 130 26 104 66" />
              <path d="M100.5 71.5L100.800 58.800L111.600 65.800z" fill="#9a3f55" stroke="#9a3f55" strokeWidth="2" strokeLinejoin="round" />
              <g className="gr-gift">
                <rect x="-13" y="-8" width="26" height="20" rx="3" fill="#e9bd52" />
                <rect x="-15" y="-13" width="30" height="8" rx="2.5" fill="#f4d37d" />
                <rect x="-3.5" y="-13" width="7" height="25" fill="#9a3f55" />
                <path d="M0-13c-6 0-9-7-4-7 3 0 4 3 4 7 0-4 1-7 4-7 5 0 2 7-4 7z" fill="none" stroke="#9a3f55" strokeWidth="2.6" strokeLinejoin="round" />
              </g>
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
