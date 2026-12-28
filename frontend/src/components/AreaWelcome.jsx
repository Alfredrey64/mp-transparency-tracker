/** @jsxImportSource react */
// What Your area shows before a postcode is in: the box to type it into, a small picture of a seat being picked out on the map, and a look at each thing the
// search brings back. The pictures are drawings, never figures, so nothing here can be mistaken for a fact about anywhere.
import "./areawelcome.css";

// five rows of hexagons, each with an odd or even count in turn so they interlock; the middle one of the middle row is "yours", dead centre, and the pin stands on it
const ROWS = [3, 4, 5, 4, 3];
const HEX = 38;
const STEP_X = 41;
const STEP_Y = 35.5;
const hexPoints = (x, y, r = HEX / 2 + 2) => [...Array(6)].map((_, i) => {
  const a = (Math.PI / 180) * (60 * i - 90);
  return `${(x + r * Math.cos(a)).toFixed(1)},${(y + r * Math.sin(a)).toFixed(1)}`;
}).join(" ");
const HEXES = ROWS.flatMap((count, row) => [...Array(count)].map((_, i) => ({
  x: 120 + (i - (count - 1) / 2) * STEP_X, y: 92 + (row - 2) * STEP_Y, mine: row === 2 && i === 2, shade: (row * 7 + i * 5) % 4,
})));

const CHIPS = [
  { key: "mp", text: "Your MP" },
  { key: "council", text: "Your council" },
  { key: "vote", text: "Your next vote" },
  { key: "streets", text: "Your streets" },
];

const GETS = [
  { key: "mp", title: "Your MP", line: "Who they are, how they vote and what they have declared.", colour: "#1E4FB8" },
  { key: "council", title: "Your council", line: "Which party runs it, what it looks after and what your council tax has done.", colour: "#E8741A" },
  { key: "people", title: "Your councillors", line: "The people elected for your own ward, by name and party.", colour: "#E0367A" },
  { key: "vote", title: "Your next votes", line: "What is coming up, when, and what to do before polling day.", colour: "#7A5AF0" },
  { key: "numbers", title: "Your area in numbers", line: "Crime, schools, GPs, hospitals, pay and more, close to home.", colour: "#0B7F8A" },
  { key: "do", title: "Things you can do", line: "Who to write to, how to report a problem and where to have a say.", colour: "#2E8B57" },
];

// a small drawing for each card, 96 by 56
function Drawing({ kind }) {
  if (kind === "mp") return <><circle cx="30" cy="28" r="20" fill="currentColor" opacity="0.18" /><circle cx="30" cy="22" r="7" fill="currentColor" /><path d="M17 42c2-9 24-9 26 0" fill="currentColor" /><path d="M58 18h30M58 28h22M58 38h26" stroke="currentColor" strokeWidth="4" strokeLinecap="round" opacity="0.45" /></>;
  if (kind === "council") return <>{[[11, 1, 40], [9, 1, 30], [6, 1, 20]].flatMap(([n, , r], row) => [...Array(n)].map((_, i) => { const a = Math.PI * (1 - i / (n - 1)); return <circle key={`${row}-${i}`} cx={48 + r * Math.cos(a)} cy={48 - r * Math.sin(a)} r="3.6" fill="currentColor" opacity={i < n * 0.6 ? 1 : 0.3} />; }))}</>;
  if (kind === "people") return <>{[24, 48, 72].map((x, i) => <g key={x} opacity={i === 1 ? 1 : 0.45}><circle cx={x} cy={i === 1 ? 18 : 23} r={i === 1 ? 9 : 7.5} fill="currentColor" /><path d={i === 1 ? "M33 48c1-22 29-22 30 0Z" : `M${x - 12} 48c1-18 23-18 24 0Z`} fill="currentColor" /></g>)}</>;
  if (kind === "vote") return <><rect x="24" y="10" width="48" height="40" rx="7" fill="currentColor" opacity="0.18" /><rect x="24" y="10" width="48" height="11" rx="5" fill="currentColor" /><path d="m37 35 7 7 15-14" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /><path d="M34 6v8M62 6v8" stroke="currentColor" strokeWidth="4" strokeLinecap="round" /></>;
  if (kind === "numbers") return <>{[[16, 24], [32, 14], [48, 30], [64, 20], [80, 40]].map(([x, h]) => <rect key={x} x={x - 6} y={50 - h} width="12" height={h} rx="3" fill="currentColor" opacity="0.35" />)}<path d="M16 24 32 34 48 16 64 26 80 6" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" /></>;
  return <><rect x="22" y="12" width="52" height="34" rx="6" fill="currentColor" opacity="0.18" /><path d="m24 16 24 18 24-18" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /><circle cx="73" cy="42" r="11" fill="currentColor" /><path d="M68 42h10M74 37l5 5-5 5" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></>;
}

export default function AreaWelcome({ postcode, onPostcode, onSubmit, looking, error }) {
  return (
    <div className="aw">
      <section className="aw-panel" aria-labelledby="aw-title">
        <div className="aw-ask">
          <h2 id="aw-title">Start with your postcode</h2>
          <p className="aw-lede">One search brings together who represents you, what is coming up and how your part of the country is doing.</p>
          <form className="ma-form" onSubmit={onSubmit}>
            <input value={postcode} onChange={(e) => onPostcode(e.target.value)} placeholder="e.g. SW1A 0AA" aria-label="Your postcode" autoComplete="postal-code" />
            <button type="submit" className="btn btn-primary" disabled={looking}>{looking ? "Looking…" : "Show my area"}</button>
          </form>
          {error && <p className="ma-err" role="alert">{error}</p>}
          <p className="ma-help">Your postcode is looked up once with postcodes.io and saved only in this browser, so you can skip this step next time. We never see it. See the <a href="#/privacy">privacy policy</a>.</p>
          <p className="aw-other">No postcode to hand? <a href="#/constituency">Find your seat on the map</a> or <a href="#/list">look up an MP by name</a>.</p>
        </div>
        <div className="aw-scene" aria-hidden="true">
          <div className="aw-stage">
            <svg viewBox="0 0 240 184">
              {HEXES.map((h, i) => <polygon key={i} points={hexPoints(h.x, h.y)} className={h.mine ? "aw-mine" : `aw-hex aw-s${h.shade}`} />)}
            </svg>
            <span className="aw-ring" />
            <span className="aw-ring aw-ring-2" />
            <span className="aw-pin"><svg viewBox="0 0 24 32"><path d="M12 31C12 31 2 19.500 2 12a10 10 0 0 1 20 0c0 7.500-10 19-10 19Z" /><circle cx="12" cy="12" r="4" /></svg></span>
            {CHIPS.map((c) => <span key={c.key} className={`aw-chip aw-chip-${c.key}`}>{c.text}</span>)}
          </div>
        </div>
      </section>

      <section aria-labelledby="aw-gets">
        <h2 id="aw-gets" className="aw-h">What you’ll see</h2>
        <ul className="aw-gets">
          {GETS.map((g, i) => (
            <li key={g.key} style={{ "--g": g.colour, "--i": i }}>
              <span className="aw-draw" aria-hidden="true"><svg viewBox="0 0 96 56"><Drawing kind={g.key} /></svg></span>
              <h3>{g.title}</h3>
              <p>{g.line}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
