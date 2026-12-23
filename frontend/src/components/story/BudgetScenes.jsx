/** @jsxImportSource react */

// One picture for each household measure on the Budget page, drawn from that measure's own figures and nothing else. Prefix bh-. The drawings are 440 by 250.

const Frame = ({ children }) => <svg className="bh-art" viewBox="0 0 440 250" aria-hidden="true" focusable="false">{children}</svg>;
const T = ({ x, y, size = 16, weight = 700, fill = "#fff", children }) => <text x={x} y={y} fill={fill} style={{ font: `${weight} ${size}px "Figures", "Public Sans", system-ui, sans-serif`, textAnchor: "middle" }}>{children}</text>;

// Small lights that twinkle over a picture.
const Sparks = ({ at }) => at.map(([x, y], i) => <path key={`${x}-${y}`} className="bh-spark" style={{ "--i": i }} d={`M${x} ${y - 7}L${x + 2} ${y - 2}L${x + 7} ${y}L${x + 2} ${y + 2}L${x} ${y + 7}L${x - 2} ${y + 2}L${x - 7} ${y}L${x - 2} ${y - 2}z`} />);

// Main tax rates: three padlocks snapping shut, one on each tax, with the rate that stays in place above it where it is known.
function Rates({ facts = {} }) {
  return (
    <Frame>
      <Sparks at={[[24, 44], [150, 26], [290, 30], [418, 52]]} />
      {[facts.income, facts.ni, facts.vat].map((text, i) => text && (
        <g key={i} className="bh-tag" style={{ "--i": i }}>
          <rect x={80 + i * 140 - 46} y="8" width="92" height="26" rx="13" fill="#fdf8ec" />
          <T x={80 + i * 140} y={26} size={14} fill="#27324a">{text}</T>
        </g>
      ))}
      {[["Income tax", 80], ["National", 220, "Insurance"], ["VAT", 360]].map(([name, x, more], i) => (
        <g key={name} style={{ "--i": i }}>
          <circle cx={x} cy="98" r="56" className="bh-disc" />
          <path d={`M${x - 16} 90v-14a16 16 0 0 1 32 0v14`} className="bh-shackle" />
          <rect x={x - 27} y="86" width="54" height="44" rx="9" className="bh-fill" />
          <circle cx={x} cy="105" r="5" fill="#fff" /><path d={`M${x} 106v11`} stroke="#fff" strokeWidth="4" strokeLinecap="round" />
          <T x={x} y={184} size={17}>{name}</T>
          {more && <T x={x} y={203} size={17}>{more}</T>}
          <T x={x} y={more ? 228 : 209} size={14} weight={600} fill="var(--soft)">no rise</T>
        </g>
      ))}
    </Frame>
  );
}

// The price cap: a bar for a year's energy at the cap, with the slice that comes off lifting away.
function Power() {
  return (
    <Frame>
      <rect x="48" y="30" width="150" height="190" rx="12" fill="#fdf8ec" />
      <T x={123} y={60} size={15} fill="#27324a">Electricity bill</T>
      {[84, 104, 124, 144].map((y) => <path key={y} d={`M72 ${y}h${y % 40 === 4 ? 72 : 102}`} stroke="#c3c8d6" strokeWidth="6" strokeLinecap="round" />)}
      <circle cx="123" cy="184" r="22" fill="#ffd98a" />
      <path d="M126 168l-12 19h9l-4 15 14-21h-9z" fill="#8a5a10" />
      <path className="bh-wire" d="M198 184C222 184 214 212 240 212H264" />
      <g className="bh-zap"><circle cx="123" cy="184" r="28" fill="none" stroke="#ffd98a" strokeWidth="3" /></g>
      <path d="M366 182l32-26 32 26v38h-64z" className="bh-grey" />
      <path d="M366 182l32-26 32 26" fill="none" stroke="#e9eefb" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
      {[376, 404].map((x, i) => <rect key={x} className="bh-window" style={{ "--i": i }} x={x} y="188" width="16" height="14" rx="2" fill="#ffe2a0" />)}
      <path className="bh-wire" d="M350 212H366" />
      <Sparks at={[[232, 52], [388, 118], [30, 24]]} />
      <rect x="264" y="76" width="86" height="144" rx="6" className="bh-fill" />
      <g className="bh-lift">
        <rect x="264" y="40" width="86" height="32" rx="6" className="bh-slice" />
        <T x={307} y={61} size={15}>about £50</T>
      </g>
      <T x={307} y={146} size={16}>Ofgem</T>
      <T x={307} y={167} size={16}>price cap</T>
      <T x={307} y={243} size={14} weight={600} fill="var(--soft)">April 2027</T>
    </Frame>
  );
}

// The energy payment: eight homes, one per council tax band, with £100 dropping into bands A to D.
function Payment() {
  return (
    <Frame>
      {["A", "B", "C", "D", "E", "F", "G", "H"].map((band, i) => {
        const x = 20 + i * 51, gets = i < 4;
        return (
          <g key={band} style={{ "--i": i }} opacity={gets ? 1 : 0.38}>
            {gets && (
              <g className="bh-drop">
                <circle cx={x + 22} cy="80" r="17" fill="#f2c14e" />
                <T x={x + 22} y={86} size={17} fill="#3b2a08">£</T>
              </g>
            )}
            <rect x={x + 30} y="116" width="7" height="16" className={gets ? "bh-fill" : "bh-grey"} />
            {gets && [0, 1, 2].map((k) => <circle key={k} className="bh-smoke" style={{ "--i": i * 0.4 + k }} cx={x + 34} cy="108" r="4" />)}
            <path d={`M${x} 142L${x + 22} 112L${x + 44} 142v50h-44z`} className={gets ? "bh-fill" : "bh-grey"} />
            <rect className={gets ? "bh-window" : undefined} style={gets ? { "--i": i } : undefined} x={x + 13} y="150" width="18" height="16" rx="3" fill={gets ? "#ffe2a0" : "#20304f"} />
            <rect x={x + 16} y="174" width="12" height="18" rx="2" fill="#16243f" />
            <T x={x + 22} y={218} size={17}>{band}</T>
          </g>
        );
      })}
      <T x={118} y={42} size={28}>£100 each</T>
      <path d="M20 232h197" stroke="var(--ac)" strokeWidth="4" strokeLinecap="round" />
      <T x={118} y={248} size={13} weight={600} fill="var(--soft)">these bands get it</T>
    </Frame>
  );
}

// Minimum pay: every £100 becomes £103.90, as two stacks of coins with the extra ones landing on top.
function Pay() {
  const coin = (x, k, extra) => <ellipse key={`${x}-${k}`} cx={x} cy={204 - k * 13} rx="52" ry="11" className={extra ? "bh-coin bh-drop" : "bh-coin"} data-new={extra ? "1" : undefined} style={extra ? { "--i": k - 9 } : undefined} />;
  return (
    <Frame>
      {Array.from({ length: 10 }, (_, k) => coin(128, k))}
      {Array.from({ length: 10 }, (_, k) => coin(312, k))}
      {[10, 11].map((k) => coin(312, k, true))}
      <path className="bh-arrow" d="M186 150C208 92 232 86 252 82" />
      <path d="M241 74l13 7-9 11" fill="none" stroke="#ffe08a" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="180" y="156" width="80" height="30" rx="15" fill="#fdf8ec" />
      <T x={220} y={176} size={15} fill="#1d5a30">+3.9%</T>
      <Sparks at={[[244, 46], [384, 58], [376, 118], [54, 60]]} />
      <T x={128} y={70} size={28}>£100</T>
      <T x={312} y={36} size={28}>£103.90</T>
      <T x={128} y={240} size={15} weight={600} fill="var(--soft)">before the rise</T>
      <T x={312} y={240} size={15} weight={600} fill="var(--soft)">after a 3.9% rise</T>
    </Frame>
  );
}

// Fuel duty: the pump, and what 5p a litre comes to on a tank.
function Fuel() {
  return (
    <Frame>
      <rect x="66" y="26" width="112" height="200" rx="14" className="bh-fill" />
      <rect x="80" y="44" width="84" height="66" rx="8" fill="#fdf8ec" />
      <T x={122} y={88} size={34} fill="#27324a">5p</T>
      <T x={122} y={104} size={12} weight={600} fill="#4c566e">off a litre</T>
      <rect x="92" y="130" width="60" height="10" rx="5" fill="rgba(255,255,255,.5)" />
      <path d="M178 80h20q14 0 14 16v72q0 16-16 16" fill="none" stroke="#e9eefb" strokeWidth="7" strokeLinecap="round" />
      <path d="M58 228h128" stroke="#8ea0bf" strokeWidth="8" strokeLinecap="round" />
      <path className="bh-pour" d="M178 80h20q14 0 14 16v72q0 16-16 16" />
      <circle cx="322" cy="88" r="70" className="bh-disc" />
      <T x={322} y={80} size={34}>£2.50</T>
      <T x={322} y={106} size={14} weight={600} fill="var(--soft)">less duty on</T>
      <T x={322} y={125} size={14} weight={600} fill="var(--soft)">a 50 litre fill</T>
      <g className="bh-car">
        <path d="M250 212v-20q0-9 10-10l20-3 22-20q4-4 10-4h42q7 0 11 5l18 20 18 4q9 2 9 11v17z" fill="#e9eefb" />
        <path d="M291 180l17-16h22v16zM337 164h15q4 0 7 3l11 13h-33z" fill="#33507f" />
        {[286, 376].map((x) => <g key={x}><circle cx={x} cy="214" r="15" fill="#10192c" stroke="#e9eefb" strokeWidth="3" /><circle cx={x} cy="214" r="4" fill="#e9eefb" /></g>)}
      </g>
      <path d="M232 230h196" stroke="#8ea0bf" strokeWidth="4" strokeLinecap="round" strokeDasharray="18 12" />
    </Frame>
  );
}

// The bank surcharge: the rate doubling, shown on the bank that pays it.
function Bank() {
  return (
    <Frame>
      <path d="M36 92L112 42l76 50z" className="bh-fill" />
      <rect x="44" y="94" width="136" height="14" className="bh-fill" />
      {[54, 89, 124, 153].map((x) => <rect key={x} x={x} y="114" width="17" height="80" fill="#d9d3c2" />)}
      <rect x="34" y="196" width="156" height="16" rx="3" className="bh-fill" />
      <T x={112} y={82} size={20}>£</T>
      <T x={112} y={240} size={14} weight={600} fill="var(--soft)">paid by banks</T>
      {[0, 1, 2].map((i) => <g key={i} className="bh-fly" style={{ "--i": i }}><circle cx="190" cy="132" r="10" fill="#f2c14e" stroke="#8a5a10" strokeWidth="2" /><T x={190} y={137} size={13} fill="#3b2a08">£</T></g>)}
      <Sparks at={[[216, 40], [420, 30], [24, 56]]} />
      <rect x="244" y="150" width="62" height="62" rx="6" className="bh-grey" />
      <rect x="332" y="88" width="62" height="124" rx="6" className="bh-fill bh-grow" />
      <T x={275} y={138} size={24}>3%</T>
      <T x={363} y={76} size={24}>6%</T>
      <T x={275} y={240} size={14} weight={600} fill="var(--soft)">now</T>
      <T x={363} y={240} size={14} weight={600} fill="var(--soft)">2027</T>
    </Frame>
  );
}

const SCENES = { rates: Rates, power: Power, payment: Payment, pay: Pay, fuel: Fuel, bank: Bank };

export default function BudgetScene({ name, facts }) {
  const Scene = SCENES[name];
  return Scene ? <Scene facts={facts} /> : null;
}
