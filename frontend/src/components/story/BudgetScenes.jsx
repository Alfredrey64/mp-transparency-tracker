/** @jsxImportSource react */

// One scene for each household measure on the Budget page, drawn from that measure's own figures and nothing else. Prefix bh-. The drawings are 440 by 250.
// All six are on the page at once (only one shows), so every gradient and clip carries its scene's name.

const T = ({ x, y, size = 16, weight = 700, fill = "#fff", children }) => <text x={x} y={y} fill={fill} style={{ font: `${weight} ${size}px "Figures", "Public Sans", system-ui, sans-serif`, textAnchor: "middle" }}>{children}</text>;

const STARS = [[18, 30], [62, 14], [104, 44], [168, 18], [214, 40], [262, 12], [306, 34], [352, 16], [398, 46], [424, 20], [34, 72], [410, 86]];
const SKYLINE = "M0 214V176h22v-16h18v28h16v-42h12v-10h8v10h12v52h26v-30h20v22h18v-40l14-12 14 12v40h22v-22h16v30h24v-48h10v-14h6v14h10v48h20v-26h22v18h18v-36h24v44h22v-28h18v20h20v-34h16v46h14V214z";

// The night every scene happens in: a glow in the change's colour, stars, the town behind, and the ground.
const Frame = ({ id, view = "0 0 440 250", children }) => (
  <svg className="bh-art" viewBox={view} aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id={`bh-glow-${id}`}><stop offset="0" style={{ stopColor: "var(--ac)" }} stopOpacity="0.55" /><stop offset="1" style={{ stopColor: "var(--ac)" }} stopOpacity="0" /></radialGradient>
      <linearGradient id={`bh-ground-${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#263d68" /><stop offset="1" stopColor="#263d68" stopOpacity="0" /></linearGradient>
      <linearGradient id={`bh-shine-${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity="0.35" /><stop offset="0.6" stopColor="#fff" stopOpacity="0" /></linearGradient>
    </defs>
    <ellipse cx="220" cy="120" rx="230" ry="120" fill={`url(#bh-glow-${id})`} />
    {STARS.map(([x, y], i) => <circle key={x} className="bh-star" style={{ "--i": i % 5 }} cx={x} cy={y} r={i % 3 ? 1.1 : 1.7} />)}
    <path d={SKYLINE} fill="#0b1730" opacity="0.45" />
    <rect y="214" width="440" height="36" fill={`url(#bh-ground-${id})`} />
    <path d="M0 214H440" stroke="#5773a8" strokeWidth="1.5" opacity="0.6" />
    {children}
  </svg>
);

// The pound and per cent signs are drawn as lines rather than set in type: Safari nudges moving type from pixel to pixel, so a bobbing "£" shook.
const Pound = ({ x, y, s = 1, colour = "#fff", weight = 1.9 }) => <path transform={`translate(${x} ${y}) scale(${s})`} d="M3.4-3.4C2.6-5.8-.4-6.3-1.7-4.6C-2.8-3.2-2.2-1.6-1.8 0C-1.3 2-1.7 3.8-3.2 5.2H3.8M-4 .2H1.6" fill="none" stroke={colour} strokeWidth={weight} strokeLinecap="round" strokeLinejoin="round" />;
const Percent = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round"><circle cx="-4" cy="-4" r="2.7" /><circle cx="4" cy="4" r="2.7" /><path d="M4.6-6.4-4.6 6.4" /></g>
);

const Coin = ({ x, y, r = 10 }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill="#f2c14e" stroke="#8a5a10" strokeWidth={r / 6} />
    <circle cx={x} cy={y} r={r * 0.68} fill="none" stroke="#fff0b8" strokeWidth={r / 10} />
    <Pound x={x} y={y + r * 0.02} s={r * 0.1} colour="#5c3f08" weight={2.1} />
  </g>
);

// A coin lying flat, with its edge showing, for stacks.
const Disc = ({ x, y, w = 44, bright }) => (
  <g>
    <path d={`M${x - w} ${y}v8a${w} 9 0 0 0 ${w * 2} 0v-8z`} fill={bright ? "#d9a93c" : "#8f7226"} />
    <ellipse cx={x} cy={y} rx={w} ry="9" fill={bright ? "#ffe08a" : "#d3ac44"} stroke={bright ? "#b4861f" : "#6b4f10"} strokeWidth="1.2" />
    <ellipse cx={x} cy={y} rx={w * 0.66} ry="5.4" fill="none" stroke="#fff4c8" strokeWidth="1" opacity="0.7" />
  </g>
);

// A padlock that snaps shut, with a ring going out from it as it does.
const Lock = ({ x, y }) => (
  <g>
    <circle className="bh-ring" cx={x} cy={y + 10} r="24" />
    {/* steel over a dark edge, and a brass body, so the lock stands off whatever it is clipped to */}
    <g className="bh-shackle"><path className="bh-shackle-edge" d={`M${x - 11} ${y}v-8a11 11 0 0 1 22 0v8`} /><path className="bh-shackle-steel" d={`M${x - 11} ${y}v-8a11 11 0 0 1 22 0v8`} /></g>
    <rect x={x - 19} y={y - 2} width="38" height="31" rx="7" className="bh-brass" />
    <path d={`M${x - 15} ${y + 3}h30`} stroke="#FFE9AE" strokeWidth="3" strokeLinecap="round" />
    <circle cx={x} cy={y + 13} r="4" fill="#4A2F05" /><path d={`M${x} ${y + 14}v7`} stroke="#4A2F05" strokeWidth="3" strokeLinecap="round" />
  </g>
);

// Main tax rates: a payslip, a National Insurance card and a shopping bag, each locked at the rate it is now.
function Rates({ facts = {} }) {
  const taxes = [["Income tax", 80], ["National Insurance", 220], ["VAT", 360]];
  return (
    <Frame id="rates">
      {taxes.map(([name, x], i) => (
        <g key={name} style={{ "--i": i }}>
          <ellipse cx={x} cy="166" rx="54" ry="8" fill="#000" opacity="0.3" />
          <g className="bh-bob">
            {i === 0 && (
              <g>
                <path d={`M${x - 36} 50h58l14 14v96l-8-5-8 5-8-5-8 5-8-5-8 5-8-5-8 5-8-5-8 5z`} fill="#fdf8ec" />
                <path d={`M${x + 22} 50v14h14z`} fill="#d6cfbb" />
                <rect x={x - 28} y="60" width="38" height="8" rx="4" className="bh-fill" />
                {[78, 90, 102].map((y) => <path key={y} d={`M${x - 28} ${y}h30M${x + 12} ${y}h14`} stroke="#b9bed0" strokeWidth="4" strokeLinecap="round" />)}
                <Coin x={x - 18} y={128} r={11} />
              </g>
            )}
            {i === 1 && (
              <g transform={`rotate(-6 ${x} 102)`}>
                <rect x={x - 52} y="66" width="104" height="74" rx="10" fill="#e9eefb" />
                <path d={`M${x - 52} 92V76a10 10 0 0 1 10-10h84a10 10 0 0 1 10 10v16z`} className="bh-fill" />
                <path d={`M${x - 40} 85V73l9 12V73M${x - 24} 73v12`} fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
                <path d={`M${x - 10} 79h50`} stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.55" />
                <rect x={x - 42} y="102" width="22" height="17" rx="3" fill="#e2b94c" stroke="#8a5a10" /><path d={`M${x - 42} 110.500h22M${x - 31} 102v17`} stroke="#8a5a10" />
                <path d={`M${x - 10} 106h50M${x - 10} 116h32M${x - 42} 130h64`} stroke="#9aa3bd" strokeWidth="4" strokeLinecap="round" />
              </g>
            )}
            {i === 2 && (
              <g>
                <path d={`M${x - 8} 74l-6-26q-1-7 7-8t9 6l4 28z`} fill="#d9a35c" /><path d={`M${x - 12} 52l8-2M${x - 10} 60l8-2`} stroke="#a9772f" strokeWidth="2.5" strokeLinecap="round" />
                <path d={`M${x + 8} 76v-22h5v-9h8v9h5v22z`} fill="#3f8f6b" />
                <path d={`M${x - 20} 78v-6a20 20 0 0 1 40 0v6`} fill="none" stroke="#e9eefb" strokeWidth="4" />
                <path d={`M${x - 38} 76h76l-7 84h-62z`} fill="#fdf8ec" />
                <path d={`M${x + 14} 76h24l-7 84h-14z`} fill="#e3dcc8" />
                <circle cx={x - 6} cy="116" r="17" className="bh-fill" /><Percent x={x - 6} y={116} s={1.35} />
              </g>
            )}
          </g>
          <Lock x={x + 34} y={132} />
          <T x={x} y={191} size={15.5}>{name}</T>
          <g className="bh-tag">
            <rect x={x - 36} y="202" width="72" height="22" rx="11" fill="rgba(255,255,255,0.14)" stroke="rgba(255,255,255,0.3)" />
            <T x={x} y={217} size={13} fill="#ffe9a8">no rise</T>
          </g>
        </g>
      ))}
      {[facts.income, facts.ni, facts.vat].map((text, i) => text && (
        <g key={i} className="bh-tag" style={{ "--i": i }}>
          <rect x={80 + i * 140 - 46} y="8" width="92" height="26" rx="13" fill="#fdf8ec" />
          <T x={80 + i * 140} y={26} size={14} fill="#27324a">{text}</T>
        </g>
      ))}
    </Frame>
  );
}

const Pylon = ({ x }) => (
  <g stroke="#8ea6d4" strokeWidth="2" fill="none" strokeLinejoin="round">
    <path d={`M${x - 20} 214L${x - 4} 88h8L${x + 20} 214M${x - 17} 190l30-26M${x + 17} 190l-30-26M${x - 12} 156l21-24M${x + 12} 156l-21-24`} />
    <path d={`M${x - 24} 104h48M${x - 18} 126h36`} />
  </g>
);

// The same pylon further off: standing at (x, base) and drawn smaller. Its arms are where the wires from the nearer one go.
const Far = ({ x, base, s }) => <g transform={`translate(${x} ${base}) scale(${s}) translate(${-x} -214)`} opacity={0.35 + s * 0.6}><Pylon x={x} /></g>;

// The price cap: power coming down the line to a home, its bill, and the year's cap coming down by the slice taken off it.
function Power() {
  return (
    <Frame id="power" view="0 8 440 250">
      {/* the pylon to the arrow runs from 10 to 386, so the whole is moved across to sit in the middle */}
      <g transform="translate(30 0)">
        {/* the line comes in from far off: a hill, two smaller pylons on it, and the wires running from each to the next */}
        <path d="M-40 214Q-10 162 26 186T72 214z" fill="#16294c" opacity="0.8" />
        <Far x={-26} base={180} s={0.3} />
        <Far x={-10} base={190} s={0.52} />
        <g fill="none" stroke="#8ea6d4" strokeLinecap="round">
          <path strokeWidth="1.3" d="M26 104Q4 134 -22 133M74 104Q36 146 2 133M32 126Q10 150 -19 144M68 126Q34 160 -1 144" />
          <path strokeWidth="0.8" opacity="0.7" d="M-22 133Q-28 148 -33 147M2 133Q-8 148 -19 147M-19 144Q-26 156 -31 154M-1 144Q-10 158 -21 154" />
        </g>
        <Pylon x={50} />
        <path className="bh-cable" d="M74 104Q112 138 152 116M68 126Q108 158 150 134" />
        <path className="bh-wire" d="M74 104Q112 138 152 116M68 126Q108 158 150 134" />
        <g>
          <ellipse cx="180" cy="214" rx="66" ry="6" fill="#000" opacity="0.3" />
          <rect x="188" y="72" width="14" height="30" fill="#8a5a4a" />
          {[0, 1, 2].map((k) => <circle key={k} className="bh-smoke" style={{ "--i": k }} cx="195" cy="64" r="6" />)}
          <path d="M128 128L180 82l52 46z" className="bh-fill" /><path d="M128 128L180 82l52 46" fill="none" stroke="#fff" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
          <rect x="138" y="127" width="84" height="87" fill="#e9eefb" /><rect x="200" y="127" width="22" height="87" fill="#d3dcf0" />
          {[145, 189].map((x, i) => (
            <g key={x}>
              <rect x={x - 3} y="136" width="30" height="33" rx="3" fill="#c3cde6" />
              <rect x={x - 1} y="138" width="26" height="29" rx="2" fill="#fff" />
              <rect className="bh-window" style={{ "--i": i }} x={x + 1.5} y="140.5" width="21" height="24" rx="1" fill="#ffdf94" />
              {/* curtains drawn back, and the glazing bars */}
              <path d={`M${x + 1.5} 140.5h9q-1 9-9 13zM${x + 22.5} 140.5h-9q1 9 9 13z`} fill="#d5873a" />
              <path d={`M${x + 12} 140.5v24M${x + 1.5} 153.5h21`} stroke="#fff" strokeWidth="1.8" />
              <rect x={x - 4} y="168" width="32" height="3.5" rx="1.5" fill="#aab6d6" />
              <rect x={x} y="171.5" width="24" height="6" rx="1.5" fill="#8a5a4a" />
              {[3, 9, 15, 21].map((dx, k) => <circle key={dx} cx={x + dx} cy={k % 2 ? 170 : 171.5} r="2.6" fill={k % 2 ? "#e4707c" : "#4f9d69"} />)}
            </g>
          ))}
          <rect x="168" y="174" width="24" height="40" rx="3" fill="#33507f" /><circle cx="186" cy="195" r="2" fill="#ffd98a" />
        </g>
        {/* the bill: a white sheet standing out of a deep blue envelope, in front of the house and clear of its pale wall */}
        <g transform="translate(8 0)">
          <ellipse cx="88" cy="214" rx="36" ry="5" fill="#000" opacity="0.35" />
          <g className="bh-bob" style={{ "--i": 1 }}>
            <rect x="58" y="178" width="60" height="34" rx="5" fill="#24427c" />
            <rect x="65" y="154" width="46" height="48" rx="4" fill="#fff" stroke="#0d1a34" strokeWidth="1.5" />
            {/* the heading band, deep enough to hold the bolt with room to spare */}
            <path d="M65 173v-15a4 4 0 0 1 4-4h38a4 4 0 0 1 4 4v15z" className="bh-fill" />
            <circle cx="88" cy="163.500" r="7.500" fill="#fff" />
            <path d="M89.500 158 84 164.500h3.500L86.500 169l5.500-6.500h-3.500z" fill="#e0a21e" />
            <Pound x={76} y={182} s={1.05} colour="#1f2f55" />
            <path d="M86 179h17M86 185h12" stroke="#9aa3bd" strokeWidth="3" strokeLinecap="round" />
            <path d="M58 186l30 17 30-17v21a5 5 0 0 1-5 5H63a5 5 0 0 1-5-5z" fill="#3a5ea8" stroke="#e9eefb" strokeWidth="1.5" strokeLinejoin="round" />
          </g>
          <T x={88} y={234} size={13} fill="var(--soft)">Electricity bill</T>
        </g>
        <g>
          <rect x="264" y="76" width="96" height="138" rx="12" fill="rgba(255,255,255,0.08)" stroke="#e9eefb" strokeWidth="2" />
          <rect x="270" y="82" width="84" height="126" rx="8" className="bh-fill bh-sink" />
          <rect x="271" y="83" width="82" height="21" rx="6" className="bh-slice" />
          <T x={312} y={150} size={17}>Ofgem</T>
          <T x={312} y={172} size={17}>price cap</T>
          <path d="M376 82v22m0 0l-7-8m7 8l7-8" fill="none" stroke="#ffe08a" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
          <g className="bh-tag" style={{ "--i": 4 }}>
            {/* a label with room round its words, a soft shadow and a point down to the cap it describes */}
            <path d="M255 34h114a17 17 0 0 1 0 34h-48l-9 9-9-9h-48a17 17 0 0 1 0-34z" fill="#000" opacity="0.22" transform="translate(0 3)" />
            <path d="M255 34h114a17 17 0 0 1 0 34h-48l-9 9-9-9h-48a17 17 0 0 1 0-34z" fill="#fff" />
            <T x={312} y={56} size={14} fill="#1f2f55">about £50 less</T>
          </g>
          <T x={312} y={234} size={14} weight={600} fill="var(--soft)">April 2027</T>
        </g>
      </g>
    </Frame>
  );
}

// The energy payment: a street of eight homes, one for each council tax band, with £100 landing on bands A to D.
function Payment() {
  return (
    <Frame id="payment">
      <g className="bh-bob">
        <Coin x={34} y={46} r={22} />
      </g>
      <T x={152} y={56} size={29}>£100 each</T>
      {["A", "B", "C", "D", "E", "F", "G", "H"].map((band, i) => {
        const x = 10 + i * 53, gets = i < 4, top = 142 - [0, 8, 3, 12, 6, 14, 10, 18][i];
        const lit = gets ? "bh-window" : undefined, pane = gets ? "#ffdf94" : "#1c2c4e", frame = gets ? "#fff" : "#5a719f";
        const windows = [[x + 6, top + 9, 12, 12], [x + 28, top + 9, 12, 12], [x + 6, 181, 15, 12]];
        return (
          <g key={band} style={{ "--i": i }}>
            <g opacity={gets ? 1 : 0.5}>
              <rect x={x + 33} y={top - 22} width="8" height="20" fill={gets ? "#9c6350" : "#3a4c74"} /><rect x={x + 31} y={top - 24} width="12" height="4" rx="1" fill={gets ? "#6f4436" : "#2c3c60"} />
              <rect x={x + 2} y={top} width="42" height={200 - top} fill={gets ? "#e9eefb" : "#40557f"} />
              <rect x={x + 36} y={top} width="8" height={200 - top} fill={gets ? "#cdd7ee" : "#33486f"} />
              <path d={`M${x - 3} ${top + 3}L${x + 23} ${top - 22}L${x + 49} ${top + 3}z`} className={gets ? "bh-fill" : "bh-grey"} />
              <path d={`M${x - 3} ${top + 3}L${x + 23} ${top - 22}L${x + 49} ${top + 3}`} fill="none" stroke={frame} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              {windows.map(([wx, wy, w, h]) => (
                <g key={`${wx}-${wy}`}>
                  <rect className={lit} style={gets ? { "--i": i } : undefined} x={wx} y={wy} width={w} height={h} rx="1.5" fill={pane} />
                  <path d={`M${wx + w / 2} ${wy}v${h}M${wx} ${wy + h / 2}h${w}M${wx - 1} ${wy + h + 1}h${w + 2}`} stroke={frame} strokeWidth="1.3" fill="none" />
                  <rect x={wx} y={wy} width={w} height={h} rx="1.5" fill="none" stroke={frame} strokeWidth="1.3" />
                </g>
              ))}
              <path d={`M${x + 27} 200v-17a6 6 0 0 1 12 0v17z`} fill={gets ? "#33507f" : "#24365c"} stroke={frame} strokeWidth="1.2" /><circle cx={x + 36} cy="191" r="1.2" fill="#ffd98a" />
              <path d={`M${x} 200h46`} stroke={frame} strokeWidth="2" />
            </g>
            {gets && <g className="bh-drop"><g className="bh-bob"><Coin x={x + 23} y={top - 44} r={13} /></g></g>}
            <circle cx={x + 23} cy="231" r="11" className={gets ? "bh-fill" : "bh-grey"} />
            <T x={x + 23} y={236} size={14}>{band}</T>
          </g>
        );
      })}
      <path d="M0 208H440" stroke="#41598c" strokeWidth="10" /><path className="bh-road" d="M8 208H440" />
      <g className="bh-van">
        <path d="M-2 212v-22h34v22z" className="bh-fill" stroke="#fff" strokeWidth="1.2" /><path d="M32 212v-16h10l8 9v7z" fill="#e9eefb" /><path d="M35 198h6l5 6h-11z" fill="#33507f" />
        <Pound x={15} y={201} s={1.05} />
        {[8, 40].map((x) => <circle key={x} cx={x} cy="213" r="4.6" fill="#10192c" stroke="#e9eefb" strokeWidth="1.6" />)}
      </g>
      <path d="M20 248h197" stroke="var(--ac)" strokeWidth="3" strokeLinecap="round" />
      {/* the label: which homes are paid, tied to the last of them */}
      <path className="bh-tie" d="M262 50C236 52 222 62 212 80" /><circle cx="212" cy="81" r="3.6" fill="#ffe08a" />
      <rect x="262" y="34" width="166" height="32" rx="16" fill="#ffe08a" />
      <circle cx="279" cy="50" r="9.5" fill="#14213a" /><path d="M274.5 50.2l3.2 3.2 5.8-6.4" fill="none" stroke="#ffe08a" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <T x={358} y={55} size={14} fill="#14213a">Bands A to D get it</T>
    </Frame>
  );
}

// Minimum pay: a worker's counter, where every £100 becomes £103.90 and the extra coins land on top.
// A label under something on the ground: dark for how things are, cream with an arrow for how they will be.
const Plaque = ({ x, width, rise = false, children }) => (
  <g>
    <rect x={x - width / 2} y="218" width={width} height="25" rx="12.500" fill={rise ? "#fdf8ec" : "#1b2c4e"} stroke={rise ? "#e3c26b" : "#7d92bd"} strokeWidth="1.500" />
    {rise && <><circle cx={x - width / 2 + 14} cy="230.500" r="8" className="bh-fill" /><path d={`M${x - width / 2 + 14} 234.500v-8m-3.500 3.500 3.500-3.500 3.500 3.500`} fill="none" stroke="#fff" strokeWidth="1.800" strokeLinecap="round" strokeLinejoin="round" /></>}
    <T x={rise ? x + 8 : x} y={235} size={13} weight={rise ? 800 : 700} fill={rise ? "#1f2f55" : "#dbe4f7"}>{children}</T>
  </g>
);

// A shop worker behind the counter, holding up a payslip.
const Worker = () => (
  <g>
    {/* body: shirt and collar */}
    <path d="M18 199v-31c0-20 12-31 27-34h18c15 3 27 14 27 34v31z" fill="#eef2fb" />
    <path d="M74 137c10 5 16 15 16 31v31H76z" fill="#d5ddf0" />
    <path d="M45 134l9 13 9-13-4-3H49z" fill="#f1c7a2" />
    <path d="M44 134l10 14-11 5-6-15zM64 134l-10 14 11 5 6-15z" fill="#fff" stroke="#c3cde4" strokeWidth="1" strokeLinejoin="round" />
    {/* apron, its straps and pocket, and a name badge */}
    <path d="M40 140l-5 26M68 140l5 26" stroke="var(--ac)" strokeWidth="4" strokeLinecap="round" fill="none" />
    <path d="M34 164q20-7 40 0l3 35H31z" className="bh-fill" />
    <path d="M42 178h24v12a4 4 0 0 1-4 4H46a4 4 0 0 1-4-4z" fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="1.600" />
    <path d="M60 178v-8" stroke="#ffe08a" strokeWidth="2.600" strokeLinecap="round" />
    <rect x="68" y="152" width="15" height="9" rx="2" fill="#fff" stroke="#c3cde4" /><path d="M71 156.500h9" stroke="#3a5ea8" strokeWidth="1.800" strokeLinecap="round" />
    {/* neck and head */}
    <path d="M46 120h16v14q-8 6-16 0z" fill="#e5b48c" />
    <circle cx="33.500" cy="108" r="4.500" fill="#f1c7a2" /><circle cx="74.500" cy="108" r="4.500" fill="#f1c7a2" />
    <path d="M34 101c0-15 9-21 20-21s20 6 20 21v8c0 14-10 22-20 22s-20-8-20-22z" fill="#f4cda8" />
    <path d="M34 104c-2-18 8-24 20-24s23 6 20 24l-4-10c-10 2-24 0-30-5z" fill="#4a2f22" />
    {/* cap with its peak */}
    <path d="M33 93c0-15 9-23 21-23s21 8 21 23z" className="bh-fill" />
    <path d="M33 93h42c8 0 16 3 18 7-10 0-20-2-28-2H33z" className="bh-fill" /><path d="M33 93h42c8 0 16 3 18 7-10 0-20-2-28-2H33z" fill="#000" opacity="0.22" />
    <circle cx="54" cy="82" r="5" fill="#fff" /><path d="M51.500 82l2 2 3.500-4" fill="none" stroke="#2f7d5c" strokeWidth="1.800" strokeLinecap="round" strokeLinejoin="round" />
    {/* face */}
    <path d="M41 102q5-3 9 0M58 102q5-3 9 0" fill="none" stroke="#4a2f22" strokeWidth="1.800" strokeLinecap="round" />
    <ellipse cx="45.500" cy="108" rx="2.600" ry="3" fill="#27324a" /><ellipse cx="62.500" cy="108" rx="2.600" ry="3" fill="#27324a" />
    <circle cx="46.400" cy="107" r="0.900" fill="#fff" /><circle cx="63.400" cy="107" r="0.900" fill="#fff" />
    <path d="M54 108v7q-1 2-3 1.500" fill="none" stroke="#d89d78" strokeWidth="1.600" strokeLinecap="round" />
    <path d="M48 121q6 3 12 0" fill="none" stroke="#9c5a48" strokeWidth="2" strokeLinecap="round" />
    {/* one hand resting on the counter */}
    <path d="M26 160q-8 16-4 33" fill="none" stroke="#dde4f4" strokeWidth="12" strokeLinecap="round" />
    <ellipse cx="24" cy="194" rx="7" ry="5.500" fill="#f1c7a2" />
    {/* the other holding up the payslip */}
    <g className="bh-wave">
      <path d="M80 156q10 16 24 2" fill="none" stroke="#dde4f4" strokeWidth="12" strokeLinecap="round" />
      <g transform="rotate(8 112 138)">
        <rect x="97" y="118" width="32" height="42" rx="3" fill="#fdf8ec" stroke="#c9bfa6" />
        <path d="M97 128v-7a3 3 0 0 1 3-3h26a3 3 0 0 1 3 3v7z" fill="#2c4f8f" />
        <path d="M102 123h14" stroke="#fff" strokeWidth="2.200" strokeLinecap="round" />
        <path d="M102 135h22M102 141h22M102 147h12" stroke="#9aa3bd" strokeWidth="2" strokeLinecap="round" />
        <path d="M112 153h12" stroke="#2f7d5c" strokeWidth="3.600" strokeLinecap="round" />
      </g>
      <ellipse cx="103" cy="159" rx="7" ry="6" fill="#f1c7a2" /><path d="M101 155q6-1 8 3" fill="none" stroke="#d89d78" strokeWidth="1.400" strokeLinecap="round" />
    </g>
  </g>
);

function Pay() {
  const stack = (x) => Array.from({ length: 9 }, (_, k) => <Disc key={k} x={x} y={188 - k * 11} />);
  return (
    <Frame id="pay">
      {/* a shop awning */}
      <path d="M0 0h440v14H0z" fill="#16294c" />
      {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${i * 40} 12h40a20 14 0 0 1-40 0z`} className={i % 2 ? "bh-grey" : "bh-fill"} />)}
      <Worker />
      {stack(182)}
      {stack(338)}
      {[9, 10].map((k) => <g key={k} className="bh-drop" style={{ "--i": k - 6 }}><Disc x={338} y={188 - k * 11} bright /></g>)}
      <path d="M0 199h440" stroke="#a5794f" strokeWidth="9" /><path d="M0 206h440" stroke="#7c5a3a" strokeWidth="6" />
      <path className="bh-arrow" d="M224 112C244 78 264 72 286 72" /><path d="M275 64l13 8-12 9" fill="none" stroke="#ffe08a" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <g className="bh-tag" style={{ "--i": 3 }}><rect x="218" y="128" width="84" height="32" rx="16" fill="#fdf8ec" /><T x={260} y={150} size={17} fill="#1d5a30">+3.9%</T></g>
      <rect x="140" y="52" width="84" height="32" rx="9" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.35)" />
      <T x={182} y={76} size={24}>£100</T>
      <g className="bh-tag" style={{ "--i": 4 }}><rect x="284" y="30" width="108" height="34" rx="9" fill="#fdf8ec" /><T x={338} y={55} size={25} fill="#27324a">£103.90</T></g>
      <Sparks at={[[398, 82], [398, 140], [280, 40]]} />
      {/* a price ticket under each pile */}
      <path d="M182 210v8M338 210v8" stroke="#c9a14a" strokeWidth="2" />
      <Plaque x={182} width={120}>Before the rise</Plaque>
      <Plaque x={338} width={152} rise>After a 3.9% rise</Plaque>
    </Frame>
  );
}

// Small lights that twinkle over a picture.
const Sparks = ({ at }) => at.map(([x, y], i) => <path key={`${x}-${y}`} className="bh-spark" style={{ "--i": i }} d={`M${x} ${y - 7}L${x + 2} ${y - 2}L${x + 7} ${y}L${x + 2} ${y + 2}L${x} ${y + 7}L${x - 2} ${y + 2}L${x - 7} ${y}L${x - 2} ${y - 2}z`} />);

const HOSE = "M98 112C122 112 120 140 109 166C99 191 98 208 112 208C127 208 113 180 131 180";
// a till receipt with a torn lower edge
const SLIP = `M324 48h104v146${"l-6.5 7l-6.5-7".repeat(8)}z`;

// Fuel duty: a filling station at night, the car filling up, and what 5p a litre comes to on a tank.
function Fuel() {
  return (
    <Frame id="fuel">
      <path d="M8 20h286v18H8z" className="bh-fill" /><path d="M8 38h286v7H8z" fill="#e9eefb" />
      <path d="M15 45v169" stroke="#8ea0bf" strokeWidth="7" />
      {[92, 214].map((x) => <g key={x}><path d={`M${x - 14} 45L${x - 52} 214h104L${x + 14} 45z`} fill="#fff4c4" opacity="0.07" /><rect className="bh-window" style={{ "--i": x % 3 }} x={x - 14} y="44" width="28" height="4" rx="2" fill="#ffe9a8" /></g>)}
      {/* the pump stands clear of the car so that the hose has room to hang */}
      <g transform="translate(-14 0)">
        <rect x="42" y="78" width="70" height="136" rx="10" fill="#e9eefb" /><rect x="42" y="78" width="70" height="20" rx="9" className="bh-fill" />
        <rect x="50" y="104" width="54" height="50" rx="6" fill="#10203e" />
        <T x={77} y={134} size={27} fill="#8ef0b0">5p</T>
        <T x={77} y={148} size={10.5} weight={600} fill="#bcd0f5">off a litre</T>
        {[168, 180, 192].map((y) => <path key={y} d={`M54 ${y}h46`} stroke="#aab6d4" strokeWidth="4" strokeLinecap="round" />)}
        <path d="M38 214h78" stroke="#8ea0bf" strokeWidth="6" strokeLinecap="round" />
      </g>
      <g className="bh-car">
        <g transform="translate(-14 0)">
        <ellipse cx="240" cy="216" rx="78" ry="5" fill="#000" opacity="0.35" />
        <path d="M170 204v-22q0-10 11-11l20-3 24-22q5-4 11-4h40q8 0 12 5l18 21 14 4q9 3 9 12v20z" className="bh-fill" stroke="#fff" strokeWidth="1.6" />
        <path d="M208 168l19-17h24v17zM257 151h16q4 0 7 4l11 13h-34z" fill="#1c3054" />
        {/* the filler: its flap swung open and the hole the nozzle goes into */}
        <rect x="185" y="169" width="8" height="12" rx="3" className="bh-fill" stroke="#fff" strokeWidth="1.4" transform="rotate(38 189 175)" />
        <circle cx="182" cy="185" r="7" fill="#10192c" stroke="#e9eefb" strokeWidth="1.6" />
        <path d="M318 184h8v7h-8z" fill="#ffe9a8" />
        {[208, 292].map((x) => <g key={x}><circle cx={x} cy="204" r="15" fill="#10192c" stroke="#e9eefb" strokeWidth="3" /><g className="bh-wheel"><path d={`M${x} 195v18M${x - 9} 204h18`} stroke="#7f8fb3" strokeWidth="2" strokeLinecap="round" /></g><circle cx={x} cy="204" r="4" fill="#e9eefb" /></g>)}
        </g>
      </g>
      {/* the hose and gun arrive together once the car has stopped: the hose runs from the pump into the back of the gun, and the spout sits inside the filler */}
      <g className="bh-hose">
        <path d={HOSE} fill="none" stroke="#c3cfea" strokeWidth="9" strokeLinecap="round" />
        <path d={HOSE} fill="none" stroke="#1b2745" strokeWidth="5.5" strokeLinecap="round" />
        <path className="bh-pour" d={HOSE} />
        <path d="M156 179q7 1 13 6" fill="none" stroke="#e9eefb" strokeWidth="4.5" strokeLinecap="round" />
        <path d="M139 184l-3 13q-1 4 3 4h6q3 0 3.6-3l3-14z" fill="#2b3a5e" stroke="#e9eefb" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M151 185q1 14-12 13" fill="none" stroke="#e9eefb" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M136 172h16l6 5v6q0 2-2 2h-20q-2 0-2-2v-9q0-2 2-2z" className="bh-fill" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
        <rect x="129" y="174" width="7" height="11" rx="2" fill="#dbe4f7" stroke="#10192c" strokeWidth="1" />
      </g>
      <g className="bh-slip">
        <path d={SLIP} fill="#000" opacity="0.28" transform="translate(3 5)" />
        <path d={SLIP} fill="#fffdf6" />
        <rect x="324" y="44" width="104" height="7" rx="3.5" fill="#0d1a34" />
        <T x={376} y={74} size={13} fill="#1f2f55">50 litre fill</T>
        <T x={376} y={91} size={11} weight={600} fill="#5a6788">5p off each litre</T>
        <path d="M334 103h84M334 165h84" stroke="#b7bfd4" strokeWidth="1.4" strokeDasharray="4 4" />
        <T x={376} y={140} size={30} fill="#1f2f55">£2.50</T>
        <rect className="bh-fill" x="346" y="149" width="60" height="4" rx="2" />
        <T x={376} y={182} size={12} weight={600} fill="#5a6788">less duty</T>
      </g>
      <path className="bh-road" d="M0 232H440" />
    </Frame>
  );
}

// The bank surcharge: coins leaving the bank that pays it, and two stacks, three coins now and six from 2027, for the rate doubling.
function Bank() {
  return (
    <Frame id="bank">
      <ellipse cx="108" cy="214" rx="94" ry="7" fill="#000" opacity="0.3" />
      <path d="M22 92L108 40l86 52z" fill="#e9e4d4" /><path d="M42 84L108 46l66 38z" className="bh-fill" />
      <rect x="28" y="92" width="160" height="16" fill="#d9d3c2" />
      <rect x="38" y="108" width="140" height="84" fill="#20345c" />
      <path d="M88 192v-42a20 20 0 0 1 40 0v42z" fill="#ffdf94" />
      <g className="bh-turn"><circle cx="108" cy="164" r="12" fill="none" stroke="#8a6a2a" strokeWidth="3" /><path d="M108 150v28M94 164h28M98 154l20 20M118 154l-20 20" stroke="#8a6a2a" strokeWidth="2" /></g>
      {[42, 64, 140, 162].map((x) => <g key={x}><rect x={x} y="110" width="13" height="82" fill="#f1ecdc" /><rect x={x - 2} y="108" width="17" height="6" fill="#c9c2ab" /><rect x={x - 2} y="188" width="17" height="6" fill="#c9c2ab" /></g>)}
      <rect x="28" y="192" width="160" height="10" fill="#d9d3c2" /><rect x="18" y="202" width="180" height="12" fill="#c9c2ab" />
      <circle cx="108" cy="72" r="13" fill="#fdf8ec" /><T x={108} y={78} size={17} fill="#27324a">£</T>
      <Plaque x={108} width={132}>Paid by banks</Plaque>
      {[0, 1, 2].map((i) => <g key={i} className="bh-fly" style={{ "--i": i }}><Coin x={176} y={150} r={9} /></g>)}
      {[0, 1, 2].map((k) => <g key={k} className="bh-drop" style={{ "--i": k }}><Disc x={286} y={200 - k * 14} w={30} /></g>)}
      {[0, 1, 2, 3, 4, 5].map((k) => <g key={k} className="bh-drop" style={{ "--i": k + 3 }}><Disc x={378} y={200 - k * 14} w={30} bright /></g>)}
      <T x={286} y={146} size={26}>3%</T>
      <g className="bh-tag" style={{ "--i": 7 }}><rect x="348" y="78" width="60" height="34" rx="9" fill="#fdf8ec" /><T x={378} y={103} size={25} fill="#27324a">6%</T></g>
      <path className="bh-arrow" d="M300 124C320 96 326 94 340 94" /><path d="M330 87l12 7-11 9" fill="none" stroke="#ffe08a" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
      <Sparks at={[[232, 56], [424, 62], [416, 138]]} />
      <Plaque x={286} width={70}>Now</Plaque>
      <Plaque x={378} width={78} rise>2027</Plaque>
    </Frame>
  );
}

const SCENES = { rates: Rates, power: Power, payment: Payment, pay: Pay, fuel: Fuel, bank: Bank };

export default function BudgetScene({ name, facts }) {
  const Scene = SCENES[name];
  return Scene ? <Scene facts={facts} /> : null;
}
