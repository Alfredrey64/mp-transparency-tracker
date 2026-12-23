/** @jsxImportSource react */

// One scene for each household measure on the Budget page, drawn from that measure's own figures and nothing else. Prefix bh-. The drawings are 440 by 250.
// All six are on the page at once (only one shows), so every gradient and clip carries its scene's name.

const T = ({ x, y, size = 16, weight = 700, fill = "#fff", children }) => <text x={x} y={y} fill={fill} style={{ font: `${weight} ${size}px "Figures", "Public Sans", system-ui, sans-serif`, textAnchor: "middle" }}>{children}</text>;

const STARS = [[18, 30], [62, 14], [104, 44], [168, 18], [214, 40], [262, 12], [306, 34], [352, 16], [398, 46], [424, 20], [34, 72], [410, 86]];
const SKYLINE = "M0 214V176h22v-16h18v28h16v-42h12v-10h8v10h12v52h26v-30h20v22h18v-40l14-12 14 12v40h22v-22h16v30h24v-48h10v-14h6v14h10v48h20v-26h22v18h18v-36h24v44h22v-28h18v20h20v-34h16v46h14V214z";

// The night every scene happens in: a glow in the change's colour, stars, the town behind, and the ground.
const Frame = ({ id, children }) => (
  <svg className="bh-art" viewBox="0 0 440 250" aria-hidden="true" focusable="false">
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

const Coin = ({ x, y, r = 10 }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill="#f2c14e" stroke="#8a5a10" strokeWidth={r / 6} />
    <circle cx={x} cy={y} r={r * 0.68} fill="none" stroke="#fff0b8" strokeWidth={r / 10} />
    <T x={x} y={y + r * 0.42} size={r * 1.2} fill="#5c3f08">£</T>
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
    <path className="bh-shackle" d={`M${x - 11} ${y}v-8a11 11 0 0 1 22 0v8`} />
    <rect x={x - 19} y={y - 2} width="38" height="31" rx="7" className="bh-fill" stroke="#fff" strokeWidth="1.5" />
    <circle cx={x} cy={y + 11} r="4" fill="#fff" /><path d={`M${x} ${y + 12}v8`} stroke="#fff" strokeWidth="3" strokeLinecap="round" />
  </g>
);

// Main tax rates: a payslip, a National Insurance card and a shopping bag, each locked at the rate it is now.
function Rates({ facts = {} }) {
  const taxes = [["Income tax", 80, null], ["National", 220, "Insurance"], ["VAT", 360, null]];
  return (
    <Frame id="rates">
      {taxes.map(([name, x, more], i) => (
        <g key={name} style={{ "--i": i }}>
          <ellipse cx={x} cy="166" rx="54" ry="8" fill="#000" opacity="0.3" />
          <g className="bh-bob">
            {i === 0 && (
              <g>
                <path d={`M${x - 36} 50h58l14 14v96l-8-5-8 5-8-5-8 5-8-5-8 5-8-5-8 5-8-5z`} fill="#fdf8ec" />
                <path d={`M${x + 22} 50v14h14z`} fill="#d6cfbb" />
                <rect x={x - 28} y="60" width="38" height="8" rx="4" className="bh-fill" />
                {[78, 90, 102].map((y) => <path key={y} d={`M${x - 28} ${y}h30M${x + 12} ${y}h14`} stroke="#b9bed0" strokeWidth="4" strokeLinecap="round" />)}
                <Coin x={x - 18} y={128} r={11} />
              </g>
            )}
            {i === 1 && (
              <g transform={`rotate(-7 ${x} 100)`}>
                <rect x={x - 52} y="68" width="104" height="68" rx="10" fill="#e9eefb" />
                <rect x={x - 52} y="80" width="104" height="14" className="bh-fill" />
                <rect x={x - 40} y="104" width="20" height="16" rx="3" fill="#e2b94c" stroke="#8a5a10" /><path d={`M${x - 40} 112h20M${x - 30} 104v16`} stroke="#8a5a10" />
                <path d={`M${x - 12} 108h46M${x - 12} 120h30`} stroke="#9aa3bd" strokeWidth="4" strokeLinecap="round" />
                <T x={x + 34} y={76} size={11} fill="#33415f">NI</T>
              </g>
            )}
            {i === 2 && (
              <g>
                <path d={`M${x - 8} 74l-6-26q-1-7 7-8t9 6l4 28z`} fill="#d9a35c" /><path d={`M${x - 12} 52l8-2M${x - 10} 60l8-2`} stroke="#a9772f" strokeWidth="2.5" strokeLinecap="round" />
                <path d={`M${x + 8} 76v-22h5v-9h8v9h5v22z`} fill="#3f8f6b" />
                <path d={`M${x - 20} 78v-6a20 20 0 0 1 40 0v6`} fill="none" stroke="#e9eefb" strokeWidth="4" />
                <path d={`M${x - 38} 76h76l-7 84h-62z`} fill="#fdf8ec" />
                <path d={`M${x + 14} 76h24l-7 84h-14z`} fill="#e3dcc8" />
                <circle cx={x - 6} cy="116" r="17" className="bh-fill" /><T x={x - 6} y={123} size={19}>%</T>
              </g>
            )}
            <path d={`M${x - 30} 56l26 0-34 60z`} fill="url(#bh-shine-rates)" />
          </g>
          <Lock x={x + 34} y={132} />
          <T x={x} y={188} size={17}>{name}</T>
          {more && <T x={x} y={205} size={17}>{more}</T>}
          <g className="bh-tag">
            <rect x={x - 36} y={more ? 218 : 200} width="72" height="21" rx="10.5" fill="rgba(255,255,255,0.14)" stroke="rgba(255,255,255,0.3)" />
            <T x={x} y={more ? 233 : 215} size={13} fill="#ffe9a8">no rise</T>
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

// The price cap: power coming down the line to a home, and the year's cap with the slice that comes off lifting away.
function Power() {
  return (
    <Frame id="power">
      <Pylon x={40} />
      <path className="bh-cable" d="M64 104Q108 138 140 118M58 126Q104 156 140 132" />
      <path className="bh-wire" d="M64 104Q108 138 140 118M58 126Q104 156 140 132" />
      <g>
        <ellipse cx="164" cy="214" rx="70" ry="6" fill="#000" opacity="0.3" />
        <rect x="170" y="70" width="14" height="30" fill="#8a5a4a" />
        {[0, 1, 2].map((k) => <circle key={k} className="bh-smoke" style={{ "--i": k }} cx="177" cy="62" r="6" />)}
        <path d="M108 128L164 80l56 48z" className="bh-fill" /><path d="M108 128L164 80l56 48" fill="none" stroke="#fff" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
        <rect x="118" y="127" width="92" height="87" fill="#e9eefb" /><rect x="186" y="127" width="24" height="87" fill="#d3dcf0" />
        {[128, 176].map((x, i) => (
          <g key={x}>
            <circle cx={x + 11} cy="151" r="22" fill="#ffd98a" opacity="0.18" />
            <rect className="bh-window" style={{ "--i": i }} x={x} y="140" width="23" height="22" rx="2" fill="#ffdf94" />
            <path d={`M${x + 11.5} 140v22M${x} 151h23`} stroke="#8a6a2a" strokeWidth="1.6" />
          </g>
        ))}
        <rect x="152" y="174" width="24" height="40" rx="3" fill="#33507f" /><circle cx="170" cy="195" r="2" fill="#ffd98a" />
        <g className="bh-bob" style={{ "--i": 1 }}>
          <rect x="78" y="176" width="58" height="36" rx="5" fill="#fdf8ec" /><path d="M78 178l29 18 29-18" fill="none" stroke="#c3bda8" strokeWidth="2" />
          <circle cx="107" cy="196" r="11" fill="#ffd98a" /><path d="M109 188l-6 9h5l-2 8 7-11h-5z" fill="#8a5a10" />
        </g>
        <T x={107} y={234} size={13} fill="var(--soft)">Electricity bill</T>
      </g>
      <g>
        <rect x="264" y="76" width="96" height="138" rx="12" fill="rgba(255,255,255,0.08)" stroke="#e9eefb" strokeWidth="2" />
        <rect x="270" y="82" width="84" height="126" rx="8" className="bh-fill" />
        {[0, 1, 2, 3].map((k) => <circle key={k} className="bh-bubble" style={{ "--i": k }} cx={284 + k * 19} cy="198" r={3 + (k % 2)} />)}
        <rect x="270" y="82" width="84" height="126" rx="8" fill="url(#bh-shine-power)" />
        <T x={312} y={142} size={17}>Ofgem</T>
        <T x={312} y={164} size={17}>price cap</T>
        <g className="bh-lift">
          <rect x="264" y="40" width="96" height="34" rx="9" className="bh-slice" />
          <T x={312} y={62} size={16} fill="#ffe9a8">about £50</T>
        </g>
        <path className="bh-up" d="M376 72v-30m0 0l-7 9m7-9l7 9" />
        <T x={312} y={234} size={14} weight={600} fill="var(--soft)">April 2027</T>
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
        const x = 14 + i * 53, gets = i < 4, lift = [0, 8, 3, 12, 6, 14, 10, 18][i], top = 142 - lift;
        return (
          <g key={band} style={{ "--i": i }}>
            <g opacity={gets ? 1 : 0.45}>
              <rect x={x + 30} y={top - 24} width="7" height="18" fill={gets ? "#8a5a4a" : "#3a4c74"} />
              {gets && [0, 1].map((k) => <circle key={k} className="bh-smoke" style={{ "--i": i * 0.3 + k }} cx={x + 34} cy={top - 30} r="4" />)}
              <rect x={x + 2} y={top} width="42" height={200 - top} fill={gets ? "#e9eefb" : "#40557f"} />
              <path d={`M${x - 2} ${top + 2}L${x + 23} ${top - 26}L${x + 48} ${top + 2}z`} className={gets ? "bh-fill" : "bh-grey"} />
              <rect className={gets ? "bh-window" : undefined} style={gets ? { "--i": i } : undefined} x={x + 14} y={top + 9} width="18" height="15" rx="2" fill={gets ? "#ffdf94" : "#1c2c4e"} />
              <rect x={x + 17} y="179" width="13" height="21" rx="2" fill={gets ? "#33507f" : "#24365c"} />
            </g>
            {gets && <g className="bh-drop"><g className="bh-bob"><Coin x={x + 23} y={top - 46} r={14} /></g></g>}
            <circle cx={x + 23} cy="231" r="11" className={gets ? "bh-fill" : "bh-grey"} />
            <T x={x + 23} y={236} size={14}>{band}</T>
          </g>
        );
      })}
      <path d="M0 208H440" stroke="#41598c" strokeWidth="10" /><path className="bh-road" d="M0 208H440" />
      <g className="bh-van">
        <path d="M-2 212v-22h34v22z" className="bh-fill" stroke="#fff" strokeWidth="1.2" /><path d="M32 212v-16h10l8 9v7z" fill="#e9eefb" /><path d="M35 198h6l5 6h-11z" fill="#33507f" />
        <T x={15} y={206} size={13}>£</T>
        {[8, 40].map((x) => <circle key={x} cx={x} cy="213" r="4.6" fill="#10192c" stroke="#e9eefb" strokeWidth="1.6" />)}
      </g>
      <path d="M20 248h197" stroke="var(--ac)" strokeWidth="3" strokeLinecap="round" />
      <T x={340} y={52} size={14} weight={600} fill="var(--soft)">these bands get it</T>
      <path className="bh-point" d="M302 62C274 80 248 84 218 84" /><path d="M226 78l-10 6 10 6" fill="none" stroke="#ffe08a" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </Frame>
  );
}

// Minimum pay: a worker's counter, where every £100 becomes £103.90 and the extra coins land on top.
function Pay() {
  const stack = (x) => Array.from({ length: 9 }, (_, k) => <Disc key={k} x={x} y={188 - k * 11} />);
  return (
    <Frame id="pay">
      {/* a shop awning */}
      <path d="M0 0h440v14H0z" fill="#16294c" />
      {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${i * 40} 12h40a20 14 0 0 1-40 0z`} className={i % 2 ? "bh-grey" : "bh-fill"} />)}
      <g>
        <circle cx="54" cy="108" r="20" fill="#f1c7a2" />
        <path d="M34 104q0-24 20-24t22 22l8 3-30 1z" className="bh-fill" />
        <circle cx="48" cy="108" r="2.4" fill="#27324a" /><circle cx="62" cy="108" r="2.4" fill="#27324a" /><path d="M47 118q8 7 16 0" fill="none" stroke="#8a4a3a" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M20 196v-36q0-28 34-28t34 28v36z" fill="#e9eefb" />
        <path d="M36 196v-50h36v50z" className="bh-fill" /><path d="M36 146l-8-12M72 146l8-12" stroke="var(--ac)" strokeWidth="4" />
        <g className="bh-wave"><path d="M80 158l20-10" stroke="#e9eefb" strokeWidth="12" strokeLinecap="round" /><rect x="94" y="126" width="28" height="36" rx="3" fill="#fdf8ec" transform="rotate(10 108 144)" /><path d="M102 136h14M101 143h14M99 150h9" stroke="#9aa3bd" strokeWidth="2.5" strokeLinecap="round" /></g>
      </g>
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
      <T x={182} y={232} size={15} weight={600} fill="var(--soft)">before the rise</T>
      <T x={338} y={232} size={15} weight={600} fill="var(--soft)">after a 3.9% rise</T>
    </Frame>
  );
}

// Small lights that twinkle over a picture.
const Sparks = ({ at }) => at.map(([x, y], i) => <path key={`${x}-${y}`} className="bh-spark" style={{ "--i": i }} d={`M${x} ${y - 7}L${x + 2} ${y - 2}L${x + 7} ${y}L${x + 2} ${y + 2}L${x} ${y + 7}L${x - 2} ${y + 2}L${x - 7} ${y}L${x - 2} ${y - 2}z`} />);

// Fuel duty: a filling station at night, the car filling up, and what 5p a litre comes to on a tank.
function Fuel() {
  return (
    <Frame id="fuel">
      <path d="M8 20h286v18H8z" className="bh-fill" /><path d="M8 38h286v7H8z" fill="#e9eefb" />
      <path d="M22 45v169" stroke="#8ea0bf" strokeWidth="7" />
      {[92, 214].map((x) => <g key={x}><path d={`M${x - 14} 45L${x - 52} 214h104L${x + 14} 45z`} fill="#fff4c4" opacity="0.07" /><rect className="bh-window" style={{ "--i": x % 3 }} x={x - 14} y="44" width="28" height="4" rx="2" fill="#ffe9a8" /></g>)}
      <rect x="42" y="78" width="70" height="136" rx="10" fill="#e9eefb" /><rect x="42" y="78" width="70" height="20" rx="9" className="bh-fill" />
      <rect x="50" y="104" width="54" height="50" rx="6" fill="#10203e" />
      <T x={77} y={134} size={27} fill="#8ef0b0">5p</T>
      <T x={77} y={148} size={10.5} weight={600} fill="#bcd0f5">off a litre</T>
      {[168, 180, 192].map((y) => <path key={y} d={`M54 ${y}h46`} stroke="#aab6d4" strokeWidth="4" strokeLinecap="round" />)}
      <path d="M38 214h78" stroke="#8ea0bf" strokeWidth="6" strokeLinecap="round" />
      <path d="M112 118h8q14 0 14 16v44q0 18 14 16l15-10" fill="none" stroke="#10192c" strokeWidth="7" strokeLinecap="round" />
      <path className="bh-pour" d="M112 118h8q14 0 14 16v44q0 18 14 16l15-10" />
      <g className="bh-car">
        <g transform="translate(-14 0)">
        <ellipse cx="240" cy="216" rx="78" ry="5" fill="#000" opacity="0.35" />
        <path d="M170 204v-22q0-10 11-11l20-3 24-22q5-4 11-4h40q8 0 12 5l18 21 14 4q9 3 9 12v20z" className="bh-fill" stroke="#fff" strokeWidth="1.6" />
        <path d="M208 168l19-17h24v17zM257 151h16q4 0 7 4l11 13h-34z" fill="#1c3054" />
        <rect x="176" y="180" width="10" height="11" rx="2" fill="#10192c" />
        <path d="M318 184h8v7h-8z" fill="#ffe9a8" />
        {[208, 292].map((x) => <g key={x}><circle cx={x} cy="204" r="15" fill="#10192c" stroke="#e9eefb" strokeWidth="3" /><circle cx={x} cy="204" r="4" fill="#e9eefb" /></g>)}
        </g>
      </g>
      <circle cx="374" cy="108" r="58" fill="#101f3c" stroke="rgba(255,255,255,0.16)" strokeWidth="8" />
      <circle className="bh-fillring" cx="374" cy="108" r="58" pathLength="100" transform="rotate(-90 374 108)" />
      <T x={374} y={118} size={32}>£2.50</T>
      <Coin x={374} y={76} r={11} />
      <T x={376} y={190} size={14} weight={600} fill="var(--soft)">less duty on</T>
      <T x={376} y={208} size={14} weight={600} fill="var(--soft)">a 50 litre fill</T>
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
      <T x={108} y={240} size={14} weight={600} fill="var(--soft)">paid by banks</T>
      {[0, 1, 2].map((i) => <g key={i} className="bh-fly" style={{ "--i": i }}><Coin x={176} y={150} r={9} /></g>)}
      {[0, 1, 2].map((k) => <g key={k} className="bh-drop" style={{ "--i": k }}><Disc x={286} y={200 - k * 14} w={30} /></g>)}
      {[0, 1, 2, 3, 4, 5].map((k) => <g key={k} className="bh-drop" style={{ "--i": k + 3 }}><Disc x={378} y={200 - k * 14} w={30} bright /></g>)}
      <T x={286} y={146} size={26}>3%</T>
      <g className="bh-tag" style={{ "--i": 7 }}><rect x="348" y="78" width="60" height="34" rx="9" fill="#fdf8ec" /><T x={378} y={103} size={25} fill="#27324a">6%</T></g>
      <path className="bh-arrow" d="M300 124C320 96 326 94 340 94" /><path d="M330 87l12 7-11 9" fill="none" stroke="#ffe08a" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
      <Sparks at={[[232, 56], [424, 62], [416, 138]]} />
      <T x={286} y={240} size={14} weight={600} fill="var(--soft)">now</T>
      <T x={378} y={240} size={14} weight={600} fill="var(--soft)">2027</T>
    </Frame>
  );
}

const SCENES = { rates: Rates, power: Power, payment: Payment, pay: Pay, fuel: Fuel, bank: Bank };

export default function BudgetScene({ name, facts }) {
  const Scene = SCENES[name];
  return Scene ? <Scene facts={facts} /> : null;
}
