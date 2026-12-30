/** @jsxImportSource react */
// The two views at the top of the passes on the revolving door picture: Parliament across the river for the public job, glass towers for the company one.
// Drawn here rather than photographed, in one evening light so the pair read as before and after.

const range = (n) => Array.from({ length: n }, (_, i) => i);

export function Westminster() {
  return (
    <svg className="rd-scene-art" viewBox="-70 0 460 150" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="rdSkyGov" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2B1A4E" /><stop offset="0.55" stopColor="#6D4592" /><stop offset="1" stopColor="#F0A767" /></linearGradient>
        <linearGradient id="rdStone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F4D9A4" /><stop offset="1" stopColor="#B98A55" /></linearGradient>
        <linearGradient id="rdRiver" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4B3372" /><stop offset="1" stopColor="#2B1A4E" /></linearGradient>
      </defs>
      <rect x="-70" width="460" height="150" fill="url(#rdSkyGov)" />
      {[[22, 18], [58, 34], [102, 14], [188, 22], [216, 40], [300, 20], [150, 30]].map(([x, y]) => <circle key={x} className="rd-star" cx={x} cy={y} r="1.1" fill="#fff" />)}
      <circle cx="250" cy="104" r="22" fill="#FFD9A0" opacity="0.55" />
      {/* trees and the bridge, either side of the Palace */}
      <g fill="#3D2A63">
        {[[-60, 118, 16], [-40, 122, 13], [-18, 116, 18], [6, 121, 14], [296, 121, 14], [360, 117, 17], [382, 122, 12]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} />)}
      </g>
      <path d="M272 128v-16h118v16h-9a11 11 0 0 0-22 0h-8a11 11 0 0 0-22 0h-8a11 11 0 0 0-22 0h-8a9 9 0 0 0-19 0z" fill="#8C6A52" />
      <path d="M272 111h118" stroke="#F4D9A4" strokeWidth="2.4" />
      {/* Victoria Tower */}
      <g fill="url(#rdStone)">
        <rect x="26" y="62" width="30" height="66" />
        {[26, 34, 45, 53].map((x) => <path key={x} d={`M${x} 62v-9l1.500-6 1.500 6v9z`} />)}
        <path d="M41 62V44h1.200v18z" />
      </g>
      <path d="M42 45h9l-2 3 2 3h-9z" fill="#E4566B" />
      {/* the long front of the Palace, with its pinnacles */}
      <g fill="url(#rdStone)">
        <rect x="56" y="92" width="184" height="36" />
        <rect x="112" y="80" width="26" height="48" />
        <rect x="166" y="84" width="22" height="44" />
        {range(19).map((i) => <path key={i} d={`M${58 + i * 9.8} 92v-5l1.600-5 1.600 5v5z`} />)}
        <path d="M112 80l13-20 13 20z" /><path d="M166 84l11-15 11 15z" />
      </g>
      {/* Elizabeth Tower and its clock */}
      <g fill="url(#rdStone)">
        <rect x="246" y="58" width="24" height="70" />
        <rect x="243" y="44" width="30" height="24" rx="1" />
        <path d="M243 44l6-10h18l6 10z" />
      </g>
      <path d="M250 34l8-24 8 24z" fill="#3E5E66" /><path d="M257.400 10h1.200V3h-1.200z" fill="#F4D9A4" />
      <circle cx="258" cy="56" r="8.500" fill="#FFF7E0" stroke="#7A5630" strokeWidth="1.6" />
      <path d="M258 50.500V56l4 2.500" fill="none" stroke="#3B2A18" strokeWidth="1.4" strokeLinecap="round" />
      {/* lit windows */}
      <g fill="#FFEDB8">
        {range(22).map((i) => <rect key={i} className="rd-lamp" style={{ "--i": i % 5 }} x={61 + i * 8.1} y="98" width="3" height="10" rx="1.5" />)}
        {range(22).map((i) => <rect key={i} x={61 + i * 8.1} y="113" width="3" height="9" rx="1.5" opacity="0.6" />)}
        {[31, 39.500, 48].map((x) => <rect key={x} x={x} y="72" width="3.500" height="16" rx="1.7" />)}
        {[251, 258, 263].map((x) => <rect key={x} x={x} y="74" width="2.600" height="44" rx="1.3" opacity="0.55" />)}
        {[119, 128].map((x) => <rect key={x} x={x} y="86" width="3.500" height="9" rx="1.7" />)}
      </g>
      <rect x="-70" y="128" width="460" height="22" fill="url(#rdRiver)" />
      <g stroke="#F4D9A4" strokeWidth="1.6" strokeLinecap="round" opacity="0.55">
        {[[34, 134, 14], [70, 140, 22], [118, 133, 18], [150, 143, 12], [196, 136, 26], [252, 133, 12], [248, 141, 20], [96, 147, 10]].map(([x, y, w], i) => <path key={i} className="rd-ripple" style={{ "--i": i }} d={`M${x} ${y}h${w}`} />)}
      </g>
    </svg>
  );
}

// each tower: left edge, top, width, the two ends of its glass, and how its windows are lit
const TOWERS = [
  [14, 62, 34, "#3E74A8", "#183A63"], [52, 40, 30, "#57A0B8", "#1F4B72"], [88, 74, 40, "#6C8FD0", "#26407A"],
  [176, 54, 34, "#4E8FC0", "#1B3F6B"], [246, 68, 30, "#5CA0A8", "#1F4C66"], [280, 48, 30, "#5A7FC4", "#22386E"],
];

export function City() {
  return (
    <svg className="rd-scene-art" viewBox="-70 0 460 150" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="rdSkyCo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0D2344" /><stop offset="0.55" stopColor="#2E6390" /><stop offset="1" stopColor="#F3B66A" /></linearGradient>
        {TOWERS.map(([x, , , a, b]) => <linearGradient key={x} id={`rdGlass${x}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient>)}
        <linearGradient id="rdShard" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#CDEBFF" /><stop offset="0.5" stopColor="#6FB0DD" /><stop offset="1" stopColor="#27567F" /></linearGradient>
      </defs>
      <rect x="-70" width="460" height="150" fill="url(#rdSkyCo)" />
      {[[30, 16], [96, 26], [152, 12], [236, 20], [302, 28]].map(([x, y]) => <circle key={x} className="rd-star" cx={x} cy={y} r="1.1" fill="#fff" />)}
      <circle cx="70" cy="108" r="22" fill="#FFD9A0" opacity="0.5" />
      {/* further off, the rest of the city */}
      <g fill="#274C77" opacity="0.75">
        {[[-66, 92, 24], [-38, 76, 20], [-14, 102, 26], [130, 96, 18], [320, 84, 22], [346, 70, 18], [368, 98, 26]].map(([x, y, w]) => <rect key={x} x={x} y={y} width={w} height={150 - y} rx="2" />)}
      </g>
      {TOWERS.map(([x, y, w], n) => (
        <g key={x}>
          <rect x={x} y={y} width={w} height={150 - y} rx="2" fill={`url(#rdGlass${x})`} />
          {range(Math.floor((140 - y) / 9)).map((row) => range(Math.floor((w - 4) / 7)).map((col) => {
            const lit = (row * 7 + col * 3 + n) % 5 < 2;
            return <rect key={`${row}-${col}`} className={lit && (row + col + n) % 4 === 0 ? "rd-lamp" : undefined} style={{ "--i": (row + col) % 5 }} x={x + 4 + col * 7} y={y + 7 + row * 9} width="3.800" height="4.500" rx="0.800" fill={lit ? "#FFEDB8" : "#fff"} opacity={lit ? 0.95 : 0.16} />;
          }))}
        </g>
      ))}
      {/* the pointed one */}
      <path d="M134 150L152 18l8 0 18 132z" fill="url(#rdShard)" />
      <path d="M156 18v132M146 62l24 40M166 52l-28 66" stroke="#fff" strokeWidth="1" opacity="0.45" fill="none" />
      {/* the rounded one */}
      <path d="M212 150V84c0-24 9-40 16-46 7 6 16 22 16 46v66z" fill="#2F5F7E" />
      <path d="M213 112l30-34M213 134l31-36M222 150l22-26M243 112l-30-34M243 134l-31-36M234 150l-22-26" stroke="#BFE6F5" strokeWidth="1.2" opacity="0.6" />
      <rect x="-70" y="142" width="460" height="8" fill="#10213C" />
    </svg>
  );
}
