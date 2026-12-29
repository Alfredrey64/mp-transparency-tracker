/** @jsxImportSource react */
import "./groupart.css";

// A scene for the banner over each kind of outlet: a television beside level scales, a fan of front pages, a glass going over a page, a megaphone and rosettes.
// Decoration only: the banner's words say what the kind is.

const CREAM = "#fff8e8", INK = "#14213f", AMBER = "#ffd166", SOFT = "#c3ccdd";

const Paper = ({ x, turn, cls, mast }) => (
  <g transform={`translate(${x} 54) rotate(${turn})`}>
    <g className={cls}>
      <rect x="-27" y="-36" width="54" height="72" rx="4" fill={CREAM} />
      <rect x="-20" y="-29" width="40" height="8" rx="1.500" fill={mast} />
      <rect x="-20" y="-15" width="19" height="18" rx="2" fill={SOFT} />
      <path d="M4-13h16M4-7h16M4-1h12M-20 10h40M-20 17h40M-20 24h28" stroke={SOFT} strokeWidth="3" strokeLinecap="round" fill="none" />
    </g>
  </g>
);

const Rosette = ({ x, y, colour, i }) => (
  <g transform={`translate(${x} ${y})`}>
    <g className="ga-pop" style={{ "--i": i }}>
      <path d="M-6 6l-5 17 7-4 4 7 3-19zM6 6l5 17-7-4-4 7-3-19z" fill={colour} />
      <circle r="12" fill={colour} stroke={CREAM} strokeWidth="2.500" /><circle r="5" fill={CREAM} />
    </g>
  </g>
);

const SCENES = {
  broadcast: (
    <>
      <g transform="translate(34 0)">
        <path d="M0 26v54M-16 82h32" stroke={CREAM} strokeWidth="4" strokeLinecap="round" />
        <g className="ga-level">
          <path d="M-28 26h56" stroke={CREAM} strokeWidth="4" strokeLinecap="round" />
          <path d="M-28 27l-10 22h20zM28 27l-10 22h20z" fill="none" stroke={CREAM} strokeWidth="1.600" strokeLinejoin="round" />
          <path d="M-40 49h24a12 8 0 0 1-24 0zM16 49h24a12 8 0 0 1-24 0z" fill={AMBER} />
        </g>
        <circle cx="0" cy="26" r="5" fill={AMBER} />
      </g>
      <path d="M118 8l14 14 14-14" fill="none" stroke={CREAM} strokeWidth="3.500" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="92" y="22" width="80" height="54" rx="9" fill={CREAM} />
      <rect x="99" y="29" width="66" height="40" rx="4" fill={INK} />
      <circle cx="132" cy="45" r="7" fill="#f4c7a1" /><path d="M118 69a14 13 0 0 1 28 0z" fill="#35a3a0" />
      <rect x="99" y="60" width="66" height="9" fill="#e5384f" /><rect x="104" y="63" width="34" height="3" rx="1.500" fill={CREAM} />
      <circle className="ga-blink" cx="108" cy="37" r="4" fill="#ff5a6e" />
      <path d="M112 76l-6 9M152 76l6 9" stroke={CREAM} strokeWidth="4" strokeLinecap="round" />
      <g fill="none" stroke={CREAM} strokeWidth="3" strokeLinecap="round">
        {[["M180 38q7 11 0 22", 0], ["M188 30q12 19 0 38", 1]].map(([d, i]) => <path key={d} className="ga-wave" style={{ "--i": i }} d={d} />)}
      </g>
    </>
  ),
  papers: (
    <>
      <Paper x={62} turn={-13} cls="ga-left" mast="#e5384f" />
      <Paper x={142} turn={13} cls="ga-right" mast="#2F80ED" />
      <Paper x={102} turn={0} cls="ga-lift" mast={INK} />
      <g className="ga-lift"><path d="M168 20l14-6M172 34h14M26 24l-14-5" stroke={AMBER} strokeWidth="3.500" strokeLinecap="round" /></g>
    </>
  ),
  specialist: (
    <>
      <rect x="62" y="10" width="68" height="84" rx="7" fill={CREAM} />
      <path d="M74 26h44M74 39h44M74 52h44M74 65h30M74 78h36" stroke={SOFT} strokeWidth="4" strokeLinecap="round" fill="none" />
      <circle cx="132" cy="20" r="13" fill="#1f9d63" stroke={CREAM} strokeWidth="2.500" />
      <path className="ga-tick" d="M126 20l4.500 4.500 8-9" fill="none" stroke="#fff" strokeWidth="3.200" strokeLinecap="round" strokeLinejoin="round" pathLength="1" />
      <g className="ga-search">
        <circle cx="94" cy="50" r="21" fill="rgba(255, 255, 255, 0.35)" stroke={AMBER} strokeWidth="6" />
        <path d="M84 42a13 13 0 0 1 12-5" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
        <path d="M110 66l18 18" stroke={AMBER} strokeWidth="9" strokeLinecap="round" />
      </g>
    </>
  ),
  party: (
    <>
      <path d="M46 40h16l46-24v64L62 58H46a5 5 0 0 1-5-5v-8a5 5 0 0 1 5-5z" fill={CREAM} />
      <path d="M62 40v18" stroke={SOFT} strokeWidth="3" />
      <path d="M52 59l8 25h12l-6-25z" fill={CREAM} />
      <rect x="106" y="12" width="9" height="72" rx="4.500" fill={AMBER} />
      <g fill="none" stroke={CREAM} strokeWidth="3.500" strokeLinecap="round">
        {["M124 38q6 10 0 20", "M134 29q11 19 0 38"].map((d, i) => <path key={d} className="ga-wave" style={{ "--i": i }} d={d} />)}
      </g>
      <Rosette x={164} y={30} colour="#e5384f" i={0} />
      <Rosette x={184} y={62} colour="#2F80ED" i={1} />
    </>
  ),
};

export default function GroupArt({ group }) {
  return (
    <svg className="ga" viewBox="0 0 200 96" preserveAspectRatio="xMaxYMid meet" aria-hidden="true" focusable="false">
      <circle cx="120" cy="50" r="58" fill="#fff" opacity="0.09" /><circle cx="120" cy="50" r="38" fill="#fff" opacity="0.08" />
      {SCENES[group]}
    </svg>
  );
}
