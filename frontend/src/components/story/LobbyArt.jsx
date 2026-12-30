/** @jsxImportSource react */

const F = "Public Sans, system-ui, sans-serif";
const S = "Figures, Newsreader, Georgia, serif";

// The part you can see against the part you can't: a small lit tip and a much larger hatched mass, whose size is a picture of "bigger and unmeasured", not a figure.
export function Iceberg({ firms }) {
  return <><IcebergWide firms={firms} /><IcebergTall firms={firms} /></>;
}

// The water's surface: a wave line wider than the picture that slides sideways, over a pale band, so the line between seen and unseen is always moving a little.
const Waves = ({ y, w }) => {
  const reps = Math.ceil(w / 60) + 3;
  const d = `M -120 ${y} ${"q 15 -8 30 0 t 30 0 ".repeat(reps)}`;
  return (
    <g>
      <g className="ice-wave"><path d={`${d} V ${y + 14} H -120 Z`} fill="#fff" fillOpacity="0.35" /><path d={d} fill="none" stroke="#6F9BC8" strokeWidth="3" strokeLinecap="round" /></g>
    </g>
  );
};
const Question = ({ x, y, d }) => <text className="ice-q" x={x} y={y} textAnchor="middle" fontSize="30" fontWeight="800" fill="#9C3B3B" fontFamily={S} style={{ animationDelay: `${d}s` }}>?</text>;

// A label on the waterline: an eye for what can be seen, the same eye struck through for what cannot.
function Sight({ x, y, w, colour, off, children }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width={w} height="30" rx="15" fill={colour} />
      <path d="M 12 15 q 9 -10 18 0 q -9 10 -18 0 z" fill="none" stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="21" cy="15" r="2.8" fill="#fff" />
      {off && <path d="M 13 23 L 29 7" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />}
      <text x={(w + 30) / 2} y="20" textAnchor="middle" fontSize="13" fontWeight="800" fill="#fff" fontFamily={F}>{children}</text>
    </g>
  );
}

// The hidden mass's own words, on a card so they read cleanly over the hatching.
function Hidden({ x, y, w, big, small }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect y="5" width={w} height="92" rx="18" fill="#7A2E2E" opacity="0.14" />
      <rect width={w} height="92" rx="18" fill="#fff" stroke="#9C3B3B" strokeWidth="2" />
      <text x={w / 2} y="30" textAnchor="middle" fontSize={big} fontWeight="800" fill="#7A2E2E" fontFamily={F}>In-house lobbying</text>
      <path d={`M ${w / 2 - 26} 42 h 52`} stroke="#E0B4B4" strokeWidth="3" strokeLinecap="round" />
      <text x={w / 2} y="63" textAnchor="middle" fontSize={small} fontWeight="700" fill="#3A2430" fontFamily={F}>Bigger, and unmeasured:</text>
      <text x={w / 2} y="81" textAnchor="middle" fontSize={small} fontWeight="600" fill="#3A2430" fontFamily={F}>no register covers it</text>
    </g>
  );
}

function IcebergTall({ firms }) {
  return (
    <svg className="st-trail-tall" viewBox="0 0 360 356" aria-hidden="true">
      <defs>
        <pattern id="ice-ht" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="#F6E9E9" /><rect width="3" height="9" fill="#E6BDBD" /></pattern>
        <linearGradient id="ice-wt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E3EFFB" /><stop offset="1" stopColor="#B4CFEC" /></linearGradient>
        <linearGradient id="ice-ft" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#B4CFEC" stopOpacity="0" /><stop offset="1" stopColor="#B4CFEC" stopOpacity="0.7" /></linearGradient>
      </defs>
      <rect x="0" y="120" width="360" height="236" fill="url(#ice-wt)" />
      <Waves y={120} w={360} />
      <Sight x={8} y={80} w={208} colour="#3F5F85">What the public can see</Sight>
      <Sight x={8} y={132} w={146} colour="#7A2E2E" off>What it cannot</Sight>
      <path d="M 240 120 L 330 120 L 350 200 L 300 322 L 100 334 L 22 224 Z" fill="url(#ice-ht)" stroke="#9C3B3B" strokeWidth="3" strokeDasharray="10 6" style={{ animation: "stGrow 1.1s var(--ease-out) 0.3s backwards", transformOrigin: "285px 120px", transformBox: "view-box" }} />
      <path d="M 240 120 L 330 120 L 350 200 L 300 322 L 100 334 L 22 224 Z" fill="url(#ice-ft)" />
      <Question x={64} y={262} d={0} /><Question x={298} y={282} d={1.3} /><Question x={250} y={168} d={2.4} />
      <g className="ice-bob"><path d="M 240 120 L 285 52 L 330 120 Z" fill="#5A7FA6" style={{ animation: "stRise 0.9s var(--ease-out) 0.2s backwards", transformOrigin: "285px 120px", transformBox: "view-box" }} /><path d="M 285 52 L 300 120 L 330 120 Z" fill="#3F5F85" fillOpacity="0.4" /><path d="M 272 72 L 285 52 L 298 72 L 291 77 L 285 72 L 278 77 Z" fill="#fff" /></g>
      <g transform="translate(10 12)"><rect width="230" height="44" rx="22" fill="#fff" stroke="#5A7FA6" strokeWidth="3" /><text x="115" y="28" textAnchor="middle" fontSize="13.500" fontWeight="800" fill="#3F5F85" fontFamily={F}>{firms} registered consultancies</text></g>
      <path d="M 240 34 L 270 66" stroke="#5A7FA6" strokeWidth="3" strokeLinecap="round" />
      <Hidden x={74} y={192} w={212} big="18" small="14.500" />
    </svg>
  );
}

function IcebergWide({ firms }) {
  return (
    <svg className="st-trail-wide" viewBox="0 20 900 304" role="img" aria-label="A small visible tip, the registered consultant lobbyists, above a much larger hidden mass of unmeasured in-house lobbying">
      <defs>
        <pattern id="ice-h" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="#F6E9E9" /><rect width="3" height="9" fill="#E6BDBD" /></pattern>
        <linearGradient id="ice-w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E3EFFB" /><stop offset="1" stopColor="#B4CFEC" /></linearGradient>
        <linearGradient id="ice-f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#B4CFEC" stopOpacity="0" /><stop offset="1" stopColor="#B4CFEC" stopOpacity="0.7" /></linearGradient>
      </defs>
      <rect x="0" y="108" width="900" height="232" fill="url(#ice-w)" />
      <Waves y={108} w={900} />
      <Sight x={684} y={66} w={206} colour="#3F5F85">What the public can see</Sight>
      <Sight x={746} y={126} w={144} colour="#7A2E2E" off>What it cannot</Sight>
      <path d="M 330 108 L 470 108 L 640 196 L 560 300 L 250 310 L 170 200 Z" fill="url(#ice-h)" stroke="#9C3B3B" strokeWidth="3" strokeDasharray="10 6" style={{ animation: "stGrow 1.1s var(--ease-out) 0.5s backwards", transformOrigin: "400px 108px", transformBox: "view-box" }} />
      <path d="M 330 108 L 470 108 L 640 196 L 560 300 L 250 310 L 170 200 Z" fill="url(#ice-f)" />
      <Question x={240} y={248} d={0} /><Question x={562} y={248} d={1.3} /><Question x={400} y={294} d={2.4} />
      <g className="ice-bob"><path d="M 330 108 L 400 34 L 470 108 Z" fill="#5A7FA6" style={{ animation: "stRise 0.9s var(--ease-out) 0.2s backwards", transformOrigin: "400px 108px", transformBox: "view-box" }} /><path d="M 400 34 L 420 108 L 470 108 Z" fill="#3F5F85" fillOpacity="0.4" /><path d="M 384 54 L 400 34 L 416 54 L 407 60 L 400 54 L 392 60 Z" fill="#fff" /></g>
      <Hidden x={286} y={156} w={228} big="17" small="13.500" />
      <g transform="translate(40 40)"><rect width="240" height="48" rx="24" fill="#fff" stroke="#5A7FA6" strokeWidth="3" /><text x="120" y="30" textAnchor="middle" fontSize="13.500" fontWeight="800" fill="#3F5F85" fontFamily={F}>{firms} registered consultancies</text></g>
      <path d="M 280 64 L 372 70" stroke="#5A7FA6" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
