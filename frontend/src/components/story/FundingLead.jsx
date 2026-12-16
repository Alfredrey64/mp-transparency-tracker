/** @jsxImportSource react */
import { useGo } from "./useGo";
import { WALES_DRAGON, WALES_TONGUE, WALES_VIEW } from "./flagArt";
import "../../fundingart.css";

// The top of the funding page: a row of tiles (one for each service, with a bar for the size of its budget), then a picture that belongs to the service chosen, then the route its money takes.
// Choosing a tile changes the colour of the whole page, the picture and the stages, and everything below it.
//   routes  [{ key, label, colour, icon, fig, figNote, scale, promise, motif, stages: [{ who, title, figure, text }], source, note }]   scale is the tile's bar, 0 to 1
//   active  the key of the chosen route; onPick(key) chooses another

// A small moving picture for each service, drawn in a 260 by 96 box that the page centres in its own panel. They only use transform, opacity and stroke offsets, and stand still for anyone who has asked for calmer motion.
// Pictures that carry money (the town, the nations) send it on one shared 3 second beat, so every coin and every light moves together.

// A car from above, nose to the right, kept simple: a rounded body, a lighter roof and a darker windscreen.
function CarTop({ x, y, tone = 1, flip = false, speed = 5, delay = 0, rest = 100 }) {
  return (
    <g className={flip ? "m-car back" : "m-car"} style={{ "--t": `${speed}s`, "--d": `${delay}s`, "--sx": `${rest}px` }}>
      <g transform={flip ? `translate(${x + 24} ${y}) scale(-1 1)` : `translate(${x} ${y})`}>
        <rect width="24" height="11" rx="5.5" className={`m-body t${tone}`} />
        <rect x="6" y="1.8" width="9" height="7.4" rx="3" className="m-roof" />
        <path d="M15.8 2.3l3 1.8v2.8l-3 1.8z" className="m-glass" />
      </g>
    </g>
  );
}


// Three national flags at their true proportions: the Saltire of Scotland, the Welsh Dragon (the dragon is the public-domain artwork of the flag, simplified to its solid parts) and the Ulster Banner, which is the flag most often used for Northern Ireland.
function Flag({ kind, x, y }) {
  if (kind === "W") {
    return (
      <g className="m-wave">
        <svg x={x - 25} y={y - 15} width="50" height="30" viewBox={`0 0 ${WALES_VIEW[0]} ${WALES_VIEW[1]}`}>
          <rect width="800" height="240" fill="#fff" /><rect y="240" width="800" height="240" fill="#00B140" />
          {WALES_DRAGON.map((d, i) => <path key={i} d={d} fill="#D2232A" />)}
          <path d={WALES_TONGUE} fill="none" stroke="#fff" strokeWidth="9" />
          <rect width="800" height="480" fill="none" className="m-flag-edge" strokeWidth="14" />
        </svg>
      </g>
    );
  }
  if (kind === "S") {
    return (
      <g className="m-wave">
        <svg x={x - 25} y={y - 15} width="50" height="30" viewBox="0 0 800 480">
          <rect width="800" height="480" fill="#0065BD" />
          <path d="M0 0L800 480M800 0L0 480" stroke="#fff" strokeWidth="96" />
          <rect width="800" height="480" fill="none" className="m-flag-edge" strokeWidth="14" />
        </svg>
      </g>
    );
  }
  return (
    <g className="m-wave">
      <svg x={x - 25} y={y - 12.5} width="50" height="25" viewBox="0 0 600 300">
        <rect width="600" height="300" fill="#fff" />
        <rect y="120" width="600" height="60" fill="#C8102E" /><rect x="270" width="60" height="300" fill="#C8102E" />
        <path d="M300 49.9l-19.3 40.1-44.3-3.4 25 36.7-25 36.7 44.3-3.4 19.3 40.1 19.3-40.1 44.3 3.4-25-36.7 25-36.7-44.3 3.4z" transform="translate(0 33) scale(1 1)" fill="#fff" stroke="#C8102E" strokeWidth="5" strokeLinejoin="round" />
        <g fill="#C8102E"><rect x="278" y="150" width="44" height="40" rx="12" /><rect x="279" y="118" width="9" height="42" rx="4.5" /><rect x="290.5" y="112" width="9" height="46" rx="4.5" /><rect x="302" y="112" width="9" height="46" rx="4.5" /><rect x="313.5" y="118" width="9" height="42" rx="4.5" /><rect x="262" y="148" width="26" height="10" rx="5" transform="rotate(-30 275 153)" /></g>
        <g fill="#E8B730" stroke="#8A6A12" strokeWidth="3"><path d="M270 66V38l15 13 15-20 15 20 15-13v28z" /><rect x="270" y="64" width="60" height="9" rx="2" /><rect x="296.500" y="14" width="7" height="18" /><rect x="291" y="19" width="18" height="6" /></g>
        <rect width="600" height="300" fill="none" className="m-flag-edge" strokeWidth="10" />
      </svg>
    </g>
  );
}

// Houses, flats and halls for the town picture. Their windows light up on the same beat as the coins.
const Home = ({ x, y, w = 14, h = 12 }) => (<g><path d={`M${x - 2} ${y}l${w / 2 + 2} -7 ${w / 2 + 2} 7z`} className="m-fill" opacity=".75" /><rect x={x} y={y} width={w} height={h} className="m-fill" opacity=".4" /><rect x={x + w / 2 - 2} y={y + 3} width="4" height="5" rx="1" className="m-win" /></g>);
const Block = ({ x, y, w, h, rows = 2 }) => (<g><rect x={x} y={y} width={w} height={h} rx="2" className="m-fill" opacity=".4" />{Array.from({ length: rows }, (_, r) => [0, 1].map((c) => <rect key={`${r}${c}`} x={x + 4 + c * ((w - 12) / 2 + 4)} y={y + 4 + r * 9} width={(w - 12) / 2} height="5" rx="1" className="m-win" />))}</g>);
const Hall = ({ x, y, w }) => (<g><path d={`M${x - 2} ${y}l${w / 2 + 2} -9 ${w / 2 + 2} 9z`} className="m-fill" opacity=".75" />{[0, 1, 2, 3].map((i) => <rect key={i} x={x + 2 + (i * (w - 8)) / 3} y={y + 2} width="3.5" height="14" rx="1" className="m-fill" opacity=".5" />)}<rect x={x - 2} y={y + 16} width={w + 4} height="3.5" rx="1" className="m-fill" opacity=".8" /><circle cx={x + w / 2} cy={y - 3.5} r="2.6" className="m-win" /></g>);

function Motif({ name }) {
  const base = { viewBox: "0 0 260 96", className: "ffl-motif", "aria-hidden": "true", focusable: "false", "data-m": name };
  switch (name) {
    case "nhs":
      return (
        <svg {...base}>
          <circle cx="46" cy="48" r="34" className="m-ring m-ring-n" />
          <circle cx="46" cy="48" r="30" className="m-disc" /><circle cx="46" cy="48" r="25.500" className="m-inring" />
          <path d="M46 34v28M32 48h28" className="m-plus" />
          <path d="M84 48h30l8-19 12 42 9-31 6 8h50" className="m-stroke m-beat" pathLength="1" />
          <circle cx="207" cy="48" r="4.5" className="m-fill m-pulse" />
        </svg>
      );
    case "schools":
      return (
        <svg {...base}>
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i} className="m-bob" style={{ "--d": `${i * 0.18}s` }}>
              <circle cx={34 + i * 48} cy="38" r="12" className="m-fill" opacity={0.5 + i * 0.1} />
              <path d={`M${18 + i * 48} 78a16 16 0 0 1 32 0z`} className="m-fill" opacity={0.5 + i * 0.1} />
            </g>
          ))}
          <path d="M8 84h244" className="m-stroke" />
        </svg>
      );
    case "councils":
      return (
        <svg {...base}>
          {/* four clusters of buildings, one in each corner, fed by the stack of money in the middle */}
          <path d="M4 37h66M190 37h66M4 90h66M190 90h66" className="m-stroke" opacity=".5" />
          <Home x={8} y={24} /><Home x={27} y={17} w={16} h={19} /><Home x={47} y={26} w={12} h={10} />
          <Block x={196} y={9} w={22} h={28} rows={3} /><rect x="222" y="20" width="28" height="17" rx="2" className="m-fill" opacity=".4" /><rect x="233" y="23" width="6" height="12" rx="1.5" className="m-cross" /><rect x="230" y="26" width="12" height="6" rx="1.5" className="m-cross" />
          <Hall x={10} y={70.5} w={36} /><Block x={52} y={72} w={16} h={18} rows={1} />
          <Hall x={205} y={70.5} w={40} /><path d="M225 52v9.500" className="m-stroke" strokeWidth="1.600" /><path d="M225 52l8 2.5-8 2.5z" className="m-fill" />
          {/* guide lines, then the coins that travel along them */}
          <path d="M130 50L44 28M130 50L208 28M130 50L36 72M130 50L222 72" className="m-guide" />
          {[[-86, -22], [78, -22], [-94, 22], [92, 22]].map(([dx, dy], i) => <circle key={i} cx="130" cy="50" r="3.6" className="m-fly" style={{ "--dx": `${dx}px`, "--dy": `${dy}px` }} />)}
          {/* the stack */}
          <ellipse cx="130" cy="66" rx="20" ry="5" className="m-fill" opacity=".15" />
          {[0, 1, 2, 3, 4].map((i) => <g key={i} className="m-stackc" style={{ "--k": i }}><ellipse cx="130" cy={62 - i * 5.5} rx="15" ry="4.8" className="m-slab" /><path d={`M115 ${62 - i * 5.5}v2.4a15 4.8 0 0 0 30 0v-2.4`} className="m-slab-side" /></g>)}
          <ellipse cx="130" cy="34.5" rx="15" ry="4.8" className="m-slab m-slab-top" /><text x="130" y="37.5" textAnchor="middle" className="m-coin-text m-coin-text-s">£</text>
        </svg>
      );
    case "police":
      return (
        <svg {...base}>
          <path d="M0 88.5h260" className="m-stroke" opacity=".4" />
          <path d="M0 93h260" className="m-stroke m-groundrun" opacity=".4" />
          {[[38, 22, 18, 0.5, 0], [48, 34, 6, 0.65, -0.2], [58, 20, 26, 0.45, -0.35], [66, 30, 12, 0.6, -0.5], [72, 16, 30, 0.55, -0.1]].map(([y, len, x, t, d], i) => <path key={i} d={`M${x} ${y}h${len}`} className="m-stroke m-speed" style={{ "--t": `${t}s`, "--d": `${d}s` }} />)}
          <ellipse cx="133" cy="88" rx="84" ry="3.4" className="m-fill" opacity=".15" />
          <g className="m-pcar">
            <circle cx="112" cy="21" r="13" className="m-halo a" /><circle cx="128" cy="21" r="13" className="m-halo b" />
            <path d="M54 76V58q0-6 6-8l14-3 4-13q1-4 5-4h70q4 0 7 3l22 14 22 5q8 2 8 10v14h-18a14 14 0 0 0-28 0H102a14 14 0 0 0-28 0z" className="m-pbody" />
            <path d="M83 35h25v12H79zM112 35h39q3 0 5 2l17 10H112z" className="m-pglass" />
            <rect x="103" y="25" width="14" height="6" rx="2" className="m-light a" /><rect x="119" y="25" width="14" height="6" rx="2" className="m-light b" />
            <rect x="66" y="52" width="134" height="4" className="m-bat b" /><rect x="66" y="56" width="134" height="4" className="m-bat a" />
            <text x="134" y="71" textAnchor="middle" className="m-ptext">POLICE</text>
            <rect x="205" y="53" width="4" height="4" rx="1.2" className="m-lamp" /><rect x="54" y="53" width="3" height="4" rx="1" className="m-tail" />
            {[88, 180].map((cx) => (
              <g key={cx}>
                <circle cx={cx} cy="76" r="12" className="m-tyre" />
                <g className="m-spin" style={{ transformOrigin: `${cx}px 76px` }}><circle cx={cx} cy="76" r="6" className="m-hub" /><path d={`M${cx} 71v10M${cx - 5} 76h10`} className="m-spoke" /></g>
              </g>
            ))}
          </g>
        </svg>
      );
    case "roads":
      return (
        <svg {...base}>
          <rect x="0" y="10" width="260" height="76" className="m-fill" opacity=".12" />
          <path d="M0 14h260M0 82h260" className="m-stroke" opacity=".6" />
          <rect x="0" y="46" width="260" height="4" rx="2" className="m-fill" opacity=".45" />
          <path d="M0 29.500h260M0 66.500h260" className="m-stroke m-dash" opacity=".5" />
          <CarTop x={0} y={16} tone={1} speed={5.4} delay={-1} rest={44} />
          <CarTop x={0} y={31.500} tone={2} speed={4.4} delay={-3.200} rest={170} />
          <CarTop x={0} y={53} tone={4} flip speed={4.8} delay={-2} rest={70} />
          <CarTop x={0} y={68.500} tone={3} flip speed={5.8} delay={-4} rest={190} />
          <CarTop x={0} y={16} tone={3} speed={6.2} delay={-4.800} rest={200} />
          <CarTop x={0} y={53} tone={2} flip speed={5.2} delay={-0.500} rest={20} />
        </svg>
      );
    case "defence":
      return (
        <svg {...base}>
          {/* the front of an F-35 inside a turning bezel: it comes in from the distance, grows into the full front view, then the picture starts again */}
          <circle cx="130" cy="48" r="43" className="m-bezel" />
          <circle cx="130" cy="48" r="36" className="m-fill" opacity=".08" />
          <circle cx="130" cy="48" r="36" className="m-ring" />
          <g className="m-rays">{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = (i * 45 + 22.5) * (Math.PI / 180); return <path key={i} d={`M${(130 + 12 * Math.cos(a)).toFixed(1)} ${(48 + 12 * Math.sin(a)).toFixed(1)}L${(130 + 33 * Math.cos(a)).toFixed(1)} ${(48 + 33 * Math.sin(a)).toFixed(1)}`} className="m-ray" />; })}</g>
          <g className="m-jet">
            <rect x="55" y="14" width="150" height="68" className="m-jet-box" />
            <path d="M120 48L113 16l5-1 9 32zM140 48l7-32-5-1-9 32z" className="m-jet-tail" />
            <path d="M55 57.500L118 53h24l63 4.500v2.500L142 63h-24L55 60z" className="m-jet-wing" />
            <path d="M130 31c7 0 11 6 12 14 8 4 8 17 2 23-4 4-9 6-14 7-5-1-10-3-14-7-6-6-6-19 2-23 1-8 5-14 12-14z" className="m-jet-body" />
            <path d="M119 50l5 7-5 8-5-8zM141 50l5 7-5 8-5-8z" className="m-jet-intake" />
            <ellipse cx="130" cy="43" rx="6.500" ry="9" className="m-jet-canopy" /><ellipse cx="128" cy="39" rx="1.800" ry="4" className="m-jet-glint" />
            <circle cx="55.500" cy="58.500" r="1.800" className="m-nav r" /><circle cx="204.500" cy="58.500" r="1.800" className="m-nav g" />
          </g>
        </svg>
      );
    case "devolved":
      return (
        <svg {...base}>
          {/* the Treasury at the top, three channels of money, three flags */}
          <rect x="26" y="4" width="208" height="19" rx="9.5" className="m-bar" />
          <rect x="26" y="4" width="208" height="19" rx="9.5" className="m-bar-edge" />
          {[37, 223].map((x) => (<g key={x}><circle cx={x} cy="13.500" r="7" className="m-fill" /><text x={x} y="16.500" textAnchor="middle" className="m-coin-text m-coin-text-w">£</text></g>))}
          <text x="130" y="17" textAnchor="middle" className="m-bar-text">HM Treasury</text>
          {[44, 130, 216].map((x) => (
            <g key={x}>
              <path d={`M${x} ${x === 130 ? 24 : 22}V47`} className="m-stroke m-flow" />
              <path d={`M${x - 5} 46l5 6 5-6z`} className="m-fill" />
            </g>
          ))}
          <Flag kind="S" x={44} y={70} /><Flag kind="W" x={130} y={70} /><Flag kind="NI" x={216} y={70} />
        </svg>
      );
    case "justice":
      return (
        <svg {...base}>
          {/* a balance: a coin lands in one pan and the beam tips, then settles again */}
          <path d="M130 20V82" className="m-stroke" />
          <path d="M104 86h52" className="m-stroke m-thick" />
          <circle cx="130" cy="16" r="4.500" className="m-fill" />
          <g className="m-beam">
            <path d="M60 22h140" className="m-stroke m-thick" />
            <g className="m-pan l">
              <path d="M60 22L43 54M60 22L77 54" className="m-stroke" strokeWidth="1.600" />
              <path d="M38 54h44a22 9 0 0 1-44 0z" className="m-fill" opacity=".75" />
              <ellipse cx="60" cy="52" rx="10" ry="3.200" className="m-slab" /><ellipse cx="60" cy="48.500" rx="10" ry="3.200" className="m-slab m-slab-top" />
              <g className="m-jcoin"><circle cx="60" cy="30" r="5.500" className="m-slab m-slab-top" /><text x="60" y="33" textAnchor="middle" className="m-coin-text m-coin-text-s">£</text></g>
            </g>
            <g className="m-pan r">
              <path d="M200 22L183 54M200 22L217 54" className="m-stroke" strokeWidth="1.600" />
              <path d="M178 54h44a22 9 0 0 1-44 0z" className="m-fill" opacity=".75" />
              <rect x="190" y="41" width="20" height="13" rx="1.500" className="m-fill" opacity=".5" /><path d="M200 41v13M193 45h4M203 45h4" className="m-stroke" strokeWidth="1.200" opacity=".7" />
            </g>
          </g>
        </svg>
      );
    case "housing":
      return (
        <svg {...base}>
          {/* three homes with lit windows, and a fourth going up under a crane */}
          <path d="M0 84h260" className="m-stroke" opacity=".4" />
          {[[14, 26, 22], [50, 32, 28], [98, 24, 20]].map(([x, w, h], i) => (
            <g key={x}>
              <path d={`M${x - 3} ${84 - h}l${w / 2 + 3} -10 ${w / 2 + 3} 10z`} className="m-fill" opacity=".8" />
              <rect x={x} y={84 - h} width={w} height={h} className="m-fill" opacity=".38" />
              <rect x={x + w / 2 - 3} y="75" width="6" height="9" rx="1" className="m-fill" opacity=".85" />
              <rect x={x + 3} y={84 - h + 5} width="5.500" height="5.500" className="m-win" style={{ "--d": `${i * 0.4}s` }} />
              <rect x={x + w - 8.500} y={84 - h + 5} width="5.500" height="5.500" className="m-win" style={{ "--d": `${i * 0.4}s` }} />
            </g>
          ))}
          <path d="M150 84V64l17-11 17 11v20z" className="m-stroke m-build" pathLength="1" />
          <path d="M150 84V64l17-11 17 11v20z" className="m-fill m-built" />
          <path d="M226 84V12M200 16h52M252 16v9" className="m-stroke" strokeWidth="2" />
          <g className="m-hook"><path d="M208 16v26" className="m-stroke" strokeWidth="1.400" /><rect x="202" y="42" width="12" height="8" rx="1.500" className="m-fill" /></g>
        </svg>
      );
    case "universities":
      return (
        <svg {...base}>
          {/* a stack of books, a graduation cap thrown up and caught, and the repayment rule */}
          <path d="M26 86h118" className="m-stroke" opacity=".4" />
          <rect x="34" y="72" width="96" height="13" rx="2.500" className="m-fill" opacity=".75" />
          <rect x="43" y="59" width="78" height="13" rx="2.500" className="m-fill" opacity=".55" />
          <rect x="52" y="46" width="60" height="13" rx="2.500" className="m-fill" opacity=".4" />
          <path d="M40 78.500h84M49 65.500h66M58 52.500h48" className="m-stroke" stroke="#fff" strokeWidth="1.200" opacity=".6" />
          <g className="m-toss">
            <path d="M82 14l27 9.500-27 9.500-27-9.500z" className="m-fill" />
            <path d="M67 29v8c0 3.500 7 6 15 6s15-2.500 15-6v-8" className="m-fill" opacity=".8" />
            <path d="M109 23.500v13" className="m-stroke" strokeWidth="1.600" /><circle cx="109" cy="38.500" r="2.400" className="m-fill" />
          </g>
          <path d="M162 12v72" className="m-stroke m-lane" opacity=".5" />
          <text x="206" y="50" textAnchor="middle" className="m-text m-big">9%</text>
          <text x="206" y="64" textAnchor="middle" className="m-text m-sm">of pay above</text>
          <text x="206" y="74" textAnchor="middle" className="m-text m-sm">the threshold</text>
        </svg>
      );
    case "aid":
      return (
        <svg {...base}>
          {/* money leaving the UK for places around a globe */}
          <circle cx="184" cy="48" r="38" className="m-fill" opacity=".1" /><circle cx="184" cy="48" r="38" className="m-ring-still" />
          <ellipse cx="184" cy="48" rx="15" ry="38" className="m-ring-still" /><path d="M146 48h76M152 30h64M152 66h64" className="m-ring-still" />
          <circle cx="42" cy="48" r="8" className="m-fill" opacity=".25" /><circle cx="42" cy="48" r="4" className="m-fill m-pulse" />
          <text x="42" y="70" textAnchor="middle" className="m-text m-sm">UK</text>
          <path d="M42 48L168 30M42 48L196 68M42 48L214 44" className="m-guide" />
          {[[126, -18, 0], [154, 20, 0.5], [172, -4, 1]].map(([dx, dy, d], i) => <circle key={i} cx="42" cy="48" r="3.600" className="m-fly" style={{ "--dx": `${dx}px`, "--dy": `${dy}px`, animationDelay: `${d}s` }} />)}
          {[[168, 30], [196, 68], [214, 44]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3" className="m-fill m-pulse" style={{ "--d": `${i * 0.5}s` }} />)}
        </svg>
      );
    default: // pensions
      return (
        <svg {...base}>
          {/* people, each receiving a payment in turn */}
          {[0, 1, 2, 3].map((i) => {
            const x = 26 + i * 34;
            return (
              <g key={i}>
                <g className="m-pay" style={{ "--d": `${i * 0.7}s` }}><circle cx={x} cy="22" r="8" className="m-coin-dot" /><text x={x} y="25.5" textAnchor="middle" className="m-coin-text">£</text></g>
                <circle cx={x} cy="52" r="8.5" className="m-fill" opacity=".75" />
                <path d={`M${x - 14} 86a14 15 0 0 1 28 0z`} className="m-fill" opacity=".6" />
              </g>
            );
          })}
          <path d="M156 10v76" className="m-stroke m-lane" opacity=".5" />
          {/* the pension going up: a stack of coins that grows, with the rise beside it */}
          {[0, 1, 2, 3, 4].map((i) => <g key={i} className="m-stack" style={{ "--k": i }}><ellipse cx="204" cy={80 - i * 9} rx="22" ry="6" className="m-slab" /><path d={`M182 ${80 - i * 9}v4a22 6 0 0 0 44 0v-4`} className="m-slab-side" /></g>)}
          <g className="m-rise"><path d="M236 44l8-12 8 12M244 32v28" className="m-stroke m-thick" /></g>
          <text x="204" y="26" textAnchor="middle" className="m-text m-up">+4.8%</text>
        </svg>
      );
  }
}

export default function FundingLead({ routes, active, onPick, label }) {
  const [ref, go] = useGo(0.15);
  const route = routes.find((r) => r.key === active) ?? routes[0];
  return (
    <figure ref={ref} className="ffl" data-go={go} data-route={route.key} style={{ "--rc": route.colour }} aria-label={label}>
      <div className="ffl-tiles" role="group" aria-label="Pick where the money is going">
        {routes.map((r, i) => {
          const Icon = r.icon;
          return (
            <button key={r.key} type="button" aria-pressed={r.key === route.key} style={{ "--tc": r.colour, "--i": i, "--w": Math.max(0.04, r.scale) }} onClick={() => onPick(r.key)}>
              <span className="ffl-tile-ico" aria-hidden="true"><Icon size={20} /></span>
              <span className="ffl-tile-name">{r.label}</span>
              <b className="ffl-tile-fig">{r.fig}</b>
              <small>{r.figNote}</small>
              <i className="ffl-tile-bar" aria-hidden="true"><u /></i>
            </button>
          );
        })}
      </div>
      <div className="ffl-hero" key={route.key}>
        <div className="ffl-stagebox"><Motif name={route.motif} /></div>
        <p className="ffl-promise"><b>{route.label}</b>{route.promise}</p>
      </div>
      <ol className="ffl-pipe" key={`${route.key}-pipe`} style={{ "--n": route.stages.length }}>
        {route.stages.map((s, i) => (
          <li key={s.title} className="ffl-stage" style={{ "--i": i }}>
            <span className="ffl-who">{s.who}</span>
            <b>{s.title}</b>
            {s.figure ? <strong className="ffl-fig">{s.figure}</strong> : <span className="ffl-fig" aria-hidden="true" />}
            <p>{s.text}</p>
            {i < route.stages.length - 1 && <span className="ffl-pipe-link" aria-hidden="true"><i /></span>}
          </li>
        ))}
      </ol>
      <p className="ffl-src">
        {route.note && <span>{route.note} </span>}
        {route.source && <a href={route.source.url} target="_blank" rel="noopener noreferrer">{route.source.label}</a>}
      </p>
    </figure>
  );
}
