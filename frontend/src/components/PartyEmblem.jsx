/** @jsxImportSource react */
// The design behind the banner of a party with no flag here (see lib/partyEmblem.js). It sits where a flag would, drawn on the right of a 60 by 30 field, in white and
// shadow over the banner's own colour, so it always matches.
// Drawn on a field 600 by 152, about the shape of a banner, centred a third of the way in from the right: clear of the name, and of the portrait at the end.
const RAYS = Array.from({ length: 24 }, (_, k) => k);
const AT = "translate(410 76)";

const DRAW = {
  sunburst: <g transform={AT}>{RAYS.map((k) => <path key={k} d="M0 0L-9 -230h18z" transform={`rotate(${k * 15})`} fill="#fff" opacity={k % 2 ? 0.07 : 0.17} />)}<circle r="46" fill="#fff" opacity="0.16" /><circle r="27" fill="#fff" opacity="0.26" /></g>,
  chevrons: <g>{[0, 1, 2, 3, 4].map((k) => <path key={k} d={`M${280 + k * 56} -4l64 80-64 80h30l64-80-64-80z`} fill="#fff" opacity={0.07 + k * 0.055} />)}</g>,
  rings: <g transform={AT}>{[112, 86, 60, 36].map((r, k) => <circle key={r} r={r} fill="none" stroke="#fff" strokeWidth="11" opacity={0.08 + k * 0.07} />)}<circle r="13" fill="#fff" opacity="0.45" /></g>,
  bands: <g transform="rotate(24 410 76)">{[[300, 40, 0.2], [358, 18, 0.32], [394, 56, 0.11], [470, 24, 0.24], [512, 10, 0.34]].map(([x, w, o]) => <rect key={x} x={x} y="-90" width={w} height="340" fill="#fff" opacity={o} />)}</g>,
  arches: <g>{[0, 1, 2, 3].map((k) => <path key={k} d={`M${300 + k * 27} 156v-${54 + k * 2}a${110 - k * 27} ${100 - k * 24} 0 0 1 ${220 - k * 54} 0v${54 + k * 2}z`} fill="#fff" opacity={0.08 + k * 0.06} />)}</g>,
  hills: <g><circle cx="430" cy="62" r="34" fill="#fff" opacity="0.24" /><path d="M200 156c60-62 108-78 170-48s92 14 150-34l80 30v52z" fill="#fff" opacity="0.13" /><path d="M250 156c58-44 104-48 160-20s88 4 130-22l60 10v32z" fill="#000" opacity="0.2" /></g>,
  star: <g transform={AT}><circle r="84" fill="#fff" opacity="0.07" /><circle r="62" fill="#fff" opacity="0.08" /><path d="M0 -56l16.500 34.500 37.500 4.500-28 26 7.500 37.500L0 27.500l-33.500 19 7.500-37.500-28-26 37.500-4.500z" fill="#fff" opacity="0.3" /></g>,
};

export default function PartyEmblem({ motif }) {
  return (
    <svg className="ph-flag pf-emblem" viewBox="0 0 600 152" preserveAspectRatio="xMaxYMid slice" aria-hidden="true" focusable="false">
      <path d="M300 156L392 -4h208v160z" fill="#000" opacity="0.13" />
      {DRAW[motif]}
    </svg>
  );
}
