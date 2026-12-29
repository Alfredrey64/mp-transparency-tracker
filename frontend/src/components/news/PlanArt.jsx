/** @jsxImportSource react */
import { useId } from "react";
import "./planart.css";

// A drawn scene for each proposal on "In the news", so the cards can be told apart at a glance. Decorative: everything it shows is said in the card's words.
// Every scene is built the same way: a lit sky in the subject's colour (--sc on the card), two ranges of hills, drifting cloud, a ground line at 112, and shaded shapes
// lit from the left, each with a soft shadow. The box is 320 by 130; sky, hills, ground, water and wires run far past both sides, so they fill a banner of any width.
// Nothing moves but position and fade, and the one piece of lettering stands still, so it cannot shimmer.

const INK = "#1a2744", AMBER = "#ffd166", AMBER_DEEP = "#e9a63a", CREAM = "#fff8e8", ROSE = "#e2566b", LEAF = "#7fc99a", LEAF_DEEP = "#4f9f73";

// shadow on the ground under anything standing on it
const Shadow = ({ x, w, y = 113 }) => <ellipse cx={x} cy={y} rx={w / 2} ry="3.2" fill="rgba(9, 22, 45, 0.3)" />;

const Cloud = ({ x, y, s = 1, slow }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g className={slow ? "pa-cloud pa-cloud-slow" : "pa-cloud"} fill="#fff" opacity="0.2">
      <path d="M0 14a9 9 0 0 1 9-9 8 8 0 0 1 3 .6A13 13 0 0 1 36 9a7.5 7.5 0 0 1 9 7.300c0 1-.800 1.700-1.800 1.700H3C1.300 18 0 16.200 0 14z" />
    </g>
  </g>
);

function Window({ g, x, y, w = 10, h = 12, lit }) {
  return (
    <g>
      <rect x={x - 1.4} y={y - 1.4} width={w + 2.8} height={h + 2.8} rx="2.2" fill={CREAM} />
      <rect x={x} y={y} width={w} height={h} rx="1.2" fill={`url(#${g}-${lit ? "warm" : "glass"})`} />
      <path d={`M${x + w / 2} ${y}v${h}M${x} ${y + h * 0.46}h${w}`} stroke={CREAM} strokeWidth="1" />
      {!lit && <path d={`M${x + 1.5} ${y + h * 0.4}L${x + w * 0.4} ${y + 1.5}`} stroke="#fff" strokeWidth="1.1" opacity="0.45" strokeLinecap="round" />}
      <rect x={x - 2.4} y={y + h + 0.8} width={w + 4.8} height="2" rx="1" fill="#d9ccad" />
    </g>
  );
}

// a house `w` wide on the ground line: shaded walls, a tiled roof with eaves and a chimney
function House({ g, x, w, h, roof = 22, tone = "slate", chimney = true, children }) {
  const top = 112 - h;
  return (
    <g>
      <Shadow x={x + w / 2} w={w + 22} />
      {chimney && <g><rect x={x + w * 0.7} y={top - roof * 0.82} width="8" height={roof * 0.75} fill={`url(#${g}-wall)`} /><rect x={x + w * 0.7 - 1.5} y={top - roof * 0.82 - 3} width="11" height="3.500" rx="1" fill="#c9bb99" /></g>}
      <rect x={x} y={top} width={w} height={h} fill={`url(#${g}-wall)`} />
      <rect x={x} y={top} width={w} height="4" fill="rgba(9, 22, 45, 0.14)" />
      <path d={`M${x - 7} ${top + 2}L${x + w / 2} ${top - roof}L${x + w + 7} ${top + 2}z`} fill={`url(#${g}-${tone})`} stroke={`url(#${g}-${tone})`} strokeWidth="3" strokeLinejoin="round" />
      <path d={`M${x - 3} ${top - 1}L${x + w / 2} ${top - roof + 1}`} stroke="#fff" strokeWidth="1.4" opacity="0.4" strokeLinecap="round" />
      <path d={`M${x + w * 0.22} ${top - roof * 0.34}h${w * 0.56}M${x + w * 0.36} ${top - roof * 0.62}h${w * 0.28}`} stroke="#fff" strokeWidth="0.8" opacity="0.22" />
      <rect x={x} y="108" width={w} height="4" fill="#cdbf9d" />
      {children}
    </g>
  );
}

const Door = ({ x, h = 22, w = 13, fill = INK }) => (
  <g>
    <path d={`M${x} 112v-${h - w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0v${h - w / 2}z`} fill={fill} />
    <circle cx={x + w - 3.2} cy={112 - h * 0.42} r="1.2" fill={AMBER} />
    <rect x={x - 2.5} y="110.500" width={w + 5} height="2.500" rx="1" fill="#b9a982" />
  </g>
);

const Tree = ({ x, s = 1 }) => (
  <g transform={`translate(${x} 112) scale(${s})`}>
    <ellipse cx="0" cy="1" rx="13" ry="2.800" fill="rgba(9, 22, 45, 0.28)" />
    <path d="M-1.8 0l.6-16h2.400l.600 16z" fill="#8a6a4a" />
    <circle cx="0" cy="-25" r="12" fill={LEAF_DEEP} /><circle cx="-6" cy="-20" r="8" fill={LEAF_DEEP} /><circle cx="6" cy="-19" r="7.500" fill={LEAF_DEEP} />
    <circle cx="-3" cy="-28" r="8" fill={LEAF} /><circle cx="-7" cy="-22" r="4.500" fill={LEAF} />
  </g>
);

const Bush = ({ x, s = 1 }) => (
  <g transform={`translate(${x} 112) scale(${s})`}><path d="M-13 1a7 7 0 0 1 5-11 9 9 0 0 1 16 0 7 7 0 0 1 5 11z" fill={LEAF_DEEP} /><path d="M-9-3a6 6 0 0 1 4-6 7 7 0 0 1 8-3 8 8 0 0 0-6 9z" fill={LEAF} /></g>
);

// a person standing at x: hair, face, a coat shaded on one side, and legs
function Person({ x, h = 40, coat, hair = "#4a3426", skin = "#f4c7a1", children }) {
  const k = h / 40;
  return (
    <g transform={`translate(${x} 112) scale(${k})`}>
      <ellipse cx="0" cy="1" rx="11" ry="2.600" fill="rgba(9, 22, 45, 0.3)" />
      <path d="M-5 0v-13h4V0zM1 0v-13h4V0z" fill="#26345a" />
      <path d="M-8.500-11v-9a8.500 9 0 0 1 17 0v9z" fill={coat} />
      <path d="M1-28.800a8.500 9 0 0 1 7.500 8.800v9H1z" fill="rgba(9, 22, 45, 0.14)" />
      <circle cx="0" cy="-35" r="6.200" fill={skin} />
      <path d="M-6.400-35a6.400 6.600 0 0 1 12.800-1c-3 0-7.500-1-9.500-3.200-.800 2-1.800 3.600-3.300 4.200z" fill={hair} />
      {children}
    </g>
  );
}

const Sparkle = ({ x, y, s = 1, late }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path className={late ? "pa-spark pa-late" : "pa-spark"} d="M0-6l1.500 4.500L6 0 1.500 1.500 0 6-1.500 1.500-6 0-1.500-1.500z" fill="#fff" /></g>
);

const Turbine = ({ x, y, s = 1, fast }) => (
  <g>
    <path d={`M${x - 2.6 * s} 112L${x - 1.1 * s} ${y}h${2.2 * s}L${x + 2.6 * s} 112z`} fill={CREAM} />
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className={fast ? "pa-spin pa-spin-fast" : "pa-spin"} fill={CREAM}>
        {[0, 120, 240].map((a) => <path key={a} transform={`rotate(${a})`} d="M-1.800 0C-3.500-9-2-20 0-28c1.500 8 3 19 1.800 28z" />)}
      </g>
      <circle r="3.400" fill={AMBER} /><circle r="1.300" fill={INK} />
    </g>
  </g>
);

const WAVE = (y) => `M-480 ${y}q20-7 40 0${"t40 0".repeat(31)}V140H-480z`;

const SCENES = {
  // water companies: a water tower on the hill, a tap running into the reservoir, and a home at the other end
  water: (g) => (
    <>
      <g>
        <Shadow x={38} w={52} />
        <path d="M24 112l6-44M52 112l-6-44M28 92l19-14M48 92L29 78" stroke="#d9ccad" strokeWidth="3" strokeLinecap="round" />
        <rect x="18" y="44" width="40" height="28" rx="7" fill={`url(#${g}-wall)`} />
        <path d="M18 51q20-16 40 0z" fill={`url(#${g}-slate)`} />
        <path d="M38 36v8M20 58h36" stroke="#cdbf9d" strokeWidth="1.6" />
        <path d="M38 54c3 4.500 4.500 6.500 4.500 8.800a4.500 4.500 0 0 1-9 0c0-2.300 1.500-4.300 4.500-8.800z" fill="#5fb4e8" />
      </g>
      <Tree x={76} s={0.75} />
      <path d="M58 61h70a11 11 0 0 1 11 11v5" fill="none" stroke={`url(#${g}-metal)`} strokeWidth="10" />
      <rect x="132" y="75" width="14" height="6" rx="1.5" fill="#c9bb99" />
      <rect x="100" y="54" width="7" height="14" rx="1.5" fill="#c9bb99" /><rect x="112" y="46" width="6" height="12" fill={`url(#${g}-metal)`} /><rect x="102" y="41" width="26" height="7" rx="3.500" fill={AMBER} /><circle cx="115" cy="44.500" r="2.200" fill={AMBER_DEEP} />
      <path className="pa-drop" d="M139 84c3 4.500 4.500 6.800 4.500 9a4.500 4.500 0 0 1-9 0c0-2.200 1.500-4.500 4.500-9z" fill="#bfe6ff" />
      <path className="pa-drop pa-late" d="M139 84c3 4.500 4.500 6.800 4.500 9a4.500 4.500 0 0 1-9 0c0-2.200 1.500-4.500 4.500-9z" fill="#bfe6ff" />
      <g opacity="0.55"><path className="pa-wave" d={WAVE(107)} fill="#bfe6ff" /></g>
      <path className="pa-wave pa-wave2" d={WAVE(115)} fill="#5fb4e8" opacity="0.75" />
      <ellipse className="pa-ripple" cx="139" cy="110" rx="12" ry="3" fill="none" stroke="#fff" strokeWidth="1.400" />
      <path d="M186 140c6-22 16-28 34-28H800v28z" fill={LEAF_DEEP} />
      <path d="M192 124c6-9 14-12 28-12H800" fill="none" stroke={LEAF} strokeWidth="2.400" />
      <House g={g} x={222} w={62} h={46} roof={24} tone="teal"><Window g={g} x={231} y={74} lit /><Window g={g} x={265} y={74} /><Door x={247} /></House>
      <Bush x={298} /><Bush x={208} s={0.7} />
    </>
  ),
  // compulsory purchase: the run-down home, the council's key, and the same home put right
  cpo: (g) => (
    <>
      <House g={g} x={34} w={70} h={48} roof={26} tone="worn">
        <Window g={g} x={43} y={74} />
        <path d="M42 74l12 12M54 74L42 86" stroke="#b08a5a" strokeWidth="3" strokeLinecap="round" />
        <Window g={g} x={83} y={74} />
        <path d="M83 79h12" stroke="#b08a5a" strokeWidth="3" />
        <Door x={62} fill="#5b4a3a" />
        <path d="M92 64l-4 7 5 4-3 8M38 66l5 5-2 6" fill="none" stroke="#8c7b5c" strokeWidth="1.400" strokeLinecap="round" />
        <path d="M58 46l8-2 2 7-8 2z" fill="#8c7b5c" />
      </House>
      <path d="M20 112q3-10 6 0 2-7 5 0M108 112q3-9 6 0 2-6 4 0" fill="none" stroke={LEAF_DEEP} strokeWidth="2.200" strokeLinecap="round" />
      <circle cx="160" cy="66" r="30" fill={`url(#${g}-glow)`} />
      <g transform="translate(160 62)">
        <g className="pa-float">
          <circle cx="-13" cy="0" r="10" fill="none" stroke={`url(#${g}-gold)`} strokeWidth="7" />
          <path d="M-3 0h27M16 0v10M24 0v8" fill="none" stroke={`url(#${g}-gold)`} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </g>
      <path d="M134 94h48m-9-8l10 8-10 8" fill="none" stroke={CREAM} strokeWidth="4.500" strokeLinecap="round" strokeLinejoin="round" opacity="0.85" />
      <House g={g} x={214} w={70} h={48} roof={26} tone="teal"><Window g={g} x={223} y={74} lit /><Window g={g} x={263} y={74} lit /><Door x={242} fill="#2c7a5b" /></House>
      <Bush x={204} s={0.8} /><Bush x={296} s={0.8} />
      <circle cx="224" cy="108" r="2.400" fill={ROSE} /><circle cx="231" cy="107" r="2.400" fill={AMBER} /><circle cx="266" cy="108" r="2.400" fill={AMBER} /><circle cx="273" cy="107" r="2.400" fill={ROSE} />
      <Sparkle x={292} y={40} /><Sparkle x={206} y={56} s={0.7} late />
    </>
  ),
  // the housing fund: new homes going up, the crane lowering the next roof into place
  homes: (g) => (
    <>
      <House g={g} x={20} w={50} h={36} roof={20} tone="clay"><Window g={g} x={28} y={84} lit /><Door x={48} h={20} w={12} /></House>
      <House g={g} x={86} w={52} h={56} roof={22} tone="slate"><Window g={g} x={95} y={64} /><Window g={g} x={119} y={64} lit /><Window g={g} x={95} y={88} lit /><Door x={118} h={20} w={12} /></House>
      <Tree x={153} s={0.85} />
      <g>
        <Shadow x={196} w={66} />
        <rect x="170" y="80" width="52" height="32" fill={`url(#${g}-wall)`} />
        <Window g={g} x={179} y={88} /><Window g={g} x={203} y={88} />
        <path d="M164 112V66M228 112V66M164 80h64M164 96h64M164 80l12-14M228 80l-12-14" stroke="#c9bb99" strokeWidth="2" opacity="0.9" />
      </g>
      <path d="M262 112V14M272 112V14M262 30l10 14-10 14 10 14-10 14 10 14-10 12" stroke={AMBER} strokeWidth="2.400" fill="none" strokeLinejoin="round" />
      <path d="M180 14h122M267 2v12M267 2L196 14M267 2l33 12" stroke={AMBER} strokeWidth="2.400" fill="none" strokeLinecap="round" />
      <rect x="284" y="14" width="18" height="12" rx="2" fill={AMBER_DEEP} />
      <rect x="254" y="110" width="26" height="4" rx="1.5" fill="#c9bb99" />
      <g transform="translate(196 16)">
        <g className="pa-sway">
          <path d="M0 0v24M0 24l-20 16M0 24l20 16" stroke={CREAM} strokeWidth="1.300" fill="none" />
          <path d="M-28 52L0 32l28 20z" fill={`url(#${g}-clay)`} stroke={`url(#${g}-clay)`} strokeWidth="3" strokeLinejoin="round" />
        </g>
        <rect x="-5" y="-4" width="10" height="6" rx="2" fill={CREAM} />
      </g>
      <g fill="#c9744f"><rect x="236" y="106" width="11" height="6" rx="1" /><rect x="248" y="106" width="11" height="6" rx="1" /><rect x="242" y="99" width="11" height="6" rx="1" /></g>
      <Bush x={304} />
    </>
  ),
  // rail fares: a streamlined train at the platform, and the ticket
  rail: (g) => (
    <>
      <path d="M-480 34H800" stroke="#fff" strokeWidth="1" opacity="0.35" />
      <path d="M14 112V24M14 30l26 4M14 46l26-12M234 112V24M234 30l-26 4M234 46l-26-12" stroke="#fff" strokeWidth="1.600" fill="none" strokeLinecap="round" opacity="0.28" />
      <rect x="-480" y="108" width="1280" height="3" fill={CREAM} />
      <path d={`M-480 113${"h6v4h-6zm16 0".repeat(80)}`} fill="#fff" opacity="0.35" />
      <g className="pa-lines" stroke="#fff" strokeWidth="2.600" strokeLinecap="round"><path d="M2 62h24M12 78h16M0 94h22" /></g>
      <g className="pa-glide">
        <Shadow x={134} w={200} y={108} />
        <path d="M34 101V62a14 14 0 0 1 14-14h116c26 0 52 16 68 40 7 7 4 13-6 13z" fill={`url(#${g}-body)`} />
        <path d="M34 92h200c1 4-1 9-8 9H34z" fill={`url(#${g}-slate)`} />
        <path d="M34 86h196" stroke={AMBER} strokeWidth="4.500" />
        <path d="M158 55h10c16 1 33 11 46 24h-56z" fill={`url(#${g}-glass)`} />
        <path d="M164 59l18 16" stroke="#fff" strokeWidth="2" opacity="0.4" strokeLinecap="round" />
        {[44, 72, 100, 128].map((x, i) => <Window key={x} g={g} x={x} y={60} w={20} h={16} lit={i % 2 === 1} />)}
        <path d="M58 48l8-12h16l-8 12M72 36l-4-6h16" stroke={CREAM} strokeWidth="2" fill="none" strokeLinejoin="round" />
        {[58, 80, 178, 200].map((x) => <g key={x}><circle cx={x} cy="103" r="6.500" fill={INK} /><circle cx={x} cy="103" r="2.600" fill="#cfd8ea" /></g>)}
      </g>
      {/* the fare sign stands still, so its lettering can be real type */}
      <g transform="translate(242 28)">
        <Shadow x={34} w={44} y={84} />
        <path d="M31.500 46h5v38h-5z" fill="#d9ccad" />
        <path d="M9 0h50a9 9 0 0 1 9 9v9a7.500 7.500 0 0 0 0 15v8a9 9 0 0 1-9 9H9a9 9 0 0 1-9-9v-8a7.500 7.500 0 0 0 0-15V9a9 9 0 0 1 9-9z" fill={`url(#${g}-gold)`} stroke={CREAM} strokeWidth="2.400" />
        <text className="pa-fare" x="34" y="29" textAnchor="middle" fill={INK}>60p</text>
        <text className="pa-per" x="34" y="42" textAnchor="middle" fill={INK}>a mile</text>
      </g>
    </>
  ),
  // free bus travel: the bus pulling in to where two young people are waiting
  buses: (g) => (
    <>
      <rect x="-480" y="112" width="1280" height="18" fill="rgba(9, 22, 45, 0.3)" />
      <path d={`M-478 121${"h18m16 0".repeat(38)}`} stroke={CREAM} strokeWidth="2.200" opacity="0.5" fill="none" />
      <Tree x={20} s={0.9} />
      <g className="pa-glide">
        <Shadow x={118} w={164} />
        <rect x="42" y="42" width="154" height="63" rx="14" fill={`url(#${g}-body)`} />
        <path d="M42 86h154v5a14 14 0 0 1-14 14H56a14 14 0 0 1-14-14z" fill={`url(#${g}-teal)`} />
        <rect x="62" y="35" width="104" height="10" rx="4" fill="#d9ccad" />
        <rect x="150" y="48" width="38" height="9" rx="2.500" fill={INK} /><path d="M155 52.500h9m4 0h15" stroke={AMBER} strokeWidth="2.600" strokeLinecap="round" />
        {[52, 78, 104].map((x, i) => (
          <g key={x}>
            <Window g={g} x={x} y={58} w={20} h={21} lit={i !== 1} />
            {i !== 1 && <g fill={INK} opacity="0.75"><circle cx={x + 10} cy="70" r="4" /><path d={`M${x + 3} 79a7 6 0 0 1 14 0z`} /></g>}
          </g>
        ))}
        <rect x="132" y="58" width="13" height="42" rx="2" fill={`url(#${g}-glass)`} /><rect x="147" y="58" width="13" height="42" rx="2" fill={`url(#${g}-glass)`} />
        <path d="M168 60h20a4 4 0 0 1 4 4v18h-24z" fill={`url(#${g}-glass)`} /><path d="M173 64l11 11" stroke="#fff" strokeWidth="2" opacity="0.35" strokeLinecap="round" />
        <circle cx="193" cy="92" r="3" fill={AMBER} />
        {[72, 172].map((x) => <g key={x}><circle cx={x} cy="105" r="12.500" fill={INK} /><circle cx={x} cy="105" r="6" fill="#cfd8ea" /><circle cx={x} cy="105" r="2.200" fill={INK} /></g>)}
      </g>
      <g>
        <path d="M214 112V52h64v60" fill="rgba(255, 255, 255, 0.12)" stroke={CREAM} strokeWidth="2.400" strokeLinejoin="round" />
        <path d="M208 52h76l-4-8h-68z" fill={`url(#${g}-slate)`} />
        <path d="M220 96h30" stroke="#d9ccad" strokeWidth="3" strokeLinecap="round" />
      </g>
      <Person x={240} h={42} coat={AMBER}><rect x="6" y="-27" width="6" height="13" rx="3" fill={ROSE} /></Person>
      <Person x={262} h={38} coat="#5fb4e8" hair="#201a16" skin="#c68a62" />
      <path d="M298 112V48" stroke={CREAM} strokeWidth="3" />
      <rect x="286" y="28" width="24" height="24" rx="7" fill={AMBER} stroke={CREAM} strokeWidth="2.400" />
      <rect x="291" y="33" width="14" height="13" rx="2.500" fill={INK} /><path d="M293 36h10v4h-10z" fill={AMBER} /><path d="M293.500 46v2.500M302.500 46v2.500" stroke={INK} strokeWidth="2.400" strokeLinecap="round" />
    </>
  ),
  // support at home: a carer and an older neighbour outside a lit house
  care: (g) => (
    <>
      <Tree x={28} s={1.05} />
      <House g={g} x={62} w={96} h={54} roof={30} tone="clay">
        <Window g={g} x={72} y={68} w={17} h={17} lit /><Window g={g} x={131} y={68} w={17} h={17} lit />
        <Door x={102} h={30} w={17} fill="#2c4a7a" />
        <path d="M96 79h29" stroke="#cdbf9d" strokeWidth="3" strokeLinecap="round" />
        <path d="M72 89h17M131 89h17" stroke={LEAF_DEEP} strokeWidth="4" strokeLinecap="round" />
        <circle cx="76" cy="87" r="2" fill={ROSE} /><circle cx="84" cy="87" r="2" fill={AMBER} /><circle cx="136" cy="87" r="2" fill={AMBER} /><circle cx="144" cy="87" r="2" fill={ROSE} />
      </House>
      <g transform="translate(208 36)">
        <circle r="24" fill={`url(#${g}-glow)`} />
        <path className="pa-beat" d="M0 13c-19-11-19-28-8-28 4.500 0 7 2.500 8 5 1-2.500 3.500-5 8-5 11 0 11 17-8 28z" fill={CREAM} />
        <path d="M-9-3h4l3-6 4 12 3-6h4" fill="none" stroke={ROSE} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <Person x={212} h={52} coat="#35a3a0" hair="#3a2a1f" skin="#c68a62">
        <path d="M6-25q9 3 11 8" stroke="#35a3a0" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M-3-22h6M0-25v6" stroke="#fff" strokeWidth="2" />
      </Person>
      <Person x={242} h={47} coat={AMBER} hair="#e9e6df">
        <circle cx="-2.400" cy="-35" r="2" fill="none" stroke={INK} strokeWidth="0.800" /><circle cx="3" cy="-35" r="2" fill="none" stroke={INK} strokeWidth="0.800" />
        <path d="M13 0v-19q0-4 4-4" fill="none" stroke="#8a6a4a" strokeWidth="2.400" strokeLinecap="round" />
      </Person>
      <Bush x={276} /><Bush x={298} s={0.7} />
      <circle cx="180" cy="108" r="2.400" fill={ROSE} /><circle cx="186" cy="110" r="2" fill={AMBER} />
    </>
  ),
  // employment insurance: the work, the payments that replace it for a while, and the cover
  insurance: (g) => (
    <>
      <g>
        <Shadow x={78} w={100} />
        <path d="M62 64v-9a8 8 0 0 1 8-8h18a8 8 0 0 1 8 8v9" fill="none" stroke={`url(#${g}-gold)`} strokeWidth="5.500" />
        <rect x="34" y="62" width="90" height="50" rx="9" fill={`url(#${g}-body)`} />
        <path d="M34 71v13q45 14 90 0V71a9 9 0 0 0-9-9H43a9 9 0 0 0-9 9z" fill="#e8ddc2" />
        <rect x="71" y="82" width="16" height="13" rx="3" fill={`url(#${g}-gold)`} /><circle cx="79" cy="88.500" r="2" fill={INK} />
        <path d="M46 62v50M112 62v50" stroke="rgba(9, 22, 45, 0.12)" strokeWidth="3" />
      </g>
      {[[146, 4], [170, 7], [194, 3]].map(([x, n], i) => (
        <g key={x}>
          <Shadow x={x + 9} w={26} />
          {Array.from({ length: n }, (_, k) => <g key={k} className="pa-coin" style={{ "--d": `${i * 0.12 + k * 0.07}s` }}><rect x={x} y={106 - k * 6} width="18" height="6" rx="3" fill={`url(#${g}-gold)`} /><path d={`M${x + 3} ${108 - k * 6}h12`} stroke="#fff" strokeWidth="0.900" opacity="0.6" /></g>)}
        </g>
      ))}
      <g transform="translate(258 24)">
        <Shadow x={0} w={52} y={90} />
        <path d="M0 0l30 11v22c0 21-13 32-30 40-17-8-30-19-30-40V11z" fill={`url(#${g}-body)`} />
        <path d="M0 0l30 11v22c0 21-13 32-30 40z" fill="rgba(9, 22, 45, 0.1)" />
        <path d="M0 7l23 8.500V33c0 16-9 25-23 32-14-7-23-16-23-32V15.500z" fill="none" stroke="#1f7a4d" strokeWidth="1.400" opacity="0.5" />
        <path className="pa-tick" d="M-13 35l10 10 18-21" fill="none" stroke="#1f7a4d" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" pathLength="1" />
      </g>
      <Sparkle x={220} y={34} /><Sparkle x={140} y={46} s={0.7} late />
    </>
  ),
  // no smartphones in primary school: the phone put off limits, with books and play instead
  phones: (g) => (
    <>
      <Person x={52} h={54} coat="#5fb4e8" hair="#5a3a22"><rect x="-14" y="-28" width="6" height="14" rx="3" fill={ROSE} /></Person>
      <g transform="translate(88 100)"><ellipse cx="0" cy="13" rx="11" ry="2.600" fill="rgba(9, 22, 45, 0.3)" /><g className="pa-hop"><circle r="11" fill={CREAM} /><path d="M-11 0q11 7 22 0M0-11q-7 11 0 22" stroke={ROSE} strokeWidth="1.600" fill="none" /></g></g>
      <g transform="translate(160 20)">
        <Shadow x={0} w={66} y={93} />
        <rect x="-25" y="0" width="50" height="90" rx="11" fill={`url(#${g}-body)`} />
        <rect x="-19" y="9" width="38" height="68" rx="4" fill={`url(#${g}-glass)`} />
        <path d="M-6 4.500h12M-7 83.500h14" stroke="#b9a982" strokeWidth="2.400" strokeLinecap="round" />
        {[[AMBER, -14, 16], ["#5fb4e8", -3, 16], [LEAF, 8, 16], [ROSE, -14, 28], [CREAM, -3, 28], [AMBER, 8, 28], [LEAF, -14, 40], ["#5fb4e8", -3, 40]].map(([c, x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width="7" height="7" rx="2" fill={c} opacity="0.8" />)}
      </g>
      <g transform="translate(160 63)">
        <g className="pa-ban">
          <circle r="37" fill="none" stroke="#fff" strokeWidth="11" /><path d="M-25.500-25.500l51 51" stroke="#fff" strokeWidth="11" />
          <circle r="37" fill="none" stroke={ROSE} strokeWidth="7" /><path d="M-25.500-25.500l51 51" stroke={ROSE} strokeWidth="7" />
        </g>
      </g>
      <g>
        <Shadow x={252} w={82} />
        <rect x="222" y="101" width="62" height="11" rx="2" fill="#35a3a0" /><path d="M228 101v11M278 104h4v5h-4" stroke={CREAM} strokeWidth="1.400" fill="none" />
        <rect x="228" y="90" width="52" height="11" rx="2" fill={AMBER} /><path d="M234 90v11" stroke={CREAM} strokeWidth="1.400" />
        <rect x="219" y="79" width="60" height="11" rx="2" fill={`url(#${g}-body)`} /><path d="M225 79v11" stroke={ROSE} strokeWidth="1.400" />
        <path d="M250 79c-9 0-13-8-10-14 2-5 7-5 10-3 3-2 8-2 10 3 3 6-1 14-10 14z" fill={ROSE} />
        <path d="M250 63q0-6 4-8" stroke="#8a6a4a" strokeWidth="2" fill="none" strokeLinecap="round" /><path d="M253 58q7-5 10 0-6 4-10 0z" fill={LEAF} />
      </g>
      <Bush x={302} s={0.8} />
    </>
  ),
  // a publicly owned grid: wind, sun and panels feeding pylons that carry the power away
  grid: (g) => (
    <>
      <g transform="translate(34 30)"><circle r="22" fill={`url(#${g}-glow)`} /><circle r="10" fill={`url(#${g}-gold)`} /></g>
      <Turbine x={62} y={52} s={1.15} />
      <Turbine x={98} y={68} s={0.8} fast />
      {[[176, 1], [262, 0.66]].map(([x, s]) => (
        <g key={x} transform={`translate(${x} 112) scale(${s})`} fill="none" stroke={CREAM} strokeWidth={2.4 / Math.sqrt(s)} strokeLinecap="round">
          <path d="M-28 0L-7-90H7L28 0M-21-30h42M-14-58h28M-28 0L14-58M28 0L-14-58M-21-30L7-90M21-30L-7-90" />
          <path d="M-36-72h72M-28-86h56" strokeWidth={3 / Math.sqrt(s)} />
          <path d="M-36-72v7M36-72v7M-28-86v7M28-86v7" />
        </g>
      ))}
      <path d="M-480 44Q-160 80 140 45M212 45q14 20 31 16M286 61q40 18 120-6M148 31q-40 16-86 21M204 31q20 18 45 24M275 55q40 10 90-14" fill="none" stroke={AMBER} strokeWidth="1.700" />
      {[[152, 46], [224, 58], [300, 65], [120, 42]].map(([x, y], i) => <g key={x} className="pa-pulse" style={{ "--d": `${i * 0.5}s` }}><circle cx={x} cy={y} r="6" fill={AMBER} opacity="0.35" /><circle cx={x} cy={y} r="2.600" fill="#fff" /></g>)}
      {[114, 208].map((x) => (
        <g key={x} transform={`translate(${x} 99)`}>
          <path d="M11 6v8M4 14h14" stroke="#d9ccad" strokeWidth="1.800" />
          <path d="M0 8L5-4h22l-5 12z" fill={`url(#${g}-glass)`} stroke={CREAM} strokeWidth="1.400" strokeLinejoin="round" />
          <path d="M9.500 8l5-12M17 8l5-12M2.500 2h22" stroke={CREAM} strokeWidth="0.700" opacity="0.8" />
        </g>
      ))}
      <Bush x={300} /><Bush x={24} s={0.8} />
    </>
  ),
};

// the gradients every scene shares; the ids carry this drawing's own mark, so two drawings never borrow each other's
function Defs({ g }) {
  const line = (id, from, to, down) => (
    <linearGradient id={`${g}-${id}`} x1="0" y1="0" x2={down ? "0" : "1"} y2={down ? "1" : "0"}><stop offset="0" stopColor={from} /><stop offset="1" stopColor={to} /></linearGradient>
  );
  return (
    <defs>
      {line("wall", "#fffaf0", "#e4d8bb")}
      {line("body", "#ffffff", "#e9dfc6", true)}
      {line("metal", "#fffaf0", "#cdbf9d", true)}
      {line("glass", "#35507d", "#16233f", true)}
      {line("warm", "#ffeaad", "#ffbd45", true)}
      {line("gold", "#ffe08a", "#eca934", true)}
      {line("slate", "#4a5f8c", "#263559", true)}
      {line("teal", "#3fb0a5", "#1f6f72", true)}
      {line("clay", "#ee8a68", "#c2553f", true)}
      {line("worn", "#a39a88", "#6f685b", true)}
      <radialGradient id={`${g}-glow`}><stop offset="0" stopColor="#fff" stopOpacity="0.5" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
    </defs>
  );
}

export default function PlanArt({ id }) {
  const g = `pa${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <svg className="nw-art" viewBox="0 0 320 130" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">
      <Defs g={g} />
      <circle cx="286" cy="14" r="74" fill={`url(#${g}-glow)`} opacity="0.55" />
      <path d="M-480 112V86q50-24 104-8t110-6q56-30 118-6t108 0q54-26 112-4t118-10q64-24 140 4t190-8v64z" fill="#fff" opacity="0.08" />
      <path d="M-480 112V98q60-18 122-4t124-6q70-20 138-2t128-4q66-16 134 2t150-8q60-12 140 6t200-4v34z" fill="#fff" opacity="0.1" />
      <Cloud x={112} y={8} s={0.9} />
      <Cloud x={232} y={26} s={0.65} slow />
      <Cloud x={-40} y={20} s={0.8} slow />
      <rect x="-480" y="112" width="1280" height="30" fill="rgba(9, 22, 45, 0.28)" />
      <path d="M-480 112H800" stroke="#fff" strokeWidth="1" opacity="0.35" />
      {(SCENES[id] ?? SCENES.homes)(g)}
    </svg>
  );
}
