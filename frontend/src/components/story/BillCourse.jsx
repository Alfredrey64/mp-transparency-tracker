/** @jsxImportSource react */
// The picture at the top of Backbench bills and motions: every private member's bill of the last session as one flow that narrows at each hurdle, for all of them or one
// kind at a time; then the ballot and the early day motion drawn beside it. Every count is passed in from data/backbench.json by the page.
import { useLayoutEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { useGo } from "./useGo";
import { river } from "../../lib/billRiver";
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

// Small lights travelling along a band, more of them the more bills it stands for.
function Travellers({ d, count, seconds, colour }) {
  return Array.from({ length: count }, (_, i) => (
    <circle key={i} r="2.6" fill={colour} opacity="0.9">
      <animateMotion dur={`${seconds}s`} begin={`${-((i * seconds) / count).toFixed(2)}s`} repeatCount="indefinite" path={d} />
    </circle>
  ));
}

function River({ counts, width, lit, onLit, still }) {
  const tall = width < 640;
  const view = tall ? { w: width, h: 620 } : { w: width, h: 340 };
  const geo = tall
    ? river(counts, { length: 620, top: 10, thick: Math.min(190, width * 0.5), floor: width - 8, pad: 40, flip: true, lead: 6, tail: 40 })
    : river(counts, { length: width, top: 62, thick: 168, floor: 332, pad: 6, tail: 30 });
  const at = geo.gates;
  const startThick = geo.lane.thick;
  const middle = geo.lane.top + geo.lane.end / 2;
  const lawLine = tall ? `M${middle} 0L${middle} ${at[3]}` : `M0 ${middle}L${at[3]} ${middle}`;
  const firstLine = tall ? `M${geo.lane.top + startThick / 2} 0V${at[1]}` : `M0 ${geo.lane.top + startThick / 2}H${at[1] - 40}`;
  const on = (key) => ({ onPointerEnter: (e) => e.pointerType === "mouse" && onLit(key), onPointerLeave: (e) => e.pointerType === "mouse" && onLit(null), onClick: () => onLit(key) });
  return (
    <svg className="pmb-river" data-tall={tall ? "1" : undefined} data-lit={lit ?? undefined} viewBox={`0 0 ${view.w} ${view.h}`} width="100%" height={view.h} role="img" aria-label={geo.stages.map((s) => `${s.title}: ${n(s.n)}`).join(". ")}>
      <defs>
        <linearGradient id="pmbMain" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={tall ? 0 : at[3]} y2={tall ? at[3] : 0}>
          <stop offset="0" stopColor="#7FA8F0" /><stop offset="0.45" stopColor="#9C93E8" /><stop offset="1" stopColor="#FFD36B" />
        </linearGradient>
        {Object.entries(BANDS).map(([key, band]) => (
          <linearGradient key={key} id={`pmbFall-${key}`} x1="0" y1="0" x2={tall ? 1 : 0} y2={tall ? 0 : 1}>
            <stop offset="0" stopColor={band.colour} stopOpacity="0.95" /><stop offset="1" stopColor={band.colour} stopOpacity="0.45" />
          </linearGradient>
        ))}
      </defs>
      {geo.stages.map((s, i) => {
        const anchor = tall ? "end" : i === 0 ? "start" : i === 3 ? "end" : "middle";
        const x = tall ? view.w - 6 : i === 0 ? 0 : i === 3 ? view.w : at[i];
        const y = tall ? (i === 0 ? 14 : at[i] - 30) : 16;
        return (
          <g key={s.key} className="pmb-gate">
            {i > 0 && <path d={tall ? `M4 ${at[i]}H${view.w - 4}` : `M${Math.min(at[i], view.w - 1.5)} 46V${geo.lane.top + startThick + 6}`} />}
            <text className="pmb-gate-title" x={x} y={y} textAnchor={anchor}>{s.title}</text>
            <text className="pmb-gate-n" x={x} y={y + 25} textAnchor={anchor} data-law={s.key === "law" ? "1" : undefined}>{n(s.n)}</text>
          </g>
        );
      })}
      {geo.peeled.map((p) => (
        <path key={p.key} className="pmb-band" data-key={p.key} data-on={lit === p.key ? "1" : undefined} d={p.d} fill={`url(#pmbFall-${p.key})`} {...on(p.key)} />
      ))}
      {geo.main.map((m) => <path key={m.key} className="pmb-main" data-on={lit === "law" ? "1" : undefined} d={m.d} fill="url(#pmbMain)" {...on("law")} />)}
      {!still && (
        <g className="pmb-travel" aria-hidden="true">
          <Travellers d={firstLine} count={6} seconds={2.6} colour="#fff" />
          {counts.law > 0 && <Travellers d={lawLine} count={3} seconds={5.5} colour="#fff" />}
          {geo.peeled.map((p) => <Travellers key={p.key} d={p.line} count={Math.max(1, Math.min(10, Math.round(p.n / 18)))} seconds={3.2} colour="#fff" />)}
        </g>
      )}
      {geo.peeled.filter((p) => p.width > 26).map((p) => (
        <text key={p.key} className="pmb-on" x={tall ? view.w - 34 : p.end.x} y={tall ? p.end.y + 7 : view.h - 26}>{n(p.n)}</text>
      ))}
      {counts.law > 0 && (
        <g className="pmb-seal" transform={`translate(${tall ? middle : at[3]} ${tall ? at[3] : middle})`} {...on("law")}>
          <circle r="17" className="pmb-halo" />
          <circle r="11" fill="#FFD36B" />
          <path d="M-5 0l3.5 3.5L5-4" fill="none" stroke="#3b2a06" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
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
  const chips = [
    { key: "second", n: counts.second, label: "Stopped at second reading" },
    { key: "first", n: counts.first, label: "Only introduced" },
    { key: "gone", n: counts.withdrawn + counts.defeated, label: counts.defeated ? "Withdrawn or voted down" : "Withdrawn" },
    { key: "later", n: counts.later, label: "Stopped later in the first House" },
    { key: "otherHouse", n: counts.otherHouse, label: "Fell in the other House" },
    { key: "law", n: counts.law, label: "Became law" },
  ];
  const lit = over ?? pinned;
  const shown = chips.find((c) => c.key === lit && c.n > 0);
  const light = (key, hover) => (hover ? setOver(key) : setPinned(key));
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
        <div className="pmb-flow" ref={box}>
          {width > 0 && <River key={`${kind}-${width < 640}`} counts={counts} width={width} lit={lit} still={still} onLit={(key) => { setOver(key); }} />}
        </div>
        <ul className="pmb-ends">
          {chips.filter((c) => c.n > 0).map((c) => (
            <li key={c.key}>
              <button type="button" style={{ "--c": BANDS[c.key].colour }} aria-pressed={pinned === c.key} onClick={() => light(pinned === c.key ? null : c.key)} onPointerEnter={(e) => e.pointerType === "mouse" && light(c.key, true)} onPointerLeave={(e) => e.pointerType === "mouse" && light(null, true)}>
                <b>{n(c.n)}</b><span>{c.label}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="pmb-means" aria-live="polite">{shown ? BANDS[shown.key].means : "The thicker the band, the more bills. Press a group to pick it out. Every bill falls if it has not passed when the session ends."}</p>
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
