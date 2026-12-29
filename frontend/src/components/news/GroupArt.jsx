/** @jsxImportSource react */
import "./groupart.css";

// The banner over each kind of outlet is filled with a row of things from that kind's world: a studio's, a news stand's, a researcher's desk, a campaign's.
// The row spreads across whatever room is left between the words and the count, and drops its last things where there is less. Decoration only.

const CREAM = "#fff8e8", INK = "#14213f", AMBER = "#ffd166", SOFT = "#c3ccdd", RED = "#e5384f", BLUE = "#2F80ED", GREEN = "#1f9d63";

// every drawing is 80 wide and 90 tall and stands on the bottom edge
const Thing = ({ i, children }) => (
  <svg className="ga-thing" style={{ "--i": i }} viewBox="0 0 80 90" preserveAspectRatio="xMidYMax meet">{children}</svg>
);

const Waves = ({ d }) => <g fill="none" stroke={CREAM} strokeWidth="3" strokeLinecap="round">{d.map((x, i) => <path key={x} className="ga-wave" style={{ "--w": i }} d={x} />)}</g>;

const Page = ({ mast, tall = 66, photo = true }) => (
  <g>
    <rect x="12" y={90 - tall} width="56" height={tall} rx="4" fill={CREAM} />
    <rect x="18" y={96 - tall} width="44" height="9" rx="1.500" fill={mast} />
    {photo ? <rect x="18" y={109 - tall} width="21" height="18" rx="2" fill={SOFT} /> : <path d={`M18 ${112 - tall}h44M18 ${119 - tall}h44`} stroke={INK} strokeWidth="4.500" strokeLinecap="round" />}
    <path d={photo ? `M43 ${111 - tall}h19M43 ${117 - tall}h19M43 ${123 - tall}h13M18 ${133 - tall}h44M18 ${140 - tall}h44M18 ${147 - tall}h30` : `M18 ${129 - tall}h44M18 ${136 - tall}h36M18 ${143 - tall}h44`} stroke={SOFT} strokeWidth="3" strokeLinecap="round" fill="none" />
  </g>
);

const Rosette = ({ x, y, colour }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-7 7l-6 22 9-5 4 9 3-24zM7 7l6 22-9-5-4 9-3-24z" fill={colour} />
    <circle r="15" fill={colour} stroke={CREAM} strokeWidth="3" /><circle r="6" fill={CREAM} />
  </g>
);

const SCENES = {
  broadcast: [
    // a studio microphone under its on-air light
    <g key="mic">
      <rect x="18" y="4" width="44" height="17" rx="5" fill={RED} /><circle className="ga-blink" cx="27" cy="12.500" r="3.500" fill="#fff" /><path d="M36 12.500h18" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
      <rect x="29" y="28" width="22" height="34" rx="11" fill={CREAM} /><path d="M31 37h18M31 45h18M31 53h18" stroke={SOFT} strokeWidth="2.500" />
      <path d="M21 48a19 19 0 0 0 38 0M40 68v18M26 88h28" fill="none" stroke={CREAM} strokeWidth="4" strokeLinecap="round" />
    </g>,
    // a television with a presenter
    <g key="tv">
      <path d="M28 20l12 13 12-13" fill="none" stroke={CREAM} strokeWidth="3.500" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="2" y="32" width="76" height="50" rx="9" fill={CREAM} />
      <rect x="8" y="38" width="64" height="38" rx="4" fill={INK} />
      <circle cx="40" cy="53" r="7" fill="#f4c7a1" /><path d="M26 76a14 13 0 0 1 28 0z" fill="#35a3a0" />
      <rect x="8" y="67" width="64" height="9" fill={RED} /><rect x="13" y="70" width="32" height="3" rx="1.500" fill={CREAM} />
      <path d="M20 82l-5 8M60 82l5 8" stroke={CREAM} strokeWidth="4" strokeLinecap="round" />
    </g>,
    // level scales: the duty to be fair to both sides
    <g key="scales">
      <path d="M40 26v60M24 88h32" stroke={CREAM} strokeWidth="4" strokeLinecap="round" />
      <g className="ga-level">
        <path d="M14 26h52" stroke={CREAM} strokeWidth="4" strokeLinecap="round" />
        <path d="M14 27L4 49h20zM66 27l-10 22h20z" fill="none" stroke={CREAM} strokeWidth="1.600" strokeLinejoin="round" />
        <path d="M2 49h24a12 8 0 0 1-24 0zM54 49h24a12 8 0 0 1-24 0z" fill={AMBER} />
      </g>
      <circle cx="40" cy="26" r="5" fill={AMBER} />
    </g>,
    // a radio
    <g key="radio">
      <path d="M22 46l34-24" stroke={CREAM} strokeWidth="3" strokeLinecap="round" />
      <rect x="6" y="46" width="68" height="42" rx="8" fill={CREAM} />
      <circle cx="26" cy="67" r="13" fill={INK} /><circle cx="26" cy="67" r="6" fill={AMBER} />
      <rect x="45" y="55" width="22" height="10" rx="3" fill={SOFT} /><path d="M50 55v10" stroke={RED} strokeWidth="2.500" />
      <circle cx="49" cy="77" r="4" fill={INK} /><circle cx="62" cy="77" r="4" fill={INK} />
    </g>,
    // a mast sending out
    <g key="mast">
      <path d="M40 30L24 88M40 30l16 58M30 68h20M34 52h12M30 68l16-16M50 68L34 52" fill="none" stroke={CREAM} strokeWidth="3" strokeLinecap="round" />
      <circle cx="40" cy="27" r="6" fill={AMBER} />
      <Waves d={["M52 18q7 9 0 18", "M60 11q12 16 0 32", "M28 18q-7 9 0 18", "M20 11q-12 16 0 32"]} />
    </g>,
  ],
  papers: [
    <g key="a" transform="rotate(-7 40 90)"><Page mast={RED} tall={68} /></g>,
    <g key="b"><Page mast={INK} tall={82} photo={false} /><path className="ga-spark" d="M6 14l-5-4M74 14l5-4" stroke={AMBER} strokeWidth="3.500" strokeLinecap="round" /></g>,
    <g key="c" transform="rotate(6 40 90)"><Page mast={BLUE} tall={70} /></g>,
    // a folded stack with a mug beside it
    <g key="d">
      <path d="M4 66h50v8H4zM6 76h50v7H6zM3 85h52v5H3z" fill={CREAM} />
      <path d="M10 70h24M12 79.500h30M9 87.500h20" stroke={SOFT} strokeWidth="2.500" strokeLinecap="round" />
      <path d="M57 68h16v17a5 5 0 0 1-5 5h-6a5 5 0 0 1-5-5z" fill={AMBER} /><path d="M73 73a6 6 0 0 1 0 11" fill="none" stroke={AMBER} strokeWidth="3.500" />
      <Waves d={["M61 60q-4-5 0-10t0-10", "M69 60q-4-5 0-10"]} />
    </g>,
    <g key="e" transform="rotate(-4 40 90)"><Page mast={GREEN} tall={64} photo={false} /></g>,
    <g key="f" transform="rotate(5 40 90)"><Page mast="#7A5AF0" tall={60} /></g>,
  ],
  specialist: [
    // a page under a magnifying glass
    <g key="glass">
      <rect x="10" y="20" width="50" height="70" rx="6" fill={CREAM} />
      <path d="M19 34h32M19 46h32M19 58h32M19 70h22M19 80h28" stroke={SOFT} strokeWidth="3.500" strokeLinecap="round" />
      <g className="ga-search">
        <circle cx="46" cy="46" r="19" fill="rgba(255, 255, 255, 0.4)" stroke={AMBER} strokeWidth="6" />
        <path d="M60 61l14 15" stroke={AMBER} strokeWidth="8.500" strokeLinecap="round" />
      </g>
    </g>,
    // the clock tower at Westminster
    <g key="tower">
      <path d="M28 90V34h24v56z" fill={CREAM} /><path d="M25 34L40 6l15 28z" fill={CREAM} /><path d="M40 6V1" stroke={AMBER} strokeWidth="3" strokeLinecap="round" />
      <circle cx="40" cy="46" r="9" fill={AMBER} /><path className="ga-hand" d="M40 46v-6M40 46h4" stroke={INK} strokeWidth="2.200" strokeLinecap="round" fill="none" />
      <path d="M34 62v20M40 62v20M46 62v20" stroke={SOFT} strokeWidth="3" strokeLinecap="round" />
    </g>,
    // a claim checked and passed
    <g key="check">
      <rect x="10" y="30" width="56" height="60" rx="7" fill={CREAM} />
      <path d="M20 46h36M20 58h36M20 70h20" stroke={SOFT} strokeWidth="3.500" strokeLinecap="round" />
      <circle cx="62" cy="34" r="14" fill={GREEN} stroke={CREAM} strokeWidth="3" />
      <path className="ga-tick" d="M55 34l5 5 9-10" fill="none" stroke="#fff" strokeWidth="3.500" strokeLinecap="round" strokeLinejoin="round" pathLength="1" />
    </g>,
    // figures
    <g key="bars">
      <rect x="6" y="28" width="68" height="62" rx="7" fill={CREAM} />
      {[[16, 24, BLUE], [32, 40, GREEN], [48, 32, AMBER]].map(([x, h, fill], n) => <rect key={x} className="ga-bar" style={{ "--w": n }} x={x} y={80 - h} width="12" height={h} rx="2.500" fill={fill} />)}
      <path d="M14 81h52" stroke={INK} strokeWidth="2.500" strokeLinecap="round" />
    </g>,
    // a question and its answer
    <g key="talk">
      <path d="M4 24h48a8 8 0 0 1 8 8v18a8 8 0 0 1-8 8H24l-12 10V58H4z" fill={CREAM} />
      <path d="M26 35q0-5 6-5t6 5q0 4-6 6v3" fill="none" stroke="#7A5AF0" strokeWidth="3.500" strokeLinecap="round" /><circle cx="32" cy="51" r="2.500" fill="#7A5AF0" />
      <g className="ga-reply"><path d="M36 62h36a6 6 0 0 1 6 6v10a6 6 0 0 1-6 6h-4v6l-9-6H36a6 6 0 0 1-6-6V68a6 6 0 0 1 6-6z" fill={AMBER} /><path d="M44 73h.100M54 73h.100M64 73h.100" stroke={INK} strokeWidth="5" strokeLinecap="round" /></g>
    </g>,
  ],
  party: [
    // a megaphone
    <g key="horn">
      <path d="M8 40h12l34-20v54L20 56H8a4 4 0 0 1-4-4v-8a4 4 0 0 1 4-4z" fill={CREAM} />
      <path d="M20 40v16" stroke={SOFT} strokeWidth="3" /><path d="M14 57l6 27h11l-5-27z" fill={CREAM} />
      <rect x="54" y="14" width="8" height="66" rx="4" fill={AMBER} />
      <Waves d={["M68 37q6 10 0 20", "M75 29q11 18 0 36"]} />
    </g>,
    <g key="rosettes"><g className="ga-sway"><Rosette x={26} y={44} colour={RED} /></g><g className="ga-sway ga-late"><Rosette x={56} y={60} colour={BLUE} /></g></g>,
    // a vote going into the box
    <g key="box">
      <g className="ga-vote"><rect x="28" y="16" width="24" height="32" rx="3" fill={CREAM} /><path d="M34 26l12 12M46 26L34 38" stroke={INK} strokeWidth="3.500" strokeLinecap="round" /></g>
      <path d="M8 52h64l-5 38H13z" fill={CREAM} /><rect x="6" y="47" width="68" height="9" rx="3" fill={AMBER} /><path d="M26 51.500h28" stroke={INK} strokeWidth="3.500" strokeLinecap="round" />
    </g>,
    // a placard held up
    <g key="placard">
      <g className="ga-sway"><path d="M40 52v36" stroke={AMBER} strokeWidth="6" strokeLinecap="round" /><rect x="8" y="14" width="64" height="40" rx="6" fill={CREAM} /><path d="M19 27h42M25 40h30" stroke={RED} strokeWidth="6" strokeLinecap="round" /></g>
    </g>,
    // a lectern with a microphone
    <g key="lectern">
      <path d="M40 40c0-12 8-14 14-16" fill="none" stroke={CREAM} strokeWidth="3" strokeLinecap="round" /><circle cx="56" cy="23" r="5" fill={AMBER} />
      <path d="M12 40h56l-4 11H16z" fill={CREAM} /><path d="M22 51h36l-5 39H27z" fill={CREAM} />
      <circle cx="40" cy="68" r="9" fill={GREEN} />
    </g>,
  ],
};

export default function GroupArt({ group }) {
  return (
    <span className="ga" aria-hidden="true">
      {SCENES[group].map((thing, i) => <Thing key={thing.key} i={i}>{thing}</Thing>)}
    </span>
  );
}
