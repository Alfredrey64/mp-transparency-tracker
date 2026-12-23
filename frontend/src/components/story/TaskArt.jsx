/** @jsxImportSource react */
// One small lit scene for each card on How to get something done. All are drawn 220 by 120 on the same ground, under the card's own colour of sky, so they read as a set.
// What moves does so only while the card is pointed at or chosen (taskpicker.css).

const windows = (xs, ys, w, h, fill = "#FFE3A1") => xs.map((x) => ys.map((y) => <rect key={`${x}-${y}`} x={x} y={y} width={w} height={h} rx="1.2" fill={fill} />));
const Tree = ({ x, s = 1 }) => (<g transform={`translate(${x} 100) scale(${s})`}><rect x="-2" y="-12" width="4" height="12" fill="#6b4a32" /><circle cy="-22" r="12" fill="#3f8f6b" /><circle cx="-6" cy="-17" r="8" fill="#357a5b" /><circle cx="4" cy="-27" r="6" fill="#57a883" /></g>);

const Scenes = {
  council: (
    <>
      <Tree x={24} />
      <Tree x={202} s={0.8} />
      <path d="M52 50 110 24l58 26z" fill="#E9E4D6" />
      <path d="M58 49 110 27l52 22" fill="none" stroke="#fff" strokeWidth="1.5" />
      <circle cx="110" cy="41" r="6.5" fill="#fff" stroke="#8a7a55" strokeWidth="1.5" /><path d="M110 37.5v3.5l2.5 1.5" stroke="#3a3425" strokeWidth="1.2" fill="none" />
      <rect x="54" y="50" width="112" height="7" fill="#CFC8B4" />
      {[62, 80, 98, 116, 134, 150].map((x) => <g key={x}><rect x={x} y="57" width="9" height="36" fill="#F3EFE2" /><rect x={x + 6} y="57" width="3" height="36" fill="#D9D2BD" /></g>)}
      <rect x="102" y="70" width="17" height="23" rx="8" fill="#38465F" />
      <rect x="54" y="93" width="112" height="4" fill="#CFC8B4" /><rect x="48" y="97" width="124" height="4" fill="#BDB59C" />
      <g className="gd-bin"><rect x="178" y="80" width="17" height="21" rx="2.5" fill="#2E8B65" /><rect x="176" y="76" width="21" height="5" rx="2" fill="#24694d" /><path d="M183 85v12M190 85v12" stroke="#1d5a41" strokeWidth="1.5" /><circle cx="181" cy="102" r="2.6" fill="#22293a" /></g>
    </>
  ),
  nhs: (
    <>
      <Tree x={22} s={0.85} />
      <rect x="60" y="34" width="100" height="67" rx="3" fill="#EEF3FB" />
      <rect x="56" y="30" width="108" height="8" rx="2" fill="#C5D3EA" />
      <rect x="94" y="16" width="32" height="28" rx="4" fill="#fff" />
      <g className="gd-beat"><path d="M106 20h8v7h7v8h-7v7h-8v-7h-7v-8h7z" fill="#2C7DA0" /></g>
      {windows([68, 82, 130, 144], [50, 66], 9, 10, "#9DC6E8")}
      <rect x="99" y="76" width="22" height="25" fill="#2F6F8F" /><path d="M110 76v25" stroke="#EEF3FB" strokeWidth="1.5" />
      <rect x="92" y="72" width="36" height="5" rx="2" fill="#2C7DA0" />
      <g className="gd-van">
        <path d="M166 82h28l12 10v10h-40z" fill="#fff" /><path d="M192 85h3l8 7h-11z" fill="#6FA6CC" />
        <rect x="166" y="92" width="40" height="4" fill="#E5B93C" /><path d="M175 84h5v3h3v4h-3v3h-5v-3h-3v-4h3z" fill="#2C7DA0" transform="translate(1 -1) scale(1)" />
        <circle cx="175" cy="102" r="4.5" fill="#22293a" /><circle cx="197" cy="102" r="4.5" fill="#22293a" />
        <rect className="gd-light" x="182" y="78" width="7" height="4" rx="1.5" fill="#4FA8FF" />
      </g>
    </>
  ),
  department: (
    <>
      <rect x="40" y="44" width="140" height="57" fill="#E4DCCB" />
      <rect x="36" y="40" width="148" height="7" fill="#CDC3AC" />
      <rect x="80" y="26" width="60" height="75" fill="#EFE9DA" />
      <path d="M76 27h68l-34-13z" fill="#D8CFB9" />
      {windows([47, 61, 147, 161], [52, 68, 84], 8, 10, "#6D7FAE")}
      {windows([88, 100, 112, 124], [33, 49, 65], 7, 11)}
      <path d="M101 101V84a9 9 0 0 1 18 0v17z" fill="#3A2F52" />
      <path d="M110 14V2" stroke="#cfd6ea" strokeWidth="2" />
      <path className="gd-flag" d="M111 2h19l-4 5 4 5h-19z" fill="#8F6FF0" />
      <Tree x={20} s={0.7} />
      <Tree x={200} s={0.9} />
    </>
  ),
  police: (
    <>
      <path d="M112 12 142 23v26c0 24-13 40-30 49-17-9-30-25-30-49V23z" fill="#5A4FCF" />
      <path d="M112 19 136 28v21c0 19-10 32-24 40z" fill="#4A40B0" />
      <path d="M112 19 88 28v21c0 19 10 32 24 40z" fill="#6A5FE0" />
      <path className="gd-star" d="m112 32 6 12 13 2-9.5 9 2.3 13-11.8-6.3-11.8 6.3 2.3-13-9.500-9 13-2z" fill="#FFD98A" />
      <g className="gd-lamp"><path d="M38 70a13 13 0 0 1 26 0v9H38z" fill="#4FA8FF" /><rect x="34" y="79" width="34" height="7" rx="2" fill="#2b3350" /><path d="M51 64v10" stroke="#fff" strokeOpacity="0.7" strokeWidth="3" strokeLinecap="round" /></g>
      <g className="gd-rays" stroke="#9ED0FF" strokeWidth="2.5" strokeLinecap="round"><path d="M28 62l-9-4M51 50V40M74 62l9-4" /></g>
      <rect x="166" y="46" width="34" height="50" rx="5" fill="#EEF0FA" /><rect x="166" y="46" width="34" height="12" rx="5" fill="#2b3350" />
      <circle cx="183" cy="70" r="7" fill="#C7A384" /><path d="M172 90c0-15 22-15 22 0z" fill="#3b4670" />
    </>
  ),
  information: (
    <>
      <path d="M40 38h34l8 9h44v52H40z" fill="#C88A1E" />
      <rect x="50" y="30" width="60" height="62" rx="3" fill="#FBF8EF" transform="rotate(-7 80 61)" />
      <rect x="62" y="26" width="60" height="68" rx="3" fill="#fff" />
      <path d="M70 38h38M70 47h44M70 56h30M70 65h44" stroke="#9FACC9" strokeWidth="3" strokeLinecap="round" />
      <rect x="69" y="71" width="26" height="6" rx="1.5" fill="#232c44" /><rect x="99" y="71" width="16" height="6" rx="1.5" fill="#232c44" />
      <path d="M36 58h100l-10 43H40z" fill="#E2A93B" />
      <g className="gd-lens"><circle cx="152" cy="52" r="22" fill="#CFE4FF" fillOpacity="0.55" stroke="#F3D58A" strokeWidth="6" /><path d="M140 44a15 15 0 0 1 12-7" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" /><path d="m168 69 19 20" stroke="#B57A12" strokeWidth="9" strokeLinecap="round" /></g>
    </>
  ),
  say: (
    <>
      <rect x="66" y="20" width="76" height="81" rx="5" fill="#fff" />
      <rect x="66" y="20" width="76" height="14" rx="5" fill="#B3262E" />
      {[44, 58, 72].map((y, i) => <g key={y}><rect x="74" y={y} width="10" height="10" rx="2" fill="none" stroke="#7b86a3" strokeWidth="1.8" /><path d={`M90 ${y + 5}h${40 - i * 7}`} stroke="#9FACC9" strokeWidth="3" strokeLinecap="round" /></g>)}
      <path className="gd-tick" d="m76 49 3 3.5 7-8" fill="none" stroke="#1F7A5B" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M76 90h56" stroke="#9FACC9" strokeWidth="3" strokeLinecap="round" />
      <g className="gd-bubble"><path d="M20 22h32a8 8 0 0 1 8 8v16a8 8 0 0 1-8 8H38l-12 11 2-11h-8a8 8 0 0 1-8-8V30a8 8 0 0 1 8-8z" fill="#E7EDF9" />{[24, 36, 48].map((x, i) => <circle key={x} cx={x} cy="38" r="3.6" fill="#B3262E" style={{ "--i": i }} />)}</g>
      <g className="gd-pen"><path d="m150 74 30-46 12 8-30 46-14 9z" fill="#E2A93B" /><path d="m180 28 6-9 12 8-6 9z" fill="#B3262E" /><path d="m150 74 12 8-14 9z" fill="#F3C9A5" /></g>
    </>
  ),
};

export default function TaskArt({ name }) {
  return (
    <svg viewBox="0 0 220 120" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">
      <circle cx="188" cy="24" r="9" fill="#FFE7A8" opacity="0.85" />
      {[[30, 18], [70, 10], [160, 12], [208, 48], [12, 52]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.2" fill="#fff" opacity="0.6" />)}
      <ellipse cx="110" cy="122" rx="330" ry="24" fill="#000" opacity="0.28" />
      <path d="M-400 101h1020v19h-1020z" fill="#000" opacity="0.26" />
      <path d="M-400 101h1020" stroke="#fff" strokeOpacity="0.22" strokeWidth="1.5" />
      {Scenes[name]}
    </svg>
  );
}
