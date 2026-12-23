/** @jsxImportSource react */
// The picture at the top of Backbench bills and motions: every private member's bill of the last session as one flow that sheds a ribbon at each hurdle into the box
// that counts them, for all of them or one kind at a time; then the ballot and the early day motion drawn beside it. Every count is passed in from data/backbench.json by the page.
import { useLayoutEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { useGo } from "./useGo";
import { river, riverStages } from "../../lib/billRiver";
import { BallotDrum } from "./BallotDrum";
import "../../billcourse.css";

const BANDS = {
  gone: { colour: "#8B93A7", means: "Taken back by the MP or peer who brought it in, or voted down. The list does not say at which stage." },
  first: { colour: "#A7B4D4", means: "Given a title and printed at first reading, and then went no further." },
  second: { colour: "#5F86D6", means: "Listed for its main debate, second reading, and never got past it." },
  later: { colour: "#B08BE0", means: "Got past second reading but did not finish in the House where it started." },
  otherHouse: { colour: "#E58E5A", means: "Passed one House, then ran out of time before both had agreed it." },
  law: { colour: "#FFD36B", means: "Passed both the Commons and the Lords and received Royal Assent." },
};
// The boxes, in the order the ribbons reach them.
const ORDER = ["gone", "second", "first", "later", "otherHouse", "law"];
const KINDS = [["all", "All bills"], ["ballot", "Ballot"], ["tenMinute", "Ten Minute Rule"], ["presentation", "Presentation"], ["lords", "From the Lords"]];
const n = (x) => Number(x).toLocaleString("en-GB");

function useWidth() {
  const ref = useRef(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    setWidth(el.clientWidth);
    if (typeof ResizeObserver === "undefined") return undefined;
    const seen = new ResizeObserver(() => setWidth(el.clientWidth));
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  return [ref, width];
}

// Small lights travelling along a ribbon, more of them the more bills it stands for.
function Travellers({ d, count, seconds }) {
  return Array.from({ length: count }, (_, i) => (
    <circle key={i} r="2.4" fill="#fff" opacity="0.8">
      <animateMotion dur={`${seconds}s`} begin={`${-((i * seconds) / count).toFixed(2)}s`} repeatCount="indefinite" path={d} />
    </circle>
  ));
}

// Where the hurdles and boxes stand, for a flow across a wide screen or down a narrow one.
function layout(counts, width) {
  const tall = width < 640;
  if (tall) {
    const floor = Math.round(width * 0.46);
    const thick = Math.min(112, floor * 0.64);
    const ends = { gone: 62, second: 184, first: 292, later: 392, otherHouse: 492, law: 592 };
    const wide = (counts.second / Math.max(1, counts.total)) * thick;
    return { tall, floor, thick, top: 2, ends, gates: [8, Math.max(70, ends.second - wide / 2 - 16), 338, 438, 546], height: 640 };
  }
  const thick = Math.min(168, width * 0.17);
  const ends = Object.fromEntries(ORDER.map((key, i) => [key, ((i + 0.5) * width) / ORDER.length]));
  const wide = (counts.second / Math.max(1, counts.total)) * thick;
  return { tall, floor: 336, thick, top: 76, ends, gates: [14, Math.min(width * 0.155, ends.second - wide / 2 - 12), width * 0.5, width * 0.67, width * 0.835], height: 336 };
}

function River({ counts, shape, width, lit, onLit, still }) {
  const { tall, floor, thick, top, ends, gates, height } = shape;
  const geo = river(counts, { gates, ends, top, thick, floor, flip: tall });
  const stages = riverStages(counts);
  const pointer = (key) => ({ onPointerEnter: (e) => e.pointerType === "mouse" && onLit(key), onPointerLeave: (e) => e.pointerType === "mouse" && onLit(null), onClick: () => onLit(key) });
  // the headings above the wide flow: each stands where its count is first true
  const heads = [[58, stages[0]], [Math.max(190, gates[1]), stages[1]], [gates[2], stages[2]], [ends.law, stages[3]]];
  return (
    <svg className="pmb-river" data-tall={tall ? "1" : undefined} data-lit={lit ?? undefined} viewBox={`0 0 ${width} ${height}`} width="100%" height={height} role="img" aria-label={stages.map((s) => `${s.title}: ${n(s.n)}`).join(". ")}>
      <defs>
        <linearGradient id="pmbMain" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={tall ? 0 : ends.law} y2={tall ? ends.law : 0}>
          <stop offset="0" stopColor="#6E98EC" /><stop offset="0.45" stopColor="#9C93E8" /><stop offset="1" stopColor="#FFD36B" />
        </linearGradient>
        {Object.entries(BANDS).map(([key, band]) => (
          <linearGradient key={key} id={`pmbFall-${key}`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={tall ? floor : 0} y2={tall ? 0 : floor}>
            <stop offset="0.2" stopColor={band.colour} stopOpacity="0.62" /><stop offset="1" stopColor={band.colour} stopOpacity="1" />
          </linearGradient>
        ))}
      </defs>
      {!tall && heads.map(([x, s], i) => (
        <g key={s.key} className="pmb-gate" data-law={s.key === "law" ? "1" : undefined}>
          {i > 0 && i < 3 && <path d={`M${x} 58V${top - 3}`} />}
          <rect x={x - (i === 0 ? 58 : 72)} y="2" width={i === 0 ? 116 : 144} height="56" rx="14" />
          <text className="pmb-gate-title" x={x} y="21">{s.title}</text>
          <text className="pmb-gate-n" x={x} y="49">{n(s.n)}</text>
        </g>
      ))}
      {geo.ribbons.map((r) => (
        <path key={r.key} className="pmb-band" data-key={r.key} data-on={lit === r.key ? "1" : undefined} d={r.d} fill={`url(#pmbFall-${r.key})`} {...pointer(r.key)} />
      ))}
      {geo.main.map((m) => <path key={m.key} className="pmb-main" data-on={lit === "law" ? "1" : undefined} d={m.d} fill="url(#pmbMain)" {...pointer("law")} />)}
      {!still && (
        <g className="pmb-travel" aria-hidden="true">
          {geo.main[0] && <Travellers d={geo.main[0].line} count={2} seconds={1.4} />}
          {geo.ribbons.map((r) => <Travellers key={r.key} d={r.line} count={Math.max(1, Math.min(9, Math.round(r.n / 30)))} seconds={3.4} />)}
        </g>
      )}
    </svg>
  );
}

export function BillCourse({ why, byKind, total, lastEnded, ballotNow, motions }) {
  const [ref, go] = useGo(0.15);
  const [kind, setKind] = useState("all");
  const [pinned, setPinned] = useState(null);
  const [over, setOver] = useState(null);
  const [box, width] = useWidth();
  const reduced = useReducedMotion();
  const still = reduced || (typeof document !== "undefined" && document.documentElement.hasAttribute("data-calm"));
  const counts = kind === "all" ? total : byKind[kind];
  const boxes = {
    gone: { n: counts.withdrawn + counts.defeated, label: counts.defeated ? "Withdrawn or voted down" : "Withdrawn" },
    second: { n: counts.second, label: "Stopped at second reading" },
    first: { n: counts.first, label: "Only introduced" },
    later: { n: counts.later, label: "Stopped later in the first House" },
    otherHouse: { n: counts.otherHouse, label: "Fell in the other House" },
    law: { n: counts.law, label: "Became law" },
  };
  const lit = over ?? pinned;
  const shown = boxes[lit]?.n > 0 ? lit : null;
  const light = (key, hover) => (hover ? setOver(key) : setPinned(key));
  const share = (x) => { const pc = Math.round((x / Math.max(1, counts.total)) * 100); return x > 0 && pc === 0 ? "under 1%" : `${pc}%`; };
  const shape = width > 0 ? layout(counts, width) : null;
  return (
    <section ref={ref} className="pmb" data-go={go} aria-labelledby="h-pmb">
      <h2 id="h-pmb">How far does a backbencher’s bill get?</h2>
      <p className="pmb-why">{why}</p>
      <div className="pmb-pick" role="group" aria-label="Kind of bill">
        {KINDS.map(([key, label]) => (
          <button key={key} type="button" aria-pressed={kind === key} onClick={() => { setKind(key); setPinned(null); }}>{label} <b>{n(key === "all" ? total.total : byKind[key].total)}</b></button>
        ))}
      </div>
      <div className="pmb-course">
        <p className="pmb-sum" aria-live="polite">
          <b>{n(counts.law)}</b> of <b>{n(counts.total)}</b> became law in the last session{lastEnded ? `, which ended on ${lastEnded}` : ""}.
        </p>
        {shape?.tall && (
          <ol className="pmb-strip">
            {riverStages(counts).map((st) => <li key={st.key} data-law={st.key === "law" ? "1" : undefined}><b>{n(st.n)}</b><span>{st.title}</span></li>)}
          </ol>
        )}
        <div className="pmb-flow" data-tall={shape?.tall ? "1" : undefined} ref={box}>
          {shape && <River key={`${kind}-${shape.tall}`} counts={counts} shape={shape} width={width} lit={shown} still={still} onLit={setOver} />}
          <ul className="pmb-ends">
            {ORDER.map((key, i) => {
              const b = boxes[key];
              const tallAt = shape?.tall ? { left: shape.floor, top: shape.ends[key] - Math.max(72, (b.n / Math.max(1, counts.total)) * shape.thick) / 2, height: Math.max(72, (b.n / Math.max(1, counts.total)) * shape.thick) } : undefined;
              return (
                <li key={key} style={{ "--c": BANDS[key].colour, "--i": i, ...tallAt }}>
                  <button type="button" disabled={!b.n} aria-pressed={pinned === key} onClick={() => light(pinned === key ? null : key)} onPointerEnter={(e) => e.pointerType === "mouse" && light(key, true)} onPointerLeave={(e) => e.pointerType === "mouse" && light(null, true)}>
                    <b>{n(b.n)}</b><span>{b.label}</span><i>{share(b.n)}</i>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
        <p className="pmb-means" aria-live="polite">{shown ? BANDS[shown].means : "The thicker the ribbon, the more bills. Press a box to pick it out. Every bill falls if it has not passed when the session ends."}</p>
      </div>

      <div className="pmb-pair">
        <div className="pmb-card">
          <BallotDrum drawn={ballotNow} />
          <h3>The ballot is the best ticket</h3>
          <p>Names are drawn by lottery, and the winners get first call on debating time. <strong>{n(byKind.ballot.law)} of the {n(total.law)}</strong> bills that became law last session came from it.</p>
        </div>
        <div className="pmb-card">
          <svg viewBox="0 0 220 130" aria-hidden="true">
            <rect x="56" y="8" width="108" height="114" rx="8" className="pmb-sheet" />
            <path d="M70 26h80M70 38h62" className="pmb-rule" />
            {[58, 74, 90, 106].map((y, i) => <path key={y} className="pmb-sign" style={{ "--i": i }} pathLength="100" d={`M72 ${y}c10-14 14 6 22-3s8 7 18-1 12-6 30 1`} />)}
          </svg>
          <h3>A motion collects names, not votes</h3>
          <p>An early day motion is never voted on and never becomes law. <strong>{n(motions.total)}</strong> have been tabled this session. A typical one has <strong>{n(motions.median)}</strong> signatures, and <strong>{n(motions.fiftyPlus)}</strong> have 50 or more.</p>
        </div>
      </div>
    </section>
  );
}
