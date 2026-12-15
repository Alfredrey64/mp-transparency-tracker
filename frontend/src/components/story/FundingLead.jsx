/** @jsxImportSource react */
import { useGo } from "./useGo";
import "../../fundingart.css";

// The top of the funding page: a row of tiles (one for each service, with a bar for the size of its budget), then a picture that belongs to the service chosen, then the route its money takes.
// Choosing a tile changes the colour of the whole page, the picture and the stages, and everything below it.
//   routes  [{ key, label, colour, icon, fig, figNote, scale, promise, motif, stages: [{ who, title, figure, text }], source, note }]   scale is the tile's bar, 0 to 1
//   active  the key of the chosen route; onPick(key) chooses another

// A small moving picture for each service, drawn in a 260 by 96 box that the page centres in its own panel. They only use transform, opacity and stroke offsets, and stand still for anyone who has asked for calmer motion.

// A car seen from above, nose to the right: body, bonnet, windscreen, roof, rear window, headlights and tail lights.
function CarTop({ x, y, tone = 1, flip = false, speed = 5, delay = 0, rest = 100 }) {
  return (
    <g className={flip ? "m-car back" : "m-car"} style={{ "--t": `${speed}s`, "--d": `${delay}s`, "--sx": `${rest}px` }}>
      <g transform={flip ? `translate(${x + 24} ${y}) scale(-1 1)` : `translate(${x} ${y})`}>
        <rect x="3" y="-1.2" width="5" height="2" rx="1" className="m-wheel" /><rect x="16" y="-1.2" width="5" height="2" rx="1" className="m-wheel" />
        <rect x="3" y="10.2" width="5" height="2" rx="1" className="m-wheel" /><rect x="16" y="10.2" width="5" height="2" rx="1" className="m-wheel" />
        <rect width="24" height="11" rx="4.5" className={`m-body t${tone}`} />
        <path d="M15.5 1.8l3.2 1.6v4.2l-3.2 1.6z" className="m-glass" />
        <path d="M5.4 2.4l-1.6 1.4v3.4l1.6 1.4z" className="m-glass" />
        <rect x="7" y="2" width="7.2" height="7" rx="1.6" className="m-roof" />
        <rect x="22" y="1.2" width="2" height="2.6" rx="1" className="m-lamp" /><rect x="22" y="7.2" width="2" height="2.6" rx="1" className="m-lamp" />
        <rect x="0" y="1.4" width="1.4" height="2.4" rx=".7" className="m-tail" /><rect x="0" y="7.2" width="1.4" height="2.4" rx=".7" className="m-tail" />
      </g>
    </g>
  );
}

// Three national flags, drawn small: the Saltire, the Welsh Dragon and the Ulster Banner.
function Flag({ kind, x, y }) {
  const L = -21, R = 21, T = -14, B = 14;
  return (
    <g transform={`translate(${x} ${y}) scale(1.3)`}>
      <g className="m-wave">
        {kind === "S" && (
          <>
            <rect x={L} y={T} width="42" height="28" rx="2.5" fill="#0A58B5" />
            <path d={`M${L} ${T}h6L${R} ${B - 4.5}V${B}h-6L${L} ${T + 4.5}z M${R} ${T}h-6L${L} ${B - 4.5}V${B}h6L${R} ${T + 4.5}z`} fill="#fff" />
          </>
        )}
        {kind === "W" && (
          <>
            <rect x={L} y={T} width="42" height="14" fill="#fff" />
            <rect x={L} y="0" width="42" height="14" fill="#1B9A4C" />
            <g fill="#D3202B" stroke="#D3202B" strokeLinecap="round" strokeLinejoin="round">
              <path d="M-4 0L-7-9 -2-5 0-11 3-4z" stroke="none" />
              <path d="M-13 6C-11 1-6 2-3 3S3 2 5-1" fill="none" strokeWidth="2.6" />
              <path d="M5-1C7-3 8-5 9-8" fill="none" strokeWidth="2.4" />
              <ellipse cx="10" cy="-8.4" rx="3.3" ry="2" stroke="none" />
              <path d="M12.5-9l4-1.2M13-7.6l3.4.6M9-10.4l-1.6-2.6" fill="none" strokeWidth="1.1" />
              <path d="M-3 3L-5 8M3 2L4 7" fill="none" strokeWidth="1.8" />
              <path d="M-13 6l-3-2" fill="none" strokeWidth="1.8" />
            </g>
            <rect x={L} y={T} width="42" height="28" rx="2.5" fill="none" className="m-flag-edge" />
          </>
        )}
        {kind === "NI" && (
          <>
            <rect x={L} y={T} width="42" height="28" rx="2.5" fill="#fff" />
            <rect x={L} y="-2.6" width="42" height="5.2" fill="#C8102E" />
            <rect x="-2.6" y={T} width="5.2" height="28" fill="#C8102E" />
            <path d="M0-8.5l2.3 4 4.6-.1-2.3 4 2.3 4-4.6-.1L0 8.5l-2.3-4-4.6.1 2.3-4-2.3-4 4.6.1z" fill="#fff" />
            <path d="M-2.2 3V-1l1-1.4.8 1.2.8-1.4 1 1.6V3z" fill="#C8102E" />
            <path d="M-2.6-10.4h5.2l.4-2.2-1.6 1-1.4-1.6-1.4 1.6-1.6-1z" fill="#E8B730" />
            <rect x={L} y={T} width="42" height="28" rx="2.5" fill="none" className="m-flag-edge" />
          </>
        )}
      </g>
    </g>
  );
}

function Motif({ name }) {
  const base = { viewBox: "0 0 260 96", className: "ffl-motif", "aria-hidden": "true", focusable: "false", "data-m": name };
  switch (name) {
    case "nhs":
      return (
        <svg {...base}>
          <rect x="6" y="14" width="64" height="64" rx="16" className="m-fill" opacity=".14" />
          <path d="M38 28v36M20 46h36" className="m-stroke m-thick" />
          <path d="M80 46h30l9-22 14 46 11-34 8 10h38" className="m-stroke m-beat" pathLength="1" />
          <circle cx="226" cy="46" r="5" className="m-fill m-pulse" />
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
          {/* three streams of money landing on the town hall's roof: council tax, business rates and grants */}
          {[[108, "c1"], [130, "c2"], [152, "c3"]].map(([x, c], i) => (
            <g key={x} className={`m-coin ${c}`} style={{ "--d": `${i * 0.55}s`, "--dy": "20px" }}><circle cx={x} cy="3" r="3.6" /><path d={`M${x - 1.2} 1.6h2.4M${x - 1.2} 4.4h2.4`} className="m-coin-mark" /></g>
          ))}
          {/* town hall */}
          <path d="M82 40L130 17l48 23z" className="m-fill" opacity=".5" />
          <path d="M82 40L130 17l48 23z" className="m-stroke" />
          <circle cx="130" cy="31" r="6.2" className="m-clock" />
          <g className="m-hand m-hour"><path d="M130 31v-3.2" className="m-stroke" /></g>
          <g className="m-hand m-min"><path d="M130 31v-4.6" className="m-stroke" /></g>
          <rect x="84" y="40" width="92" height="5" rx="1.5" className="m-fill" opacity=".7" />
          {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={89 + i * 16.5} y="46" width="6" height="31" rx="1.6" className="m-fill" opacity=".4" />)}
          <rect x="80" y="77" width="100" height="4.5" rx="1.5" className="m-fill" opacity=".7" />
          <rect x="76" y="81.5" width="108" height="4.5" rx="1.5" className="m-fill" opacity=".9" />
          <path d="M120 77V58a10 10 0 0 1 20 0v19z" className="m-door" />
          <path d="M130 17V6" className="m-stroke" />
          <path d="M130 6.5l13 3.4-13 3.4z" className="m-fill m-flagwave" />
          {/* homes on the left, flats on the right, windows that light up in turn */}
          <path d="M14 60l15-12 15 12z" className="m-fill" opacity=".5" /><rect x="17" y="60" width="24" height="26" className="m-fill" opacity=".3" />
          <rect x="22" y="66" width="5" height="6" rx="1" className="m-win" style={{ "--d": "0s" }} /><rect x="31" y="66" width="5" height="6" rx="1" className="m-win" style={{ "--d": ".9s" }} />
          <path d="M46 68l12-9 12 9z" className="m-fill" opacity=".5" /><rect x="48" y="68" width="20" height="18" className="m-fill" opacity=".3" /><rect x="54" y="73" width="5" height="6" rx="1" className="m-win" style={{ "--d": ".4s" }} />
          <rect x="192" y="40" width="30" height="46" rx="2" className="m-fill" opacity=".3" />
          {[0, 1, 2].map((r) => [0, 1].map((c) => <rect key={`${r}${c}`} x={198 + c * 12} y={46 + r * 13} width="6" height="7" rx="1" className="m-win" style={{ "--d": `${(r * 2 + c) * 0.35}s` }} />))}
          <rect x="228" y="58" width="22" height="28" rx="2" className="m-fill" opacity=".22" />
          <rect x="234" y="64" width="5" height="6" rx="1" className="m-win" style={{ "--d": "1.2s" }} /><rect x="243" y="64" width="5" height="6" rx="1" className="m-win" style={{ "--d": ".2s" }} />
          <path d="M4 86h252" className="m-stroke" />
        </svg>
      );
    case "police":
      return (
        <svg {...base}>
          {/* the road, and streaks that show the speed */}
          <path d="M0 88h260" className="m-stroke" opacity=".5" />
          <path d="M0 93h260" className="m-stroke m-lane" opacity=".5" />
          {[[22, 40], [10, 52], [26, 64]].map(([x, y], i) => <path key={i} d={`M${x} ${y}h30`} className="m-stroke m-streak" style={{ "--d": `${i * 0.25}s` }} />)}
          <ellipse cx="136" cy="87" rx="86" ry="3.6" className="m-fill" opacity=".16" />
          <g className="m-pcar">
            {/* light bar halos, then the car */}
            <circle cx="121" cy="22" r="16" className="m-halo a" /><circle cx="143" cy="22" r="16" className="m-halo b" />
            <path d="M52 74V62c0-6 4-10 12-11l24-4 12-16c3-3 6-4 10-4h44c5 0 9 2 12 6l16 14 22 4c7 1 12 6 12 12v12h-10a14 14 0 0 0-28 0H92a14 14 0 0 0-28 0z" className="m-pbody" />
            <path d="M104 47l10-13c2-2 4-3 7-3h13v16zM139 31h10c3 0 5 1 7 3l12 13h-29z" className="m-pglass" />
            <rect x="112" y="22" width="18" height="7" rx="2.4" className="m-light a" /><rect x="134" y="22" width="18" height="7" rx="2.4" className="m-light b" />
            {[0, 1].flatMap((row) => Array.from({ length: 19 }, (_, i) => <rect key={`${row}-${i}`} x={56 + i * 9.2} y={61 + row * 6} width="9.2" height="6" className={(i + row) % 2 ? "m-bat a" : "m-bat b"} />))}
            <text x="104" y="57" className="m-ptext">POLICE</text>
            <rect x="226" y="54" width="6" height="5" rx="1.5" className="m-lamp" /><rect x="50" y="56" width="4" height="5" rx="1.5" className="m-tail" />
            {[78, 186].map((cx) => (
              <g key={cx}>
                <circle cx={cx} cy="76" r="12" className="m-tyre" />
                <g className="m-spin" style={{ transformOrigin: `${cx}px 76px` }}>
                  <circle cx={cx} cy="76" r="6.4" className="m-hub" />
                  <path d={`M${cx} 70v12M${cx - 6} 76h12M${cx - 4.3} 71.7l8.6 8.6M${cx + 4.3} 71.7l-8.6 8.6`} className="m-spoke" />
                </g>
              </g>
            ))}
          </g>
        </svg>
      );
    case "roads":
      return (
        <svg {...base}>
          {/* a dual carriageway from above: hard shoulders, two lanes each way and a barrier between them */}
          <rect x="0" y="10" width="260" height="76" className="m-fill" opacity=".13" />
          <path d="M0 14h260M0 82h260" className="m-stroke" opacity=".7" />
          <rect x="0" y="45" width="260" height="6" className="m-fill" opacity=".5" />
          <path d="M0 30h260M0 66h260" className="m-stroke m-lane" opacity=".55" />
          <CarTop x={0} y={17} tone={1} speed={5.2} delay={-1} rest={44} />
          <CarTop x={0} y={34} tone={2} speed={4.2} delay={-3.2} rest={150} />
          <CarTop x={0} y={34} tone={3} speed={4.2} delay={-0.5} rest={210} />
          <CarTop x={0} y={53} tone={4} flip speed={4.6} delay={-2} rest={70} />
          <CarTop x={0} y={70} tone={2} flip speed={5.6} delay={-4} rest={170} />
          <CarTop x={0} y={53} tone={1} flip speed={4.6} delay={-0.4} rest={230} />
        </svg>
      );
    case "defence":
      return (
        <svg {...base}>
          <defs>
            <linearGradient id="fflSweep" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stopColor="currentColor" stopOpacity=".55" /><stop offset="1" stopColor="currentColor" stopOpacity="0" /></linearGradient>
          </defs>
          {/* a rising budget, as two banks of bars either side of the radar */}
          {[0, 1, 2, 3, 4].map((i) => <rect key={`l${i}`} x={18 + i * 12} y={86 - (10 + i * 10)} width="8" height={10 + i * 10} rx="2" className="m-eq" style={{ "--d": `${i * 0.2}s` }} />)}
          {[0, 1, 2, 3, 4].map((i) => <rect key={`r${i}`} x={234 - i * 12} y={86 - (10 + i * 10)} width="8" height={10 + i * 10} rx="2" className="m-eq" style={{ "--d": `${i * 0.2 + 0.1}s` }} />)}
          {/* the radar */}
          <circle cx="130" cy="48" r="44" className="m-fill" opacity=".1" />
          <circle cx="130" cy="48" r="44" className="m-stroke" />
          <circle cx="130" cy="48" r="30" className="m-stroke" opacity=".5" /><circle cx="130" cy="48" r="16" className="m-stroke" opacity=".5" />
          <path d="M130 4v88M86 48h88" className="m-stroke" opacity=".3" />
          <g className="m-sweep"><path d="M130 48L174 48A44 44 0 0 0 167 24z" fill="url(#fflSweep)" /><path d="M130 48L174 48" className="m-stroke m-thick" /></g>
          {[[156, 28, 0.2], [108, 64, 1.5], [152, 66, 2.7]].map(([x, y, d], i) => <circle key={i} cx={x} cy={y} r="3" className="m-fill m-ping" style={{ "--d": `${d}s` }} />)}
          <circle cx="130" cy="48" r="44" className="m-ring" />
          {/* the shield at the centre */}
          <path d="M130 33l12 4.4v8.5c0 8-5.4 12.6-12 15-6.6-2.4-12-7-12-15v-8.5z" className="m-shield" />
          <path d="M130 38.6l2.2 4.6 5 .6-3.7 3.4 1 5-4.5-2.5-4.5 2.5 1-5-3.7-3.4 5-.6z" className="m-star" />
        </svg>
      );
    case "devolved":
      return (
        <svg {...base}>
          <rect x="22" y="6" width="216" height="16" rx="8" className="m-fill" opacity=".2" />
          <circle cx="130" cy="14" r="8" className="m-fill" opacity=".9" /><text x="130" y="18" textAnchor="middle" className="m-coin-text">£</text>
          {[44, 130, 216].map((x, i) => (
            <g key={x}>
              <path d={`M${x} 22v26`} className="m-stroke m-lane" />
              <circle cx={x} cy="24" r="3.4" className="m-fill m-ship" style={{ "--d": `${i * 0.5}s`, "--dy": "22px" }} />
            </g>
          ))}
          <Flag kind="S" x={44} y={70} /><Flag kind="W" x={130} y={70} /><Flag kind="NI" x={216} y={70} />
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
