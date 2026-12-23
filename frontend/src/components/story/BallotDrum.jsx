/** @jsxImportSource react */
// The ballot drawn: numbered balls turning over in a glass drum, one rolling down the chute, and a rack that fills with as many places as are drawn.
const BALLS = [
  [62, 96, "#E5707A"], [84, 100, "#6F9BE8"], [104, 92, "#E2A93B"], [50, 76, "#4FB58B"], [74, 80, "#B08BE0"], [96, 72, "#E5707A"],
  [116, 70, "#6F9BE8"], [62, 58, "#E2A93B"], [88, 52, "#4FB58B"], [108, 48, "#B08BE0"], [76, 36, "#6F9BE8"],
];

export function BallotDrum({ drawn }) {
  const places = Math.max(0, Math.min(30, Number(drawn) || 0));
  const cols = 5;
  const rows = Math.ceil(places / cols);
  const top = 82 - ((rows - 1) * 27) / 2;
  return (
    <svg className="bd" viewBox="0 0 340 168" aria-hidden="true">
      <defs>
        <radialGradient id="bdGlass" cx="0.35" cy="0.28" r="0.85">
          <stop offset="0" stopColor="#fff" stopOpacity="0.95" /><stop offset="0.55" stopColor="#9DBBF2" stopOpacity="0.28" /><stop offset="1" stopColor="#5F86D6" stopOpacity="0.55" />
        </radialGradient>
        <linearGradient id="bdBrass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E9C873" /><stop offset="1" stopColor="#9C7526" /></linearGradient>
      </defs>
      <ellipse cx="86" cy="158" rx="72" ry="6" className="bd-shadow" />
      <path d="M40 154 58 112M132 154l-18-42M30 155h112" stroke="url(#bdBrass)" strokeWidth="7" strokeLinecap="round" fill="none" />
      <circle cx="86" cy="72" r="62" className="bd-back" />
      {BALLS.map(([x, y, colour], i) => (
        <g key={i} className="bd-ball" style={{ "--i": i }}>
          <circle cx={x} cy={y} r="11" fill={colour} />
          <circle cx={x - 3} cy={y - 4} r="3.4" fill="#fff" opacity="0.55" />
        </g>
      ))}
      <circle cx="86" cy="72" r="62" fill="url(#bdGlass)" opacity="0.55" />
      <circle cx="86" cy="72" r="62" fill="none" stroke="url(#bdBrass)" strokeWidth="5" />
      <g className="bd-spin"><ellipse cx="86" cy="72" rx="62" ry="17" fill="none" stroke="url(#bdBrass)" strokeWidth="2.5" strokeDasharray="10 9" /></g>
      <circle cx="86" cy="10" r="6" fill="url(#bdBrass)" />
      <path d="M118 124c14 10 22 14 44 14h6" stroke="url(#bdBrass)" strokeWidth="5" fill="none" strokeLinecap="round" />
      <g className="bd-drawn"><circle r="10" fill="#FFD36B" stroke="#8a5f12" strokeWidth="2" /><circle cx="-3" cy="-3" r="2.8" fill="#fff" opacity="0.8" /></g>
      <rect x="180" y={top - 22} width="152" height={(rows - 1) * 27 + 44} rx="14" className="bd-rack" />
      {Array.from({ length: places }, (_, i) => {
        const x = 202 + (i % cols) * 27;
        const y = top + Math.floor(i / cols) * 27;
        return (
          <g key={i} style={{ "--i": i }}>
            <circle cx={x} cy={y} r="11" className="bd-slot" />
            <circle cx={x} cy={y} r="11" className="bd-fill" />
            <text x={x} y={y + 3.8} className="bd-no">{i + 1}</text>
          </g>
        );
      })}
    </svg>
  );
}
