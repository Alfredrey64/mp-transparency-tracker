/** @jsxImportSource react */

// A small drawn scene for each proposal on "In the news", so the cards can be told apart at a glance. Decorative: everything it shows is said in the card's words.
// The sky takes the subject's colour (--sc on the card); the drawing is the same cream, with one amber touch.

const C = "#fff8e8", A = "#ffd166", D = "rgba(9, 22, 45, 0.55)";

const Window = ({ x, y, w = 9, h = 11, lit }) => <rect x={x} y={y} width={w} height={h} rx="1.5" fill={lit ? A : D} />;

const SCENES = {
  water: (
    <>
      <path d="M52 44h58a14 14 0 0 1 14 14v6h-16v-4a4 4 0 0 0-4-4H52z" fill={C} />
      <rect x="72" y="30" width="10" height="16" fill={C} /><rect x="62" y="26" width="30" height="7" rx="3.5" fill={A} />
      <path className="pa-drop" d="M116 68c4 6 6 9 6 12a6 6 0 0 1-12 0c0-3 2-6 6-12z" fill={C} />
      <path className="pa-wave" d="M-20 92q20-9 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0v20H-20z" fill={C} opacity="0.35" />
      <path d="M190 40h66v46h-66z" fill={C} /><path d="M184 42l39-22 39 22z" fill={C} />
      <Window x={202} y={52} lit /><Window x={218} y={52} /><Window x={234} y={52} lit /><Window x={218} y={70} w={11} h={16} />
    </>
  ),
  cpo: (
    <>
      <path d="M58 92V52l40-28 40 28v40z" fill={C} /><path d="M50 56l48-34 48 34" fill="none" stroke={C} strokeWidth="7" strokeLinecap="round" />
      <Window x={70} y={58} /><Window x={117} y={58} lit /><rect x="90" y="68" width="16" height="24" rx="2" fill={D} />
      <path d="M71 59l8 9M79 59l-8 9" stroke={C} strokeWidth="1.6" />
      <g className="pa-swing">
        <circle cx="216" cy="46" r="17" fill="none" stroke={A} strokeWidth="8" />
        <path d="M216 63v30M216 80h11M216 90h9" fill="none" stroke={A} strokeWidth="7" strokeLinecap="round" />
      </g>
    </>
  ),
  homes: (
    <>
      <path d="M34 92V58l24-16 24 16v34zM90 92V48l24-16 24 16v44zM146 92V62l22-15 22 15v30z" fill={C} />
      <Window x={45} y={62} lit /><Window x={62} y={62} /><Window x={101} y={54} /><Window x={118} y={54} lit /><Window x={101} y={72} lit /><Window x={118} y={72} /><Window x={157} y={68} /><Window x={171} y={68} lit />
      <path d="M232 92V20h6v72zM222 92h26" stroke={C} strokeWidth="3" fill={C} /><path d="M206 24h86M238 24l20-12 26 12" stroke={C} strokeWidth="3" fill="none" />
      <g className="pa-swing"><path d="M272 24v24" stroke={C} strokeWidth="1.5" /><path d="M258 62l14-13 14 13v14h-28z" fill={A} /></g>
    </>
  ),
  rail: (
    <>
      <path d="M0 90h320" stroke={C} strokeWidth="3" /><path d="M10 96h300" stroke={C} strokeWidth="6" strokeDasharray="4 12" opacity="0.55" />
      <path d="M38 82V44a12 12 0 0 1 12-12h116c26 0 46 22 54 40 3 6-1 10-7 10z" fill={C} />
      <Window x={52} y={42} w={20} h={16} /><Window x={80} y={42} w={20} h={16} lit /><Window x={108} y={42} w={20} h={16} />
      <path d="M140 42h24c11 2 21 9 28 17h-52z" fill={D} /><path d="M38 68h178" stroke={A} strokeWidth="5" />
      <circle cx="68" cy="84" r="6" fill={D} /><circle cx="180" cy="84" r="6" fill={D} />
      <g className="pa-swing"><path d="M238 28h44l14 16-14 16h-44z" fill={A} /><circle cx="281" cy="44" r="3" fill={D} /><text x="258" y="50" textAnchor="middle" fontSize="17" fontWeight="800" fill="#1c1a15">60p</text></g>
    </>
  ),
  buses: (
    <>
      <path d="M0 90h320" stroke={C} strokeWidth="3" />
      <g className="pa-ride">
        <rect x="56" y="30" width="150" height="50" rx="12" fill={C} />
        <Window x={66} y={40} w={22} h={18} lit /><Window x={94} y={40} w={22} h={18} /><Window x={122} y={40} w={22} h={18} lit /><Window x={150} y={40} w={18} h={18} /><rect x="176" y="40" width="20" height="36" rx="3" fill={D} />
        <path d="M56 66h114" stroke={A} strokeWidth="5" />
        <circle cx="88" cy="82" r="10" fill={D} stroke={C} strokeWidth="4" /><circle cx="170" cy="82" r="10" fill={D} stroke={C} strokeWidth="4" />
      </g>
      <path d="M258 90V36" stroke={C} strokeWidth="4" /><circle cx="258" cy="30" r="14" fill={A} /><path d="M250 30h16" stroke="#1c1a15" strokeWidth="3.5" />
    </>
  ),
  care: (
    <>
      <path d="M72 94V50l44-30 44 30v44z" fill={C} /><path d="M64 54l52-36 52 36" fill="none" stroke={C} strokeWidth="7" strokeLinecap="round" />
      <path className="pa-beat" d="M116 80c-22-13-22-33-9-33 5 0 8 3 9 6 1-3 4-6 9-6 13 0 13 20-9 33z" fill="#e2566b" />
      <g fill={A}><circle cx="208" cy="48" r="11" /><path d="M192 94V76a16 16 0 0 1 32 0v18z" /></g>
      <g fill={C}><circle cx="244" cy="60" r="10" /><path d="M230 94V84a14 14 0 0 1 28 0v10z" /></g>
    </>
  ),
  insurance: (
    <>
      <rect x="62" y="44" width="92" height="48" rx="9" fill={C} /><path d="M90 44v-9a7 7 0 0 1 7-7h22a7 7 0 0 1 7 7v9" fill="none" stroke={C} strokeWidth="6" /><path d="M62 64h92" stroke={D} strokeWidth="3" /><rect x="100" y="58" width="16" height="12" rx="3" fill={A} />
      <path d="M232 18l34 12v26c0 22-15 34-34 42-19-8-34-20-34-42V30z" fill={C} />
      <path className="pa-tick" d="M216 56l12 12 22-24" fill="none" stroke="#1f7a4d" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  phones: (
    <>
      <rect x="132" y="14" width="56" height="86" rx="11" fill={C} /><rect x="139" y="24" width="42" height="62" rx="3" fill={D} /><path d="M152 93h16" stroke={D} strokeWidth="3" strokeLinecap="round" />
      <circle cx="160" cy="55" r="34" fill="none" stroke="#e2566b" strokeWidth="8" /><path d="M136 31l48 48" stroke="#e2566b" strokeWidth="8" />
      <g fill={A}><circle cx="70" cy="50" r="12" /><path d="M54 94V78a16 16 0 0 1 32 0v16z" /></g>
      <g fill={C}><rect x="222" y="62" width="58" height="10" rx="2" /><rect x="228" y="74" width="50" height="10" rx="2" fill={A} /><rect x="218" y="86" width="66" height="10" rx="2" /></g>
    </>
  ),
  grid: (
    <>
      <path d="M70 96L94 20h12l24 76M78 70h44M84 50h32M70 96l52-26M130 96L78 70M78 70l38-20M122 70L84 50" fill="none" stroke={C} strokeWidth="3" />
      <path d="M58 30h84M66 44h68" stroke={C} strokeWidth="3" /><path className="pa-wire" d="M142 30q60 34 118 2t80 6" fill="none" stroke={A} strokeWidth="2.5" />
      <path d="M248 96l3-56h4l3 56z" fill={C} />
      <g className="pa-spin" style={{ transformOrigin: "253px 38px" }} fill={C}><path d="M253 38l-3-30 7 1z" /><path d="M253 38l28 12-4 6z" /><path d="M253 38l-26 16-3-6z" /><circle cx="253" cy="38" r="4" fill={A} /></g>
    </>
  ),
};

export default function PlanArt({ id }) {
  return (
    <svg className="nw-art" viewBox="0 0 320 104" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <circle cx="286" cy="20" r="44" fill="#fff" opacity="0.08" /><circle cx="30" cy="96" r="58" fill="#fff" opacity="0.07" />
      {SCENES[id] ?? SCENES.homes}
    </svg>
  );
}
