/** @jsxImportSource react */
import { useEffect, useState } from "react";
import { VIEW } from "./commonsScene";
import { counted, LOCKED_AT, PLAN, stepAt, STAGES, TOTAL_STEPS, where } from "./voteWalk";

// The bells and the walk through the lobbies, drawn as a plan seen from above so that leaving the room can be watched. See voteWalk.js for who walks where.

// Seconds since the stage began: it runs once, only while the picture is on screen, and is already over for anyone who has asked for calmer motion.
function useSeconds(end, active, calm) {
  const [t, setT] = useState(0);
  useEffect(() => {
    if (calm || !active || typeof requestAnimationFrame !== "function") return undefined;
    let frame, last = null, seen = 0;
    const tick = (now) => {
      seen = Math.min(end, seen + (last === null ? 0 : Math.min(0.1, (now - last) / 1000)));
      last = now;
      setT(seen);
      if (seen < end) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [end, active, calm]);
  return calm ? end : t;
}

// The plan's own window onto the drawing, the same shape as the board it fills (watching.css). A phone's is squarer, so that the rooms are whole with the step above them.
const PHONE = { x: 50, y: -44, w: 700, h: 435.8 }, FULL = { x: 0, y: 8, w: 800, h: 396 };
const TOP = 74; // the top of the Chamber and the rooms, which the camera holds still
const STILL = { zoom: 1, x: 0, y: 0 };
const closer = (cam) => (cam ? { zoom: cam.zoom, x: cam.x * (1 - cam.zoom), y: TOP * (1 - cam.zoom) } : STILL);

const LABELS = [
  { text: "Government", x: 334, y: 120, bench: true }, { text: "Opposition", x: 466, y: 120, bench: true },
  { text: "Aye lobby", x: 250, y: 68, strong: true }, { text: "No lobby", x: 550, y: 68, strong: true },
];

function Figure({ p, t }) {
  const at = where(p.frames, t);
  if (at.y >= 418 || t < (p.from ?? 0)) return null; // or not yet named // out of the picture, gone about their day
  const turn = at.moving ? Math.sin(t * 16 + p.frames[0].t * 9) * 16 : 0;
  return (
    <g className="wp-dot" data-side={p.side} data-late={p.late ? "1" : undefined} transform={`translate(${at.x.toFixed(1)} ${at.y.toFixed(1)})`} opacity={at.y > 394 ? Math.max(0, 1 - (at.y - 394) / 24) : 1}>
      <ellipse rx="8" ry="5.4" transform={`rotate(${turn.toFixed(1)})`} />
      <circle r="4" />
    </g>
  );
}

export default function VotePlan({ stage, crop, active, calm, record }) {
  const { steps, people, end, first, clock } = STAGES[stage];
  const t = useSeconds(end, active, calm);
  const i = stepAt(stage, t);
  const step = steps[i];
  const phone = crop.w < VIEW.w;
  const view = phone ? PHONE : FULL;
  const cam = closer(calm || phone ? null : step.cam);
  const place = (x, y) => ({ left: `${(((x * cam.zoom + cam.x - view.x) / view.w) * 100).toFixed(2)}%`, top: `${(((y * cam.zoom + cam.y - view.y) / view.h) * 100).toFixed(2)}%` });
  const locked = stage === "lobbies" && t >= LOCKED_AT;
  const ringing = stage === "bells" && i >= 1 && i < 3;
  const count = stage === "lobbies" ? counted(t, record ?? undefined) : null;
  // the bar fills towards the final total, with a mark half way: whoever reaches past it has won
  const final = stage === "lobbies" ? counted(end, record ?? undefined) : null;
  const total = final ? final.aye + final.no : 0;
  const late = stage === "lobbies" ? where(people[people.length - 1].frames, t) : null;
  const c = PLAN.chamber;
  return (
    <>
      <div className="wp-board">
      <svg className="wp-plan" viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`} role="img" aria-label="A plan of the Commons seen from above: the Chamber in the middle with the Speaker at the top, the Aye lobby on the left, the No lobby on the right, and rooms elsewhere in Parliament around them.">
        <rect className="wp-ground" x={view.x} y={view.y} width={view.w} height={view.h} />
        <g className="wp-cam" style={{ transform: `translate(${cam.x.toFixed(1)}px, ${cam.y.toFixed(1)}px) scale(${cam.zoom})` }}>
          {PLAN.rooms.map((r) => <rect key={r.key} className="wp-room-plan" x={r.x} y={r.y} width={r.w} height={r.h} rx="8" />)}
          {PLAN.lobbies.map((l) => <rect key={l.key} className="wp-lobby" data-lit={stage === "lobbies" || undefined} x={l.x} y={l.y} width={l.w} height={l.h} rx="8" />)}
          <rect className="wp-hall" x={c.x} y={c.y} width={c.w} height={c.h} rx="6" />
          <rect className="wp-passage" x="286" y={PLAN.door - 13} width="16" height="26" /><rect className="wp-passage" x="498" y={PLAN.door - 13} width="16" height="26" />
          <rect className="wp-passage" x="381" y={c.y + c.h - 2} width="38" height="4" />
          {["g", "o"].map((side) => PLAN.benches[side].map((x) => <rect key={x} className="wp-bench-plan" data-side={side} x={x} y={PLAN.benches.y} width={PLAN.benches.w} height={PLAN.benches.h} rx="4" />))}
          <rect className="wp-table-plan" x={PLAN.table.x} y={PLAN.table.y} width={PLAN.table.w} height={PLAN.table.h} rx="4" />
          <rect className="wp-chair-plan" x="386" y="80" width="28" height="12" rx="3" />
          <g className="wp-dot" data-side="s" transform={`translate(${PLAN.chair.x} ${PLAN.chair.y})`}><ellipse rx="10" ry="6.6" /><circle r="4.8" /></g>
          {stage === "lobbies" && [[250, "aye"], [550, "no"]].map(([x, key]) => <rect key={key} className="wp-reader" x={x - 34} y="201" width="6" height="14" rx="2" data-on={t > 2.4 && t < 10.6 && Math.sin(t * 14) > 0 ? "1" : undefined} />)}
          {/* the way out: along from each door and down its lobby, drawn as a moving dotted line */}
          {stage === "lobbies" && !locked && <path className="wp-route" d={`M372 ${PLAN.door}H250V410 M428 ${PLAN.door}H550V410`} />}
          {stage === "lobbies" && <path className="wp-countline" d={`M214 ${PLAN.tellersAt}h72M514 ${PLAN.tellersAt}h72`} />}
          {[293, 507].map((x) => <rect key={x} className="wp-gate" data-shut={locked ? "1" : undefined} x={x - 4} y={PLAN.door - 14} width="8" height="28" rx="3" />)}
          {ringing && PLAN.rooms.map((r, n) => (
            <g key={r.key} className="wp-ringing" transform={`translate(${r.x + r.w / 2} ${r.y + r.h - 20})`}>
              <circle r="14" style={{ "--i": n % 2 }} />
              <path d="M0-9c-4 0-6 3-6 7v4l-3 4h18l-3-4v-4c0-4-2-7-6-7z M-2 8a2 2 0 0 0 4 0z" />
            </g>
          ))}
          {people.map((p) => <Figure key={p.id} p={p} t={t} />)}
        </g>
      </svg>
      <p className="wp-step" key={step.say}><b aria-hidden="true">{first + i}</b><span><small>Step {first + i} of {TOTAL_STEPS}, minute {clock(t)} of about 8</small>{step.say}</span></p>
      {PLAN.rooms.map((r) => <span key={r.key} className="wp-mark" style={place(r.x + r.w / 2, r.y + 14)}>{r.name}</span>)}
      {LABELS.filter((l) => !(l.bench && locked)).map((l) => <span key={l.text} className="wp-mark" data-strong={l.strong ? "1" : undefined} style={place(l.x, l.y)}>{l.text}</span>)}
      {stage === "bells" && i === 0 && <span className="wp-mark" data-say="1" style={place(400, 150)}>Clear the lobby!</span>}
      {stage === "bells" && i === 3 && t > 11 && <span className="wp-mark" data-strong="1" style={place(400, 316)}>Tellers: they will count</span>}
      {count && t > 3 && t < LOCKED_AT && <span className="wp-mark" data-wide="1" style={place(176, 208)}>Pass reader</span>}
      {count && t > 4 && !locked && <span className="wp-mark" style={place(628, PLAN.tellersAt)}>Tellers</span>}
      {locked && !late.moving && <span className="wp-mark" data-say="1" style={place(340, 126)}>Too late!</span>}
      </div>
      {/* Under the plan, never over it: the running count during the vote, and before that a key to who is who. */}
      {count ? (
        <div className="wp-strip" data-count="1">
          <span data-vote="aye"><b>{count.aye}</b>Ayes</span>
          <span className="wp-tally">
            <span className="wp-tallybar" aria-hidden="true"><i style={{ width: `${(count.aye / total) * 100}%` }} /><i style={{ width: `${(count.no / total) * 100}%` }} /></span>
            <small>{record ? <>{record.short}<span data-wide="1">: the real count</span></> : "Numbers made up"}</small>
          </span>
          <span data-vote="no">Noes<b>{count.no}</b></span>
        </div>
      ) : (
        <div className="wp-strip">
          <span><i data-side="g" />Government</span>
          <span><i data-side="o" />Opposition</span>
          <span><i data-side="t" />Tellers</span>
          {record && <small data-wide="1">{record.short}</small>}
        </div>
      )}
    </>
  );
}
