/** @jsxImportSource react */
import { anchor, camera, CHAIR, DOOR_Z, placeOf, project, ROWS, scaleAt, scene, SEATS, STAIR, STAIRS, tellerSpot, TIERS, tierX, tierY, VIEW } from "./commonsScene";
import VotePlan from "./VotePlan";
import { STAGES } from "./voteWalk";
import { longDate, realSay } from "./realWords";

// The picture of the Commons Chamber, seen from the camera end: not to scale and not a count of seats. Everyone in it is placed by commonsScene; this only draws them.

const pts = (list) => list.map(([x, y, z]) => project(x, y, z).join(",")).join(" ");
const Quad = ({ c, p }) => <polygon className={c} points={pts(p)} />;

// The furniture never moves, so it is worked out once.
const BENCH_Z = [[ROWS[0] - 0.45, ROWS[4] + 0.45], [ROWS[5] - 0.45, ROWS[9] + 0.45]];
function Bench({ side, k }) {
  const sign = side === "g" ? -1 : 1;
  const inner = sign * (tierX(k) - 0.4), outer = sign * (tierX(k) + 0.3), y = tierY(k);
  return BENCH_Z.map(([near, far]) => (
    <g key={near} className="wp-bench">
      <Quad c="wp-back" p={[[outer, y, near], [outer, y + 0.62, near], [outer, y + 0.62, far], [outer, y, far]]} />
      <Quad c="wp-seat" p={[[inner, y, near], [outer, y, near], [outer, y, far], [inner, y, far]]} />
      <Quad c="wp-riser" p={[[inner, y - 0.45, near], [inner, y, near], [inner, y, far], [inner, y - 0.45, far]]} />
      <Quad c="wp-end" p={[[inner, y - 0.45, near], [outer, y - 0.45, near], [outer, y, near], [inner, y, near]]} />
    </g>
  ));
}

// One person, drawn at the origin in metres and then placed. Seated and standing are two outlines of their own, so the white edge round whoever is talking runs unbroken from head
// to foot. The delay (--d) staggers a crowd, so they do not all move on the same beat.
const SITTING = "M-.29 0V-.36Q-.29-.64 0-.64Q.29-.64.29-.36V0Z";
const STANDING = "M-.29 0V-.36Q-.29-.64 0-.64Q.29-.64.29-.36V0H.22V.45H.04V.09H-.04V.45H-.22V0Z";
function Person({ spot, up, kind, gone, ring, noise, marks, lit, dim, walk, arm, carry, delay = 0 }) {
  const [sx, sy] = project(spot.x, spot.y, spot.z);
  return (
    <g className="wp-p" data-kind={kind} data-up={up ? "1" : undefined} data-gone={gone ? "1" : undefined} data-lit={lit ? "1" : undefined} data-dim={dim ? "1" : undefined} data-walk={walk || gone ? "1" : undefined}
      style={{ transform: `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px) scale(${scaleAt(spot.z).toFixed(2)})`, "--d": `${delay}ms` }}>
      <ellipse className="wp-shade" cx="0" cy="0" rx=".36" ry=".09" />
      <g className="wp-stride">
        <g className={noise ? "wp-shout" : undefined}>
          {ring && <circle className="wp-ring" cx="0" cy={up ? -0.95 : -0.5} r="0.8" />}
          <g className="wp-top">
            <path className="wp-body wp-sit" d={SITTING} />
            <path className="wp-body wp-stand" d={STANDING} />
            {kind === "speaker" && <path className="wp-collar" d="M-.1-.63 0-.4.1-.63Z" />}
            {arm && <path className="wp-arm" d="M.22-.46 .52-.92" />}
            <circle className="wp-head" cy="-.82" r=".17" />
            {carry && <g className="wp-carried"><path d="M-.2-.3 .42-1.2" /><circle cx=".44" cy="-1.23" r=".1" /></g>}
            {marks && <path className="wp-noise" d="M-.27-1.05-.42-1.2M0-1.1V-1.32M.27-1.05.42-1.2" />}
          </g>
        </g>
      </g>
    </g>
  );
}

const LABELS = [
  { text: "The Speaker", at: [0, 4.3, 15.6] },
  { text: "Government", at: [-4.1, 3.2, 9] },
  { text: "Opposition", at: [4.1, 3.2, 9] },
  { text: "Clerks", at: [-1.7, 1.1, 13.8] },
  { text: "Despatch boxes", at: [0, 0.3, 10.4] },
  { text: "Red line", at: [-1.7, 0, 6.9] },
];

// Percent of the picture, so that words laid over it stay with what they name at any size and wherever the camera is. `crop` is the left edge and width of the part shown.
function spotOn([x, y], crop, cam) {
  return [((x * cam.zoom + cam.x - crop.x) / crop.w) * 100, ((y * cam.zoom + cam.y) / VIEW.h) * 100];
}
function place(point, crop, cam) {
  const [left, top] = spotOn(point, crop, cam);
  return { left: `${Math.min(84, Math.max(16, left))}%`, top: `${Math.max(9, top)}%` };
}
// A bubble sits the same share of the way along itself as it is along the picture (--p), so it can never run off either side and its tail still points at the speaker.
// It is also kept far enough down to fit: further for words long enough to take two lines on a narrow screen.
function bubbleAt(point, words, crop, cam) {
  const [left, top] = spotOn(point, crop, cam);
  const room = crop.w < VIEW.w && words.length > 24 ? "4.8em" : "3.4em";
  return { "--p": `${Math.min(94, Math.max(6, left)).toFixed(1)}%`, top: `max(${top.toFixed(1)}%, ${room})` };
}

// `record` is undefined for the usual words; in real examples it is this moment's entry from the record, or null if there is none.
export default function CommonsStage({ moment, beat, run, crop, active, calm, record }) {
  // The vote is drawn from above instead: see VotePlan.
  if (moment.key in STAGES) {
    return (
      <div className="wp-screen" data-moment={moment.key} data-beat={beat} data-plan="1">
        <VotePlan key={`${moment.key}:${run}`} stage={moment.key} crop={crop} active={active} calm={calm} record={record} />
      </div>
    );
  }
  const s = scene(moment.key, beat);
  const cam = camera(s.cam, crop);
  const usual = moment.beats[beat]?.say ?? [];
  const say = record ? realSay(moment, beat, record) : usual;
  const mace = project(0, 0.95, 9.2);
  // While an MP has the floor, they are outlined and everyone else is dimmed, so it is plain who is talking.
  const talking = new Set(say.map(([who]) => s.actors[who]).filter(Boolean));
  const bright = talking.size > 0 ? talking : s.focus;
  return (
    <div className="wp-screen" data-moment={moment.key} data-beat={beat} data-off={s.off ? "1" : undefined}>
      <svg viewBox={`${crop.x} 0 ${crop.w} ${VIEW.h}`} role="img" aria-label="A drawing of the House of Commons Chamber from the far end to the Speaker’s chair: green benches facing each other, government MPs on the left, opposition MPs on the right, and the Table between them.">
        <defs>
          <radialGradient id="wp-vignette" cx="50%" cy="42%" r="70%">
            <stop offset="55%" stopColor="#000" stopOpacity="0" />
            <stop offset="100%" stopColor="#000" stopOpacity="0.45" />
          </radialGradient>
        </defs>
        <g className="wp-cam" style={{ transform: `translate(${cam.x.toFixed(1)}px, ${cam.y.toFixed(1)}px) scale(${cam.zoom})` }}>
          <rect className="wp-wall" x="0" y="0" width={VIEW.w} height={VIEW.h} />
          <Quad c="wp-floor" p={[[-6.2, 0, 16.6], [6.2, 0, 16.6], [6.2, 0, 5], [-6.2, 0, 5]]} />
          <g>
            {[-1, 1].map((n) => (
              <g key={n}>
                <Quad c="wp-side" p={[[6.2 * n, 0, 16.6], [6.2 * n, 6, 16.6], [6.2 * n, 6, 5.4], [6.2 * n, 0, 5.4]]} />
                <Quad c="wp-door" p={[[6.18 * n, 0, DOOR_Z[0]], [6.18 * n, 2.7, DOOR_Z[0]], [6.18 * n, 2.7, DOOR_Z[1]], [6.18 * n, 0, DOOR_Z[1]]]} />
                <Quad c="wp-rail" p={[[6.1 * n, 3.3, 16.6], [6.1 * n, 3.5, 16.6], [6.1 * n, 3.5, 5.4], [6.1 * n, 3.3, 5.4]]} />
                {[7, 8.6, 10.2, 11.8, 13.4, 15].map((z) => <Quad key={z} c="wp-post" p={[[6.1 * n, 3.5, z], [6.1 * n, 4.1, z], [6.1 * n, 4.1, z + 0.12], [6.1 * n, 3.5, z + 0.12]]} />)}
              </g>
            ))}
            {[-3.9, -2.3, 2.3, 3.9].map((x) => <Quad key={x} c="wp-window" p={[[x - 0.45, 2.3, 16.6], [x - 0.45, 4.4, 16.6], [x, 4.95, 16.6], [x + 0.45, 4.4, 16.6], [x + 0.45, 2.3, 16.6]]} />)}
          </g>
          {[-1.75, 1.75].map((x) => <Quad key={x} c="wp-line" p={[[x - 0.04, 0, 5.6], [x + 0.04, 0, 5.6], [x + 0.04, 0, 15], [x - 0.04, 0, 15]]} />)}
          <Quad c="wp-chair" p={[[-1, 0, 15.9], [-1, 3, 15.9], [0, 3.7, 15.9], [1, 3, 15.9], [1, 0, 15.9]]} />
          <Quad c="wp-chair-seat" p={[[-0.55, 0, 15.6], [-0.55, 1.9, 15.6], [0.55, 1.9, 15.6], [0.55, 0, 15.6]]} />
          {STAIRS.map(({ x, top }) => (
            <g key={x} className="wp-stair">
              <Quad c="wp-riser-stair" p={[[x, 0, 15.45], [x, top, 15.45], [x + STAIR, top, 15.45], [x + STAIR, 0, 15.45]]} />
              <Quad c="wp-tread" p={[[x, top, 15.45], [x, top, 15.85], [x + STAIR, top, 15.85], [x + STAIR, top, 15.45]]} />
            </g>
          ))}
          <Quad c="wp-chair-back" p={[[-0.6, 1.9, 15.7], [-0.6, 3.1, 15.7], [0.6, 3.1, 15.7], [0.6, 1.9, 15.7]]} />
          {moment.key === "order" && beat >= 1 && [0, 1, 2].map((i) => { const [cx, cy] = project(0, 2.5, 15.6); return <circle key={i} className="wp-wave" cx={cx} cy={cy} r="26" style={{ "--i": i }} />; })}
          {!s.walkers && <Person key="speaker" spot={CHAIR} up={s.speakerUp} arm={s.speakerArm} kind="speaker" />}
          {[-0.45, 0, 0.45].map((x) => <Person key={x} spot={{ x, y: 0.45, z: 13.9 }} kind="clerk" />)}
          <g>
            <Quad c="wp-table" p={[[-0.78, 0.85, 8.8], [0.78, 0.85, 8.8], [0.78, 0.85, 13.2], [-0.78, 0.85, 13.2]]} />
            <Quad c="wp-table-front" p={[[-0.78, 0, 8.8], [0.78, 0, 8.8], [0.78, 0.85, 8.8], [-0.78, 0.85, 8.8]]} />
            {[-0.5, 0.5].map((x) => <Quad key={x} c="wp-box" p={[[x - 0.2, 0.85, 10.2], [x + 0.2, 0.85, 10.2], [x + 0.2, 1.15, 10.2], [x - 0.2, 1.15, 10.2]]} />)}
            {s.mace && <g className="wp-laid"><path className="wp-mace" d={`M${mace[0] - 26} ${mace[1]}h48`} /><circle className="wp-mace-top" cx={mace[0] + 24} cy={mace[1]} r="5.5" /><circle className="wp-mace-top" cx={mace[0] - 26} cy={mace[1]} r="3.5" /></g>}
          </g>
          {TIERS.toReversed().map((k) => ["g", "o"].map((side) => (
            <g key={`${side}${k}`}>
              <Bench side={side} k={k} />
              {SEATS.filter((p) => p.side === side && p.tier === k).toReversed().map((p) => {
                const to = placeOf(p, s);
                const scatter = ((p.row * 37 + p.tier * 61 + (side === "g" ? 0 : 17)) % 100) / 100;
                return <Person key={p.id} spot={to} kind={side} up={s.up.has(p.id) || s.at.has(p.id) || to.gone} gone={to.gone} walk={s.at.has(p.id)} ring={s.ring.has(p.id)} noise={s.noise.has(p.id)} marks={s.noise.has(p.id) && scatter < 0.3} lit={talking.has(p.id)} dim={Boolean(bright?.size) && !bright.has(p.id) && !s.ring.has(p.id)} delay={Math.round(scatter * (to.gone ? 1600 : 420))} />;
              })}
            </g>
          )))}
          {Array.from({ length: s.tellers }, (_, i) => <Person key={i} spot={tellerSpot(i)} up kind={i >= 2 ? "winner" : "teller"} delay={i * 120} />)}
          {s.walkers && (
            // Drawn last, in front of the Table, and afresh each time the moment is played, so they always come in from the near end.
            <g key={run} className="wp-procession" style={{ "--leg": `${s.walkers.leg}s` }} data-climb={s.walkers.climbing ? "1" : undefined}>
              <Person spot={s.walkers.serjeant} up walk={!s.walkers.arrived} gone={false} carry={!s.walkers.arrived} dim={false} kind="clerk" />
              <Person spot={s.walkers.speaker} up walk={!s.walkers.arrived} kind="speaker" />
            </g>
          )}
        </g>
        <rect className="wp-vignette" x={crop.x} y="0" width={crop.w} height={VIEW.h} fill="url(#wp-vignette)" />
      </svg>
      {moment.key === "room" && LABELS.map((l) => <span key={l.text} className="wp-label" style={place(project(...l.at), crop, cam)}>{l.text}</span>)}
      {s.note && <span className="wp-label" data-note="1" style={place(anchor(s.note.id, s), crop, cam)}>{s.note.text}</span>}
      {say.map(([who, words], i) => (
        <span key={`${beat}-${who}`} className="wp-bubble" data-who={who} style={{ ...bubbleAt(anchor(who, s), words, crop, cam), "--i": i }}>{words}</span>
      ))}
      {s.off && <div className="wp-offair"><b>Not broadcast</b><span>Prayers are held in private</span></div>}
      {moment.key === "bobbing" && (beat === 1 || beat === 3) && <span className="wp-tag" data-at="tc">Only MPs who want to speak stand up</span>}
      {moment.key === "pmqs" && <span className="wp-tag" data-at="bl">Leader of the Opposition: {beat >= 2 ? 2 : 1} of 6</span>}
      {moment.key === "result" && beat >= 1 && <div className="wp-score"><span>Ayes <b>{record?.ayes ?? 312}</b></span><span>Noes <b>{record?.noes ?? 240}</b></span><small>{record ? `Real vote, ${longDate(record.date)}` : "Made-up numbers"}</small></div>}
    </div>
  );
}
