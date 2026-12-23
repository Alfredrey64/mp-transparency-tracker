/** @jsxImportSource react */
// The picture at the top of Backbench bills and motions: every private member's bill of the last session as one dot, resting where it got to, for all of them or one kind at a
// time; then the ballot and the early day motion drawn beside it. Every count is passed in from data/backbench.json by the page.
import { useState } from "react";
import { useGo } from "./useGo";
import "../../billcourse.css";

const STATIONS = [
  { key: "first", title: "Only introduced", note: "Presented, then went no further", colour: "#8C9AB8" },
  { key: "second", title: "Stopped at second reading", note: "Listed for the main debate and got no further", colour: "#6F9BE8" },
  { key: "later", title: "Got past second reading", note: "But not through its first House", colour: "#B08BE0" },
  { key: "otherHouse", title: "Reached the other House", note: "Passed one, fell before both agreed", colour: "#E2A93B" },
  { key: "law", title: "Became law", note: "Through both Houses", colour: "#4FD19A" },
];
const KINDS = [["all", "All bills"], ["ballot", "Ballot"], ["tenMinute", "Ten Minute Rule"], ["presentation", "Presentation"], ["lords", "From the Lords"]];
const n = (x) => Number(x).toLocaleString("en-GB");

export function BillCourse({ why, byKind, total, lastEnded, ballotNow, motions }) {
  const [ref, go] = useGo(0.15);
  const [kind, setKind] = useState("all");
  const counts = kind === "all" ? total : byKind[kind];
  const gone = [counts.withdrawn > 0 && `${n(counts.withdrawn)} withdrawn by their sponsor`, counts.defeated > 0 && `${n(counts.defeated)} voted down`].filter(Boolean);
  return (
    <section ref={ref} className="pmb" data-go={go} aria-labelledby="h-pmb">
      <h2 id="h-pmb">How far does a backbencher’s bill get?</h2>
      <p className="pmb-why">{why}</p>
      <div className="pmb-pick" role="group" aria-label="Kind of bill">
        {KINDS.map(([key, label]) => (
          <button key={key} type="button" aria-pressed={kind === key} onClick={() => setKind(key)}>{label} <b>{n(key === "all" ? total.total : byKind[key].total)}</b></button>
        ))}
      </div>
      <div className="pmb-course">
        <p className="pmb-sum" aria-live="polite">
          <b>{n(counts.law)}</b> of <b>{n(counts.total)}</b> became law in the last session{lastEnded ? `, which ended on ${lastEnded}` : ""}.
        </p>
        <ol key={kind}>
          {STATIONS.map((s, i) => (
            <li key={s.key} data-station={s.key} data-none={counts[s.key] ? undefined : "1"} style={{ "--c": s.colour, "--i": i }}>
              <b className="pmb-count">{n(counts[s.key])}</b>
              <span className="pmb-title">{s.title}</span>
              <span className="pmb-dots" aria-hidden="true">
                {Array.from({ length: counts[s.key] }, (_, d) => <i key={d} style={{ "--d": d }} />)}
              </span>
              <small>{s.note}</small>
            </li>
          ))}
        </ol>
        {gone.length > 0 && <p className="pmb-gone">Also: {gone.join(" and ")}.</p>}
        <p className="pmb-key">One dot is one bill. Every bill falls if it has not passed when the session ends.</p>
      </div>

      <div className="pmb-pair">
        <div className="pmb-card">
          <svg viewBox="0 0 220 130" aria-hidden="true">
            <rect x="52" y="14" width="88" height="80" rx="40" className="pmb-drum" />
            <g className="pmb-balls">{[["#E5707A", 76, 70], ["#6F9BE8", 100, 76], ["#E2A93B", 120, 66], ["#4FD19A", 90, 50], ["#B08BE0", 112, 44]].map(([c, x, y]) => <circle key={c} cx={x} cy={y} r="10" fill={c} />)}</g>
            <path d="M96 94v12l-14 18h62" className="pmb-chute" />
            <circle className="pmb-drawn" cx="140" cy="118" r="10" fill="#4FD19A" />
            <text x="176" y="62" className="pmb-big">{n(ballotNow)}</text>
            <text x="176" y="80" className="pmb-cap">drawn</text>
          </svg>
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
