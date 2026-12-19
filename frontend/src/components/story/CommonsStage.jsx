/** @jsxImportSource react */
import { anchor, CHAIR, placeOf, project, ROWS, scaleAt, scene, SEATS, tellerSpot, TIERS, tierX, tierY, VIEW } from "./commonsScene";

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

function Person({ spot, up, kind, gone, ring, noise, lit, dim, delay = 0 }) {
  const [sx, sy] = project(spot.x, spot.y, spot.z);
  return (
    <g className="wp-p" data-kind={kind} data-up={up ? "1" : undefined} data-gone={gone ? "1" : undefined} data-lit={lit ? "1" : undefined} data-dim={dim ? "1" : undefined}
      style={{ transform: `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px) scale(${scaleAt(spot.z).toFixed(2)})`, transitionDelay: `${delay}ms` }}>
      <g className={noise ? "wp-shout" : undefined} style={noise ? { animationDelay: `${-delay}ms` } : undefined}>
        {ring && <circle className="wp-ring" cx="0" cy={up ? -0.95 : -0.5} r="0.72" />}
        <rect className="wp-legs" x="-0.19" y="-0.47" width="0.38" height="0.47" />
        <g className="wp-top">
          <path className="wp-body" d="M-.29 0V-.36Q-.29-.64 0-.64Q.29-.64.29-.36V0Z" />
          {kind === "speaker" && <path className="wp-collar" d="M-.1-.63 0-.4.1-.63Z" />}
          <circle className="wp-head" cy="-.82" r=".17" />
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

// Percent of the picture, so that words laid over it stay with what they name at any size. `crop` is the left edge and width of the part of the picture shown.
function place([x, y], crop) {
  const left = ((x - crop.x) / crop.w) * 100;
  return { left: `${Math.min(84, Math.max(16, left))}%`, top: `${Math.max(9, (y / VIEW.h) * 100)}%` };
}

export default function CommonsStage({ moment, beat, crop }) {
  const s = scene(moment.key, beat);
  const say = moment.beats[beat]?.say ?? [];
  const mace = project(0, 0.95, 9.2);
  // While an MP has the floor, they are outlined and everyone else is dimmed, so it is plain who is talking.
  const talking = new Set(say.map(([who]) => s.actors[who]).filter(Boolean));
  return (
    <div className="wp-screen" data-moment={moment.key} data-beat={beat} data-off={s.off ? "1" : undefined}>
      <svg viewBox={`${crop.x} 0 ${crop.w} ${VIEW.h}`} role="img" aria-label="A drawing of the House of Commons Chamber from the far end to the Speaker’s chair: green benches facing each other, government MPs on the left, opposition MPs on the right, and the Table between them.">
        <rect className="wp-wall" x="0" y="0" width={VIEW.w} height={VIEW.h} />
        <Quad c="wp-floor" p={[[-6.2, 0, 16.6], [6.2, 0, 16.6], [6.2, 0, 5], [-6.2, 0, 5]]} />
        <g className="wp-walls">
          {[-1, 1].map((n) => (
            <g key={n}>
              <Quad c="wp-side" p={[[6.2 * n, 0, 16.6], [6.2 * n, 6, 16.6], [6.2 * n, 6, 5.4], [6.2 * n, 0, 5.4]]} />
              <Quad c="wp-rail" p={[[6.1 * n, 3.3, 16.6], [6.1 * n, 3.5, 16.6], [6.1 * n, 3.5, 5.4], [6.1 * n, 3.3, 5.4]]} />
            </g>
          ))}
          {[-3.9, -2.3, 2.3, 3.9].map((x) => <Quad key={x} c="wp-window" p={[[x - 0.45, 2.3, 16.6], [x - 0.45, 4.4, 16.6], [x, 4.95, 16.6], [x + 0.45, 4.4, 16.6], [x + 0.45, 2.3, 16.6]]} />)}
        </g>
        {[-1.75, 1.75].map((x) => <Quad key={x} c="wp-line" p={[[x - 0.04, 0, 5.6], [x + 0.04, 0, 5.6], [x + 0.04, 0, 15], [x - 0.04, 0, 15]]} />)}
        <Quad c="wp-chair" p={[[-1, 0, 15.9], [-1, 3, 15.9], [0, 3.7, 15.9], [1, 3, 15.9], [1, 0, 15.9]]} />
        <Quad c="wp-chair-seat" p={[[-0.55, 0, 15.6], [-0.55, 1.9, 15.6], [0.55, 1.9, 15.6], [0.55, 0, 15.6]]} />
        <Quad c="wp-chair-back" p={[[-0.6, 1.9, 15.7], [-0.6, 3.1, 15.7], [0.6, 3.1, 15.7], [0.6, 1.9, 15.7]]} />
        <Person spot={s.speakerAt} up={s.speakerUp || s.speakerAt !== CHAIR} kind="speaker" />
        {s.serjeant && <Person spot={s.serjeant} up kind="clerk" />}
        {[-0.45, 0, 0.45].map((x) => <Person key={x} spot={{ x, y: 0.45, z: 13.9 }} kind="clerk" />)}
        <g>
          <Quad c="wp-table" p={[[-0.78, 0.85, 8.8], [0.78, 0.85, 8.8], [0.78, 0.85, 13.2], [-0.78, 0.85, 13.2]]} />
          <Quad c="wp-table-front" p={[[-0.78, 0, 8.8], [0.78, 0, 8.8], [0.78, 0.85, 8.8], [-0.78, 0.85, 8.8]]} />
          {[-0.5, 0.5].map((x) => <Quad key={x} c="wp-box" p={[[x - 0.2, 0.85, 10.2], [x + 0.2, 0.85, 10.2], [x + 0.2, 1.15, 10.2], [x - 0.2, 1.15, 10.2]]} />)}
          {!s.serjeant && <path className="wp-mace" d={`M${mace[0] - 26} ${mace[1]}h48`} />}
          {!s.serjeant && <circle className="wp-mace-top" cx={mace[0] + 24} cy={mace[1]} r="5.5" />}
          {!s.serjeant && <circle className="wp-mace-top" cx={mace[0] - 26} cy={mace[1]} r="3.5" />}
        </g>
        {TIERS.toReversed().map((k) => ["g", "o"].map((side) => (
          <g key={`${side}${k}`}>
            <Bench side={side} k={k} />
            {SEATS.filter((p) => p.side === side && p.tier === k).toReversed().map((p) => {
              const to = placeOf(p, s);
              return <Person key={p.id} spot={to} kind={side} up={s.up.has(p.id) || s.at.has(p.id) || to.gone} gone={to.gone} ring={s.ring.has(p.id)} noise={s.noise.has(p.id)} lit={talking.has(p.id)} dim={talking.size > 0 && !talking.has(p.id) && !s.ring.has(p.id)} delay={(p.row * 70 + p.tier * 40) % 600} />;
            })}
          </g>
        )))}
        {Array.from({ length: s.tellers }, (_, i) => <Person key={i} spot={tellerSpot(i)} up kind={i >= 2 ? "winner" : "teller"} />)}
      </svg>
      {moment.key === "room" && LABELS.map((l) => <span key={l.text} className="wp-label" style={place(project(...l.at), crop)}>{l.text}</span>)}
      {say.map(([who, words], i) => (
        <span key={`${beat}-${who}`} className="wp-bubble" data-who={who} style={{ ...place(anchor(who, s), crop), "--i": i }}>{words}</span>
      ))}
      {s.off && <div className="wp-offair"><b>Not broadcast</b><span>Prayers are held in private</span></div>}
      {moment.key === "pmqs" && <span className="wp-tag" data-at="tl">Leader of the Opposition: {beat >= 2 ? 2 : 1} of 6</span>}
      {moment.key === "bells" && <><Bell at="tl" /><Bell at="tr" /></>}
      {moment.key === "lobbies" && beat >= 1 && <span className="wp-tag" data-at="tc">Doors lock after about eight to ten minutes</span>}
      {moment.key === "result" && beat >= 1 && <div className="wp-score"><span>Ayes <b>312</b></span><span>Noes <b>240</b></span><small>Made-up numbers</small></div>}
    </div>
  );
}

function Bell({ at }) {
  return (
    <span className="wp-bell" data-at={at} aria-hidden="true">
      <svg viewBox="0 0 32 32" width="34" height="34"><path d="M16 4c-5 0-8 4-8 9v6l-3 4h22l-3-4v-6c0-5-3-9-8-9z" /><circle cx="16" cy="27" r="3" /></svg>
    </span>
  );
}
