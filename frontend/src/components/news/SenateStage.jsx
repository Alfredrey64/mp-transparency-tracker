/** @jsxImportSource react */
import { useEffect, useId, useState } from "react";
import { useReducedMotion } from "motion/react";
import { useSeen } from "../../lib/useSeen";
import Track from "./Track";

// The biggest change on the list, drawn: the House of Lords as it sits now, one dot for about ten members, and the Senate the government proposes. The Senate's size has not
// been set, so it is drawn as an open band and not as a number of seats. Facts from the government's announcement (data/proposals.js) and this site's pages on the Lords.

const CX = 360, CY = 268;
const ROWS = [[122, 15], [150, 18], [178, 22], [206, 25]]; // radius and dots in each row: 80 in all
const SEATS = ROWS.flatMap(([r, n]) => Array.from({ length: n }, (_, i) => {
  const a = Math.PI - (Math.PI * (i + 0.5)) / n;
  return { x: CX + r * Math.cos(a), y: CY - r * Math.sin(a), a };
})).sort((p, q) => q.a - p.a);
const BISHOPS = 3; // 26 of them

const band = (r0, r1) => `M${CX - r1} ${CY}A${r1} ${r1} 0 0 1 ${CX + r1} ${CY}L${CX + r0} ${CY}A${r0} ${r0} 0 0 0 ${CX - r0} ${CY}Z`;

const COMPARE = [
  ["Who sits there", "Appointed members, and 26 Church of England bishops", "Drawn from the votes cast at the next general election"],
  ["How many", "About 800, none elected", "Significantly fewer. No number yet"],
  ["The last word", "The House of Commons", "Still the House of Commons"],
];
const HISTORY = [["1999", "Most hereditary peers lose their seats"], ["April 2026", "The last hereditary peers leave"], ["17 December 2026", "An elected Senate is proposed"], ["Next", "A law is promised in this Parliament"]];

export default function SenateStage({ progress }) {
  const [ref, seen] = useSeen();
  const arc = useId();
  const still = useReducedMotion() || (typeof document !== "undefined" && document.documentElement.hasAttribute("data-calm"));
  const [view, setView] = useState("now");
  const [touched, setTouched] = useState(false);
  // Shows the change once by itself when it comes into view; after that it is the reader's to press.
  useEffect(() => {
    if (!seen || still || touched) return undefined;
    const t = setTimeout(() => setView("then"), 2200);
    return () => clearTimeout(t);
  }, [seen, still, touched]);
  const pick = (v) => { setTouched(true); setView(v); };

  return (
    <section className="nw-senate" aria-labelledby="nw-senate-h" data-view={view}>
      <div className="nw-senate-head">
        <h2 id="nw-senate-h">A Senate in place of the House of Lords</h2>
        <p>The government says it will legislate in this Parliament to replace the Lords with an elected Senate of the Nations and Regions.</p>
        <div className="nw-switch" role="group" aria-label="Show the second chamber">
          <button type="button" aria-pressed={view === "now"} onClick={() => pick("now")}>The Lords today</button>
          <button type="button" aria-pressed={view === "then"} onClick={() => pick("then")}>The Senate proposed</button>
        </div>
      </div>

      <div ref={ref} className="nw-chamber">
        <svg viewBox="130 40 460 280" role="img" aria-label={view === "now" ? "The House of Lords: about 800 members, none elected, 26 of them bishops" : "The proposed Senate: smaller than the Lords, its size not yet set, filled from general election votes"}>
          <path className="nw-floor" d={band(102, 224)} />
          <g className="nw-lords">
            {SEATS.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r="9" data-bishop={i >= SEATS.length - BISHOPS ? "1" : undefined} style={{ "--dx": `${CX - s.x}px`, "--dy": `${CY - 6 - s.y}px`, "--i": i }} />)}
          </g>
          <g className="nw-senate-seats">
            <path className="nw-band" d={band(124, 188)} />
            {/* the words follow the horseshoe, along the middle of the band */}
            <path id={arc} d={`M${CX - 151} ${CY}A151 151 0 0 1 ${CX + 151} ${CY}`} fill="none" />
            <text><textPath href={`#${arc}`} startOffset="50%" textAnchor="middle">Size not yet set</textPath></text>
          </g>
          <g className="nw-ballot">
            {[-92, -46, 46, 92].map((dx, i) => <rect key={dx} className="nw-paper" x={CX - 9} y={CY - 4} width="18" height="13" rx="2" style={{ "--dx": `${dx}px`, "--i": i }} />)}
            <rect x={CX - 40} y={CY + 6} width="80" height="40" rx="6" className="nw-box" /><rect x={CX - 20} y={CY + 3} width="40" height="6" rx="3" className="nw-slot" />
            <path d={`M${CX - 12} ${CY + 24}l8 8 16-15`} className="nw-boxtick" />
          </g>
          <g className="nw-count">
            <text x={CX} y={CY - 26} textAnchor="middle" className="nw-num">{view === "now" ? "About 800" : "Fewer"}</text>
            <text x={CX} y={CY - 6} textAnchor="middle" className="nw-sub">{view === "now" ? "members, none elected" : "from election votes"}</text>
          </g>
        </svg>
        <p className="nw-legend">{(view === "now" ? [["peer", "Appointed, one dot for about ten"], ["bishop", "Bishops"]] : [["band", "The new chamber"], ["paper", "Votes cast at the next general election"]]).map(([k, label]) => <span key={k}><i data-k={k} />{label}</span>)}</p>
      </div>

      <div className="nw-compare">
        <table>
          <thead><tr><td /><th scope="col" data-col="now">Today</th><th scope="col" data-col="then">Proposed</th></tr></thead>
          <tbody>{COMPARE.map(([what, now, then]) => <tr key={what}><th scope="row">{what}</th><td data-col="now">{now}</td><td data-col="then">{then}</td></tr>)}</tbody>
        </table>
      </div>

      <ol className="nw-history" aria-label="How it got here">
        {HISTORY.map(([when, what], i) => <li key={when} data-next={i === HISTORY.length - 1 ? "1" : undefined}><b>{when}</b><span>{what}</span></li>)}
      </ol>

      <div className="nw-senate-foot">
        <Track progress={progress} />
        {progress.link && <p className="nw-seen"><a href={progress.link} target="_blank" rel="noopener noreferrer">{progress.note}</a></p>}
        <p className="nw-still">Still to be decided: how many senators, how they are chosen from those votes, which nations and regions get how many, and what the Senate can do.</p>
      </div>
    </section>
  );
}
