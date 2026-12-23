/** @jsxImportSource react */
// One vote drawn as the chamber: two sets of red benches facing each other and a dot for every peer who voted, with a line on each side at the number needed to win.
// Pointing at or tapping a dot says who it is. Picking a party in the key leaves only its dots lit.
import { useMemo, useState } from "react";
import { useGo } from "./story/useGo";
import { useDataFile } from "../lib/useDataFile";
import { lordsPeerVotes } from "../lib/dataFiles";
import { sidesOf } from "../lib/lordsVotesView";
import { seatNames } from "../lib/voteSeats";
import { usePhone } from "../lib/usePhone";
import Portrait from "./Portrait";

// The drawing's width, how many seats deep each column is, and the room on one side. A phone gets a narrower, deeper chamber so that each dot stays big enough to see.
const WIDE = { width: 1000, rows: 10, room: 450, aisle: 38 };
const NARROW = { width: 600, rows: 18, room: 250, aisle: 34 };

// The seats of one side, filled column by column outwards from the middle of the chamber, a party at a time.
function benches(parties, dir, step, { width, rows, aisle }) {
  const out = [];
  let n = 0;
  for (const p of parties) {
    for (let k = 0; k < p.n; k += 1, n += 1) {
      const col = Math.floor(n / rows);
      out.push({ x: width / 2 + dir * (aisle + col * step + step / 2), y: (n % rows) * step + step / 2, fill: p.colour, party: p.party, col, row: n % rows, side: dir < 0 ? "For" : "Against" });
    }
  }
  return out;
}

export default function VoteChamber({ d, colours, only, peers }) {
  const [ref, go] = useGo(0.2);
  const size = usePhone() ? NARROW : WIDE;
  const { width, rows, room, aisle } = size;
  const [yes, no] = sidesOf(d, colours);
  const columns = Math.max(1, Math.ceil(Math.max(d.content, d.notContent) / rows));
  const step = Math.min(19, room / columns);
  const height = rows * 19;
  const top = (height - rows * step) / 2;
  const seats = [...benches(yes, -1, step, size), ...benches(no, 1, step, size)];
  const { data: record } = useDataFile(lordsPeerVotes);
  const names = useMemo(() => {
    const [f, a] = sidesOf(d, colours);
    return [...seatNames(f, peers, record, d.id, "c"), ...seatNames(a, peers, record, d.id, "n")];
  }, [d, colours, peers, record]);
  const [over, setOver] = useState(null);
  const [pinned, setPinned] = useState(null);
  const [vote, setVote] = useState(d.id);
  if (vote !== d.id) { setVote(d.id); setOver(null); setPinned(null); }
  const at = over ?? pinned;
  const seat = at === null ? null : seats[at];
  const peer = at === null ? null : names[at];
  // the fewest that is more than half of those who voted
  const needed = Math.floor((d.content + d.notContent) / 2) + 1;
  const mark = aisle + Math.ceil(needed / rows) * step;
  const said = (list) => list.map((p) => `${p.party} ${p.n}`).join(", ");

  // The dot nearest the pointer, if it is close enough to mean it.
  const nearest = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * width;
    const y = ((e.clientY - box.top) / box.height) * (height + 46) - 30 - top;
    let best = null;
    let far = step * 1.6;
    seats.forEach((s, i) => { const gap = Math.hypot(s.x - x, s.y - y); if (gap < far) { far = gap; best = i; } });
    return best;
  };
  const keys = { ArrowDown: 1, ArrowUp: -1, ArrowRight: rows, ArrowLeft: -rows };
  const onKeyDown = (e) => {
    if (e.key === "Escape") { setPinned(null); return; }
    if (!(e.key in keys)) return;
    e.preventDefault();
    setPinned((now) => (now === null ? 0 : Math.max(0, Math.min(seats.length - 1, now + keys[e.key]))));
  };

  return (
    <div ref={ref} className="lv-house">
      {/* the arrow keys step from dot to dot */}
      <div className="lv-hall" role="group" aria-label="The chamber. Use the arrow keys to step through the peers who voted." tabIndex={0} onKeyDown={onKeyDown}>
        <svg className="lv-chamber" data-go={go} data-only={only ? "1" : undefined} viewBox={`0 -30 ${width} ${height + 46}`} role="img" aria-label={`For, ${d.content}: ${said(yes)}. Against, ${d.notContent}: ${said(no)}.`}
          onPointerMove={(e) => { if (e.pointerType === "mouse") setOver(nearest(e)); }} onPointerLeave={() => setOver(null)} onClick={(e) => setPinned(nearest(e))}>
          <rect className="lv-bench" data-won={d.content > d.notContent ? "1" : undefined} x="4" y="-4" width={width / 2 - aisle + 6} height={height + 8} rx="14" />
          <rect className="lv-bench" data-won={d.notContent > d.content ? "1" : undefined} x={width / 2 + aisle - 10} y="-4" width={width / 2 - aisle + 6} height={height + 8} rx="14" />
          <g key={d.id} transform={`translate(0 ${top})`}>
            {Array.from({ length: rows }, (_, r) => [10, width / 2 + aisle].map((x) => <rect key={`${x}-${r}`} className="lv-row" x={x} y={r * step + step * 0.14} width={width / 2 - aisle - 10} height={step * 0.72} rx={step * 0.36} />))}
            {seats.map((c, i) => <circle key={`${c.side}-${i}`} cx={c.x} cy={c.y} r={step * 0.4} fill={c.fill} data-lit={only && c.party === only ? "1" : undefined} style={{ "--col": c.col }} />)}
            {seat && <circle className="lv-ring" cx={seat.x} cy={seat.y} r={step * 0.68} />}
          </g>
          {/* the line each side has to pass */}
          {[-1, 1].map((dir) => <path key={dir} className="lv-need" d={`M${width / 2 + dir * mark} -6V${height + 8}`} />)}
          {[-1, 1].map((dir) => <text key={dir} className="lv-need-text" x={width / 2 + dir * mark} y="-13">{needed} to win</text>)}
        </svg>
      </div>
      <div className="lv-who" aria-live="polite">
        {seat ? (
          <p key={at}>
            {peer && <Portrait name={peer.name} photo={`/portraits/${peer.id}.webp`} colour={seat.fill} size={52} />}
            <span>
              <b>{peer ? peer.name : "Name not held"}</b>
              <small>{peer ? peer.party : seat.party}. Voted <strong>{seat.side.toLowerCase()}</strong>.{peer?.voted ? ` Took part in ${peer.voted} votes this year.` : ""}</small>
            </span>
          </p>
        ) : <p><span><b>Who is each dot?</b><small>Point at one, or tap it, to see the peer.</small></span></p>}
      </div>
    </div>
  );
}
