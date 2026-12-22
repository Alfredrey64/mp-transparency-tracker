/** @jsxImportSource react */

// A small drawn scene for each proposal on "In the news", so the cards can be told apart at a glance. Decorative: everything it shows is said in the card's words.
// Every scene stands on the same ground line, under the same sky in the subject's colour (--sc on the card), with cream shapes, one amber touch and ink for detail.
// The box is 320 by 120 and nothing is ever cut off: the sky, hills, ground, water, track and wires are drawn far past both sides, so they span a banner of any width.

const C = "#fff8e8", A = "#ffd166", D = "rgba(9, 22, 45, 0.6)", SHADE = "#e8ddc2", R = "#e2566b";

const Window = ({ x, y, w = 9, h = 11, lit }) => <rect x={x} y={y} width={w} height={h} rx="1.5" fill={lit ? A : D} />;

// a house `w` wide, standing on the ground line, with a pitched roof and a shaded side
function House({ x, w, h, roof = 18, children }) {
  return (
    <g>
      <path d={`M${x} 100V${100 - h}h${w}v${h}z`} fill={C} />
      <path d={`M${x + w - 10} 100V${100 - h}h10v${h}z`} fill={SHADE} />
      <path d={`M${x - 6} ${101 - h}L${x + w / 2} ${100 - h - roof}L${x + w + 6} ${101 - h}`} fill={C} stroke={C} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" />
      {children}
    </g>
  );
}
const Person = ({ x, r, h, fill }) => <g fill={fill}><circle cx={x} cy={100 - h - r - 2} r={r} /><path d={`M${x - r - 4} 100v${-(h - r - 4)}a${r + 4} ${r + 4} 0 0 1 ${2 * r + 8} 0v${h - r - 4}z`} /></g>;
// "60p" as lines rather than lettering, so it cannot shimmer when anything near it moves
const Fare = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`} fill="none" stroke="#1c1a15" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9.5 1C4.5 2.5 1 7 1 12a5.3 5.3 0 1 0 5.3-5.3c-2.2 0-4 1.200-5 2.800" />
    <ellipse cx="19.500" cy="9" rx="5.300" ry="8.300" />
    <path d="M30 6v17M30 9c1-2.200 2.800-3 4.600-3 3 0 5 2.400 5 5.600s-2 5.600-5 5.600c-1.800 0-3.600-.800-4.600-3" />
  </g>
);

const HILLS = "M-480 100V84q60-26 120-6t120-2q70-28 140 0t120-4q60-22 130 2t130-6q70-24 160 4t200-10v38z";
const WAVES = (y) => `M-480 ${y}q20-8 40 0${"t40 0".repeat(31)}V130H-480z`;

const SCENES = {
  water: (
    <>
      <path d="M-480 44H62v13H-480z" fill={C} /><rect x="30" y="40" width="9" height="21" rx="2" fill={SHADE} />
      <path d="M58 44h30a16 16 0 0 1 16 16v8H90v-6a5 5 0 0 0-5-5H58z" fill={C} />
      <rect x="69" y="30" width="7" height="15" fill={C} /><rect x="57" y="26" width="31" height="7" rx="3.500" fill={A} />
      <path className="pa-drop" d="M97 72c4 6 6 9 6 12a6 6 0 0 1-12 0c0-3 2-6 6-12z" fill={C} />
      <House x={212} w={64} h={46} roof={22}><Window x={221} y={62} lit /><Window x={237} y={62} /><Window x={253} y={62} lit /><Window x={237} y={80} w={11} h={20} /></House>
      <path className="pa-wave" d={WAVES(101)} fill={C} opacity="0.3" />
      <path className="pa-wave pa-wave2" d={WAVES(108)} fill={C} opacity="0.55" />
    </>
  ),
  cpo: (
    <>
      <House x={62} w={76} h={46} roof={26}>
        <Window x={72} y={62} /><Window x={117} y={62} lit /><rect x="93" y="74" width="16" height="26" rx="2" fill={D} />
        <path d="M72 62l9 11M81 62l-9 11" stroke={C} strokeWidth="1.800" />
        <path d="M128 76l-5 7 6 5-4 9" fill="none" stroke={D} strokeWidth="1.600" />
      </House>
      <path d="M156 60h32m-9-9l10 9-10 9" fill="none" stroke={C} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" opacity="0.7" />
      <g className="pa-swing">
        <circle cx="230" cy="44" r="17" fill="none" stroke={A} strokeWidth="8" />
        <path d="M230 61v33M230 80h11M230 91h9" fill="none" stroke={A} strokeWidth="7" strokeLinecap="round" />
      </g>
    </>
  ),
  homes: (
    <>
      <House x={32} w={46} h={32} roof={16}><Window x={40} y={76} lit /><Window x={59} y={76} /></House>
      <House x={94} w={46} h={46} roof={16}><Window x={102} y={62} /><Window x={121} y={62} lit /><Window x={102} y={80} lit /><Window x={121} y={80} /></House>
      <House x={156} w={42} h={28} roof={16}><Window x={164} y={79} /><Window x={181} y={79} lit /></House>
      <path d="M232 100V20h7v80zM222 100h27" fill={C} stroke={C} strokeWidth="3" /><path d="M214 26h86M239 26l18-13 30 13" stroke={C} strokeWidth="3" fill="none" />
      <g className="pa-swing"><path d="M276 26v26" stroke={C} strokeWidth="1.500" /><path d="M262 65l14-13 14 13v15h-28z" fill={A} /><Window x={272} y={68} w={8} h={12} /></g>
    </>
  ),
  rail: (
    <>
      <path d="M-480 100H800" stroke={C} strokeWidth="3" /><path className="pa-track" d="M-480 106H800" stroke={C} strokeWidth="6" strokeDasharray="4 12" opacity="0.5" />
      <path d="M2 56h26M10 70h18M0 84h24" stroke={C} strokeWidth="3" strokeLinecap="round" opacity="0.5" />
      <path d="M40 92V54a12 12 0 0 1 12-12h106c28 0 48 22 56 40 3 6-1 10-7 10z" fill={C} />
      <Window x={52} y={52} w={20} h={16} /><Window x={79} y={52} w={20} h={16} lit /><Window x={106} y={52} w={20} h={16} />
      <path d="M136 52h22c12 2 22 9 30 18h-52z" fill={D} /><path d="M40 78h170" stroke={A} strokeWidth="5" />
      <circle cx="70" cy="94" r="6" fill={D} /><circle cx="90" cy="94" r="6" fill={D} /><circle cx="162" cy="94" r="6" fill={D} /><circle cx="182" cy="94" r="6" fill={D} />
      <path d="M256 100V62" stroke={C} strokeWidth="5" />
      <rect x="226" y="30" width="62" height="36" rx="7" fill={A} stroke={C} strokeWidth="3" /><Fare x={237} y={37} />
    </>
  ),
  buses: (
    <>
      <path d="M-480 100H800" stroke={C} strokeWidth="3" /><path className="pa-track" d="M-480 110H800" stroke={C} strokeWidth="3" strokeDasharray="18 14" opacity="0.55" />
      <g className="pa-ride">
        <rect x="54" y="36" width="154" height="56" rx="13" fill={C} />
        <Window x={64} y={46} w={22} h={20} lit /><Window x={92} y={46} w={22} h={20} /><Window x={120} y={46} w={22} h={20} lit /><Window x={148} y={46} w={18} h={20} /><rect x="176" y="46" width="22" height="42" rx="3" fill={D} />
        <path d="M54 76h116" stroke={A} strokeWidth="5" />
        <circle cx="88" cy="92" r="10" fill="#26314d" stroke={C} strokeWidth="4" /><circle cx="170" cy="92" r="10" fill="#26314d" stroke={C} strokeWidth="4" />
      </g>
      <path d="M252 100V46" stroke={C} strokeWidth="4" /><circle cx="252" cy="36" r="15" fill={A} stroke={C} strokeWidth="3" /><path d="M244 36h16" stroke="#1c1a15" strokeWidth="4" />
      <Person x={278} r={7} h={30} fill={C} />
    </>
  ),
  care: (
    <>
      <House x={68} w={92} h={50} roof={28}>
        <path className="pa-beat" d="M114 90c-22-13-22-33-9-33 5 0 8 3 9 6 1-3 4-6 9-6 13 0 13 20-9 33z" fill={R} />
      </House>
      <Person x={208} r={11} h={36} fill={A} />
      <Person x={244} r={10} h={28} fill={C} />
      <path d="M262 100V80q0-8 8-8" fill="none" stroke={C} strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  insurance: (
    <>
      <path d="M92 50v-10a7 7 0 0 1 7-7h22a7 7 0 0 1 7 7v10" fill="none" stroke={C} strokeWidth="6" />
      <rect x="62" y="50" width="96" height="50" rx="9" fill={C} /><path d="M62 72h96" stroke={D} strokeWidth="3" /><rect x="101" y="65" width="18" height="14" rx="3" fill={A} />
      <path d="M232 22l34 12v24c0 22-15 34-34 42-19-8-34-20-34-42V34z" fill={C} />
      <path d="M232 22l34 12v24c0 22-15 34-34 42z" fill={SHADE} />
      <path className="pa-tick" d="M216 60l12 12 22-24" fill="none" stroke="#1f7a4d" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  phones: (
    <>
      <Person x={70} r={12} h={32} fill={A} />
      <rect x="132" y="18" width="54" height="82" rx="11" fill={C} /><rect x="139" y="28" width="40" height="58" rx="3" fill={D} /><path d="M151 93h16" stroke={D} strokeWidth="3" strokeLinecap="round" />
      <circle cx="159" cy="57" r="33" fill="none" stroke={R} strokeWidth="8" /><path d="M136 34l46 46" stroke={R} strokeWidth="8" />
      <rect x="222" y="72" width="60" height="9" rx="2" fill={C} /><rect x="228" y="81" width="52" height="10" rx="2" fill={A} /><rect x="218" y="91" width="68" height="9" rx="2" fill={C} />
    </>
  ),
  grid: (
    <>
      <path d="M70 100L94 22h12l24 78M78 73h44M84 52h32M70 100l52-27M130 100L78 73M78 73l38-21M122 73L84 52" fill="none" stroke={C} strokeWidth="3" />
      <path d="M58 32h84M66 46h68" stroke={C} strokeWidth="3" />
      <path className="pa-wire" d="M-480 40Q-200 70 58 32M142 32q60 34 118 2t150 12q100 16 400-14" fill="none" stroke={A} strokeWidth="2.500" />
      <path d="M248 100l3-58h4l3 58z" fill={C} />
      <g className="pa-spin" style={{ transformOrigin: "253px 40px" }} fill={C}><path d="M253 40l-3-30 7 1z" /><path d="M253 40l28 12-4 6z" /><path d="M253 40l-26 16-3-6z" /><circle cx="253" cy="40" r="4" fill={A} /></g>
    </>
  ),
};

export default function PlanArt({ id }) {
  return (
    <svg className="nw-art" viewBox="0 0 320 120" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">
      <circle cx="292" cy="22" r="40" fill="#fff" opacity="0.07" /><circle cx="292" cy="22" r="22" fill="#fff" opacity="0.08" />
      <path d={HILLS} fill="#fff" opacity="0.1" />
      <path d="M-480 100H800v40H-480z" fill="rgba(9, 22, 45, 0.3)" />
      {SCENES[id] ?? SCENES.homes}
    </svg>
  );
}
