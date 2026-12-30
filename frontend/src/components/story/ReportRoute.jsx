import { useGo } from "./useGo";
import "../../reportroute.css";
import Glyph from "../Glyph";

// How a committee's report travels: from the committee's table, onto paper, across to the government, and back as a published reply. Four drawn scenes on one track, with the
// two months the government has marked on the stretch where it applies.
const INK = "#1B2438";

const Art = ({ children }) => <svg viewBox="0 0 120 84" aria-hidden="true">{children}</svg>;

const STOPS = [
  {
    title: "A committee investigates", text: "Ministers, experts and the public give evidence", c: "#2C7DA0",
    art: (
      <Art>
        {[[22, 29], [41, 23], [60, 21], [79, 23], [98, 29]].map(([x, y], i) => (
          <g key={x} className="rr-head" style={{ "--k": i }}>
            <path d={`M ${x - 9} ${y + 30} v -11 c 0 -6 4 -10 9 -10 c 5 0 9 4 9 10 v 11 z`} fill={["#3C8DAD", "#2C7DA0", "#14506B", "#2C7DA0", "#3C8DAD"][i]} />
            <circle cx={x} cy={y} r="6.500" fill={["#F2C9A5", "#C68E63", "#F2C9A5", "#8D5B3C", "#EAB98F"][i]} stroke={INK} strokeWidth="1.400" />
          </g>
        ))}
        <path d="M 8 55 Q 60 39 112 55 V 68 Q 60 53 8 68 Z" fill="#A87436" stroke={INK} strokeWidth="1.400" strokeLinejoin="round" />
        <path d="M 8 55 Q 60 39 112 55" fill="none" stroke="#D2A25F" strokeWidth="3.200" strokeLinecap="round" />
        {[[22, 53], [41, 49], [60, 47.500], [79, 49], [98, 53]].map(([x, y]) => <rect key={x} x={x - 5} y={y - 1} width="10" height="4" rx="1" fill="#fff" stroke={INK} strokeWidth="0.800" />)}
        <rect x="48" y="66" width="24" height="10" rx="2.500" fill="#fff" stroke={INK} strokeWidth="1.400" />
        <path d="M 53 71 h 14" stroke="#2C7DA0" strokeWidth="2.400" strokeLinecap="round" />
      </Art>
    ),
  },
  {
    title: "It publishes a report", text: "What it found, and what should change", c: "#7B5BD6",
    art: (
      <Art>
        <rect x="42" y="12" width="46" height="62" rx="4" fill="#D9CFF5" stroke={INK} strokeWidth="1.4" transform="rotate(8 65 43)" />
        <rect x="36" y="9" width="46" height="64" rx="4" fill="#fff" stroke={INK} strokeWidth="1.6" />
        <path d="M 36 13 q 0 -4 4 -4 h 38 q 4 0 4 4 v 12 h -46 z" fill="#7B5BD6" stroke={INK} strokeWidth="1.6" />
        {[34, 42, 50, 58].map((y, i) => <path key={y} className="rr-line" style={{ "--k": i }} d={`M 44 ${y} h ${i === 3 ? 18 : 30}`} stroke="#8A94A6" strokeWidth="3" strokeLinecap="round" />)}
        <path d="M 68 62 v 18 l 5 -4 l 5 4 v -18 z" fill="#C88A1E" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
      </Art>
    ),
  },
  {
    title: "The government replies", text: "It has agreed to answer in writing", c: "#B7791F",
    art: (
      <Art>
        <path d="M 14 30 L 46 12 L 78 30 Z" fill="#E9DCC0" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
        <circle cx="46" cy="23" r="3.400" fill="#C9A866" />
        <rect x="18" y="30" width="56" height="38" fill="#F5EBD5" stroke={INK} strokeWidth="1.6" />
        {[30, 46, 62].map((x) => <rect key={x} x={x - 3} y="36" width="6" height="26" rx="2" fill="#C9A866" />)}
        <rect x="12" y="68" width="68" height="7" rx="2" fill="#C9A866" stroke={INK} strokeWidth="1.4" />
        <circle cx="90" cy="30" r="19" fill="#fff" stroke="#B7791F" strokeWidth="4" />
        <path className="rr-hand" d="M 90 30 V 18" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
        <path d="M 90 30 h 8" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="90" cy="30" r="2.6" fill={INK} />
      </Art>
    ),
  },
  {
    title: "The reply is published", text: "Yes, no or not yet, for each recommendation", c: "#3F7D5C",
    art: (
      <Art>
        <rect x="26" y="7" width="68" height="70" rx="7" fill="#fff" stroke={INK} strokeWidth="1.6" />
        {[["#3F7D5C", "M -3.800 0.200 L -1.200 2.800 L 3.800 -2.600"], ["#B3262E", "M -3 -3 L 3 3 M 3 -3 L -3 3"], ["#B7791F", null]].map(([c, d], i) => (
          <g key={c} transform={`translate(42 ${22 + i * 20})`}>
            <g className="rr-mark" style={{ "--k": i }}>
              <circle r="8" fill={c} />
              {d ? <path d={d} fill="none" stroke="#fff" strokeWidth="2.400" strokeLinecap="round" strokeLinejoin="round" />
                : [-3.800, 0, 3.800].map((x) => <circle key={x} cx={x} cy="0" r="1.350" fill="#fff" />)}
            </g>
            <path d="M 14 -3 h 30 M 14 4 h 20" stroke="#8A94A6" strokeWidth="3" strokeLinecap="round" />
          </g>
        ))}
      </Art>
    ),
  },
];

export default function ReportRoute() {
  const [ref, go] = useGo(0.2);
  return (
    <ol ref={ref} className="rr" data-go={go}>
      {STOPS.map((s, i) => (
        <li key={s.title} style={{ "--tc": s.c, "--i": i }}>
          <div className="rr-card">
            <span className="rr-art">{s.art}</span>
            <span className="rr-step"><Glyph text={i + 1} /></span>
            <b>{s.title}</b>
            <small>{s.text}</small>
          </div>
          {i < STOPS.length - 1 && <span className="rr-link" aria-hidden="true">{i === 1 && <em>about 2 months</em>}</span>}
        </li>
      ))}
    </ol>
  );
}
