/** @jsxImportSource react */
import { ASSOCIATION_RULES } from "../../data/associationRules";
import { useGo } from "./useGo";

// The pictures for the dark money page. Each is drawn in SVG and moves by animation written into the picture, so it needs no script and stands
// still for anyone who has asked for less motion.

const pounds = (n) => `£${n.toLocaleString("en-GB")}`;
const INK = "#1B2438";
const SOFT = "#5B6784";
const FONT = "Public Sans, system-ui, sans-serif";

// The three amounts that decide what an association must report, as three stations along a rail that darkens as the sum grows, each with a rising meter, and
// the registration threshold underneath. It plays once, when it scrolls into view.
export function Thresholds() {
  const [ref, go] = useGo(0.25);
  const ignore = pounds(ASSOCIATION_RULES.ignore), report = pounds(ASSOCIATION_RULES.reportOver), notify = pounds(ASSOCIATION_RULES.notifyOver);
  const steps = [
    { c: "#7B8BA5", state: "Not counted", t: `${ignore} or less`, s: "Left out of the sums altogether" },
    { c: "#E8801F", state: "Counted", t: `Over ${ignore}`, s: "Added up for each source, but not yet reported" },
    { c: "#C93A55", state: "Reported", t: `Over ${report} from one source`, s: `Must be reported, but only once the association has given more than ${notify} in a year` },
  ];
  return (
    <div ref={ref} className="dm-th" data-go={go} role="img" aria-label={`Three steps: ${ignore} or less is not counted, more than ${ignore} is counted, more than ${report} from one source must be reported once the association has given more than ${notify} in a year`}>
      <ol className="dm-th-row" aria-hidden="true">
        {steps.map((st, i) => (
          <li key={st.t} style={{ "--tc": st.c, "--i": i }}>
            <span className="dm-th-node">{i + 1}</span>
            <div className="dm-th-card">
              <span className="dm-th-state"><span className="dm-th-meter">{[0, 1, 2].map((k) => <i key={k} data-on={k <= i ? "1" : "0"} />)}</span>{st.state}</span>
              <b>{st.t}</b>
              <p>{st.s}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="dm-th-note" aria-hidden="true">Until an association has given {notify} in a year: no report at all</p>
    </div>
  );
}

// How the £435,000 given to the DUP in 2016 was spent, from the Electoral Commission's findings as the page describes them.
export function SpendBar() {
  return (
    <>
      <SpendBarWide />
      <SpendBarTall />
    </>
  );
}

const SPEND = [
  { w: 282, c: "#6E4B6E", t: "£282,000", s: "four-page Metro advert" },
  { w: 100, c: "#9C6B30", t: "about £100,000", s: "campaign merchandise" },
  { w: 43, c: "#5A7FA6", t: "", s: "" },
  { w: 10, c: "#9AA6B8", t: "", s: "" },
];

// On a phone the bar runs across the box with its two named parts listed beneath it, and the three findings below that, as ordinary wrapping text.
function SpendBarTall() {
  return (
    <div className="st-trail-tall dm-spend" role="img" aria-label="The 435,000 pound donation: about 425,000 pounds was spent on Vote Leave campaigning in England, including 282,000 pounds on a Metro advert and about 100,000 pounds on merchandise">
      <b className="dm-spend-t">£435,000 donated to the DUP in 2016</b>
      <div className="dm-spend-bar">{SPEND.map((p, i) => <i key={i} style={{ flexGrow: p.w, background: p.c, animationDelay: `${0.2 + i * 0.2}s` }} />)}</div>
      <ul className="dm-spend-key">
        {SPEND.filter((p) => p.t).map((p) => <li key={p.t} style={{ "--c": p.c }}><i /><b>{p.t}</b><span>{p.s}</span></li>)}
      </ul>
      <p className="dm-spend-lead">Around £425,000 went on Vote Leave campaigning in England</p>
      <p>None of it was spent in Northern Ireland, where the DUP actually stands for election.</p>
      <p>The Electoral Commission fined the donor group £6,000 for failing to cooperate. It could not make it name its source.</p>
    </div>
  );
}

function SpendBarWide() {
  const parts = SPEND;
  const total = parts.reduce((t, p) => t + p.w, 0);
  const starts = parts.map((_, i) => parts.slice(0, i).reduce((t, p) => t + (p.w / total) * 900, 0));
  return (
    <svg className="st-trail-wide" viewBox="0 0 900 240" role="img" aria-label="The 435,000 pound donation: about 425,000 pounds was spent on Vote Leave campaigning in England, including 282,000 pounds on a Metro advert and about 100,000 pounds on merchandise">
      <text x="0" y="26" fontSize="20" fontWeight="800" fill={INK} fontFamily="Figures, Newsreader, Georgia, serif">£435,000 donated to the DUP in 2016</text>
      {parts.map((p, i) => { const w = (p.w / total) * 900; const x = starts[i]; return (
        <g key={i} style={{ animation: `stGrow 1s var(--ease-out) ${0.2 + i * 0.2}s backwards`, transformOrigin: `${x}px 90px`, transformBox: "view-box" }}>
          <rect x={x + 1} y="50" width={Math.max(w - 3, 2)} height="70" rx="12" fill={p.c} />
          {p.t && <text x={x + 14} y="82" fontSize={w > 150 ? 22 : 15} fontWeight="800" fill="#fff" fontFamily="Figures, Newsreader, Georgia, serif">{p.t}</text>}
          {p.s && <text x={x + 14} y="104" fontSize="13" fontWeight="600" fill="#fff" fontFamily="Public Sans, system-ui, sans-serif">{p.s}</text>}
        </g>); })}
      <path d="M 0 140 H 868" stroke="#6E4B6E" strokeWidth="3" strokeLinecap="round" /><path d="M 0 132 V 148 M 868 132 V 148" stroke="#6E4B6E" strokeWidth="3" />
      <text x="0" y="168" fontSize="16" fontWeight="800" fill="#6E4B6E" fontFamily="Public Sans, system-ui, sans-serif">Around £425,000 went on Vote Leave campaigning in England</text>
      <text x="0" y="196" fontSize="15" fontWeight="600" fill={INK} fontFamily="Public Sans, system-ui, sans-serif">None of it was spent in Northern Ireland, where the DUP actually stands for election.</text>
      <text x="0" y="222" fontSize="15" fontWeight="600" fill={INK} fontFamily="Public Sans, system-ui, sans-serif">The Electoral Commission fined the donor group £6,000 for failing to cooperate. It could not make it name its source.</text>
    </svg>
  );
}

// Northern Ireland's donor secrecy on a line of dates: lifted in 2017, never backdated, so the 2016 gift stays inside the secret window.
export function Secrecy() {
  return (
    <>
      <SecrecyWide />
      <SecrecyTall />
    </>
  );
}

const SECRECY = [
  { t: "January 2014", s: "Backdating the change was considered, and not done", c: "#9C6B30" },
  { t: "Early 2016", s: "The DUP's £435,000 donation is made", c: "#9C3B3B" },
  { t: "1 July 2017", s: "Secrecy lifted, from this date on only", c: "#3F7D5C" },
];

// Down the page on a phone: the dates in order on a rail that is hatched red while donors could stay secret and green once they had to be named.
function SecrecyTall() {
  return (
    <ol className="st-trail-tall dm-sec" aria-label="A timeline: January 2014 when backdating was considered and rejected, early 2016 when the DUP donation was made, and 1 July 2017 when secrecy ended">
      {SECRECY.map((m, i) => (
        <li key={m.t} style={{ "--c": m.c, "--i": i }} data-end={i === 2 ? "1" : "0"}>
          <span className="dm-sec-dot" />
          <b>{m.t}</b>
          <p>{m.s}</p>
          {i === 0 && <em className="dm-sec-band" data-k="secret">Donors secret by law</em>}
          {i === 2 && <em className="dm-sec-band" data-k="named">Donors named</em>}
        </li>
      ))}
    </ol>
  );
}

function SecrecyWide() {
  const [ref, go] = useGo(0.25);
  const rail = 140;
  const marks = [{ x: 120, ...SECRECY[0] }, { x: 400, ...SECRECY[1] }, { x: 640, ...SECRECY[2] }];
  return (
    <svg ref={ref} data-go={go} className="st-trail-wide dmx" viewBox="0 0 900 250" fontFamily={FONT} role="img" aria-label="A timeline: January 2014 when backdating was considered and rejected, early 2016 when the DUP donation was made, and 1 July 2017 when secrecy ended">
      <defs>
        <pattern id="sec-h" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="10" height="10" fill="#F6E9E9" /><rect width="3.500" height="10" fill="#E3B5B5" /></pattern>
        <clipPath id="sec-clip"><rect x="20" y={rail - 22} width="860" height="44" rx="22" /></clipPath>
      </defs>
      <g style={{ animation: "stGrow 1.1s var(--ease-out) 0.1s backwards", transformOrigin: `20px ${rail}px`, transformBox: "view-box" }}>
        <rect x="20" y={rail - 22} width="860" height="44" rx="22" fill="#fff" />
        <g clipPath="url(#sec-clip)">
          <rect x="20" y={rail - 22} width="620" height="44" fill="url(#sec-h)" />
          <rect x="640" y={rail - 22} width="240" height="44" fill="#E1F1E8" />
          <path d={`M 640 ${rail - 22} V ${rail + 22}`} stroke="#fff" strokeWidth="5" />
        </g>
        <rect x="20" y={rail - 22} width="860" height="44" rx="22" fill="none" stroke="#C9CFDB" strokeWidth="1.500" />
      </g>
      <g className="dmx-in" style={{ "--d": 0.7 }}>
        <g>
          <rect x="156" y={rail - 12} width="168" height="24" rx="12" fill="#fff" fillOpacity="0.92" stroke="#9C3B3B" strokeWidth="1.500" />
          <text x="240" y={rail + 5} textAnchor="middle" fontSize="13.500" fontWeight="800" fill="#7A2E2E">Donors secret by law</text>
        </g>
        <g>
          <rect x="700" y={rail - 12} width="120" height="24" rx="12" fill="#fff" fillOpacity="0.92" stroke="#3F7D5C" strokeWidth="1.500" />
          <text x="760" y={rail + 5} textAnchor="middle" fontSize="13.500" fontWeight="800" fill="#2B5E43">Donors named</text>
        </g>
      </g>
      {marks.map((m, i) => (
        <g key={m.t} className="dmx-in" style={{ "--d": 0.5 + i * 0.3 }}>
          <rect x={m.x - 84} y="18" width="168" height="40" rx="20" fill="#fff" stroke={m.c} strokeWidth="2.500" />
          <text x={m.x} y="44" textAnchor="middle" fontSize="17" fontWeight="800" fill={m.c}>{m.t}</text>
          <path d={`M ${m.x} 58 V ${rail - 12}`} stroke={m.c} strokeWidth="2.500" strokeDasharray="2 5" strokeLinecap="round" />
          {i === 1 && <circle className="dmx-ping" cx={m.x} cy={rail} r="13" fill="none" stroke={m.c} strokeWidth="3" />}
          <circle cx={m.x} cy={rail} r="12" fill={m.c} stroke="#fff" strokeWidth="4" />
          <foreignObject x={m.x - 105} y={rail + 34} width="210" height="76"><div xmlns="http://www.w3.org/1999/xhtml" style={{ textAlign: "center", font: "600 14px/1.4 Public Sans, system-ui, sans-serif", color: SOFT }}>{m.s}</div></foreignObject>
        </g>
      ))}
    </svg>
  );
}
