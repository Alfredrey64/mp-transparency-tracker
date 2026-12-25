/** @jsxImportSource react */
// The picture at the top of Backbench bills and motions: every private member's bill of the last session as a leaf on a tree, on the bough for the hurdle it stopped
// at, so the higher the leaf the further the bill got, for all of them or one kind at a time; then the ballot and the early day motion drawn beside it. Every count is passed in from data/backbench.json by the page.
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { useGo } from "./useGo";
import { billStages, billTree, billsIn, BOUGHS } from "../../lib/billTree";
import { BallotDrum } from "./BallotDrum";
import { BillTree } from "./BillTree";
import { BillList } from "./BillList";
import Unfold from "../Unfold";
import "../../billcourse.css";

// Each bough has a light colour of its own, which its leaves and its tip take.
const BANDS = {
  gone: { colour: "#D5DAE6", means: "Taken back by the MP or peer who brought it in, or voted down. The list does not say at which stage." },
  first: { colour: "#FFB7CB", means: "Given a title and printed at first reading, and then went no further." },
  second: { colour: "#96E6C8", means: "Listed for its main debate, second reading, and never got past it." },
  later: { colour: "#CDB9FA", means: "Got past second reading but did not finish in the House where it started." },
  otherHouse: { colour: "#FFBE98", means: "Passed one House, then ran out of time before both had agreed it." },
  law: { colour: "#FFD36B", means: "Passed both the Commons and the Lords and received Royal Assent." },
};
const COLOURS = Object.fromEntries(Object.entries(BANDS).map(([key, b]) => [key, b.colour]));
// the box each count at the top opens (lib/backbenchList.js)
const STAGE_GROUPS = { start: "start", second: "past2", other: "reached", law: "law" };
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

function Loss({ from, to }) {
  const lost = from - to;
  return (
    <em data-none={lost > 0 ? undefined : "1"}>
      {from > 0 && <strong>{lost > 0 ? `−${n(lost)}` : "All"}</strong>}
      <i aria-hidden="true" />
      {from > 0 && <small>{lost > 0 ? "stopped" : "went on"}<span className="pmb-sr">{lost > 0 ? " before the next stage" : " to the next stage"}</span></small>}
    </em>
  );
}

export function BillCourse({ why, byKind, total, lastEnded, ballotNow, motions }) {
  const [ref, go] = useGo(0.15);
  const [kind, setKind] = useState("all");
  // the box whose bills are listed under the tree
  const [open, setOpen] = useState(null);
  const pinned = BOUGHS.includes(open) ? open : null;
  const press = (group) => setOpen((was) => (was === group ? null : group));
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
  const share = (x) => { const pc = Math.round((x / Math.max(1, counts.total)) * 100); return x > 0 && pc === 0 ? "under 1%" : `${pc}%`; };
  const tree = useMemo(() => (width > 0 ? billTree(counts, width) : null), [counts, width]);
  const stages = billStages(counts);
  const hover = (e, key) => e.pointerType === "mouse" && setOver(key);
  return (
    <section ref={ref} className="pmb" data-go={go} aria-labelledby="h-pmb">
      <h2 id="h-pmb">How far does a backbencher’s bill get?</h2>
      <p className="pmb-why">{why}</p>
      <div className="pmb-pick" role="group" aria-label="Kind of bill">
        {KINDS.map(([key, label]) => (
          <button key={key} type="button" aria-pressed={kind === key} onClick={() => { setKind(key); setOver(null); }}>{label} <b>{n(key === "all" ? total.total : byKind[key].total)}</b></button>
        ))}
      </div>
      <div className="pmb-course">
        <p className="pmb-sum" aria-live="polite">
          <b>{n(counts.law)}</b> of <b>{n(counts.total)}</b> became law in the last session{lastEnded ? `, which ended on ${lastEnded}` : ""}.
        </p>
        <ol className="pmb-strip">
          {stages.map((st, i) => (
            <li key={st.key} data-law={st.key === "law" ? "1" : undefined}>
              <button type="button" aria-expanded={open === STAGE_GROUPS[st.key]} aria-controls={open === STAGE_GROUPS[st.key] ? "pmb-list" : undefined} disabled={!st.n} onClick={() => press(STAGE_GROUPS[st.key])}>
                <b>{n(st.n)}</b><span>{st.title}</span>
              </button>
              {/* between this gate and the next: how many went no further */}
              {i < stages.length - 1 && <Loss from={st.n} to={stages[i + 1].n} />}
            </li>
          ))}
        </ol>
        <div className="pmb-flow" data-tall={tree?.narrow ? "1" : undefined} ref={box}>
          {tree && (
            <BillTree
              tree={tree} colours={COLOURS} lit={shown} still={still} go={go}
              label={`A tree with a leaf for each bill, higher the further it got. ${BOUGHS.map((key) => `${boxes[key].label}: ${n(billsIn(counts, key))}`).join(". ")}.`}
              onHover={setOver} onPick={press}
            />
          )}
          <ul className="pmb-ends">
            {BOUGHS.map((key, i) => {
              const b = boxes[key];
              const at = tree && !tree.narrow ? tree.boughs.find((x) => x.key === key)?.label : null;
              return (
                <li key={key} data-empty={b.n ? undefined : "1"} style={{ "--c": BANDS[key].colour, "--i": i, "--part": b.n / Math.max(1, counts.total), ...(at ? { left: at.x, top: at.y } : null) }}>
                  <button type="button" disabled={!b.n} aria-pressed={pinned === key} aria-controls={pinned === key ? "pmb-list" : undefined} onClick={() => press(key)} onPointerEnter={(e) => hover(e, key)} onPointerLeave={(e) => hover(e, null)}>
                    <b>{n(b.n)}</b><span>{b.label}</span><i>{share(b.n)}</i>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
        <p className="pmb-means" aria-live="polite" style={shown ? { "--c": BANDS[shown].colour } : undefined} data-on={shown ? "1" : undefined}>{shown ? BANDS[shown].means : "Each leaf is one bill, and the higher it grows the further it got. The lights climbing the trunk turn off where bills like them stopped. Press a box or a number to see the bills in it."}</p>
        <Unfold open={Boolean(open)} settle>
          {open && <BillList group={open} kind={kind} means={BANDS[open]?.means} colours={COLOURS} onClose={() => setOpen(null)} />}
        </Unfold>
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
