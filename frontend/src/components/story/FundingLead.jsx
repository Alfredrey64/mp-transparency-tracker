/** @jsxImportSource react */
import { useGo } from "./useGo";
import "../../fundingart.css";

// The top of the funding page: a row of tiles (one for each service, with a bar for the size of its budget), then a picture that belongs to the service chosen, then the route its money takes.
// Choosing a tile changes the colour of the whole page, the picture and the stages, and everything below it.
//   routes  [{ key, label, colour, icon, fig, figNote, scale, promise, motif, stages: [{ who, title, figure, text }], source, note }]   scale is the tile's bar, 0 to 1
//   active  the key of the chosen route; onPick(key) chooses another

// A small moving picture for each service. They only use transform, opacity and stroke offsets, and stand still for anyone who has asked for calmer motion.
function Motif({ name }) {
  const base = { viewBox: "0 0 260 96", className: "ffl-motif", "aria-hidden": "true", focusable: "false" };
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
          {[[18, 40], [70, 56], [122, 34], [174, 50]].map(([x, h], i) => (
            <g key={i}><rect x={x} y={86 - h} width="40" height={h} rx="4" className="m-fill" opacity=".35" /><path d={`M${x + 10} ${86 - h + 10}h6m8 0h6m-20 14h6m8 0h6`} className="m-stroke" /></g>
          ))}
          {[0, 1, 2].map((i) => <circle key={i} cx={52 + i * 70} cy="8" r="6" className="m-fill m-drop" style={{ "--d": `${i * 0.5}s` }} />)}
          <path d="M6 86h248" className="m-stroke" />
        </svg>
      );
    case "police":
      return (
        <svg {...base}>
          <rect x="40" y="46" width="170" height="30" rx="10" className="m-fill" opacity=".3" />
          <path d="M70 46l16-18h78l18 18" className="m-stroke m-thick" />
          <rect x="108" y="18" width="14" height="9" rx="3" className="m-light a" />
          <rect x="128" y="18" width="14" height="9" rx="3" className="m-light b" />
          <circle cx="76" cy="78" r="9" className="m-fill" /><circle cx="176" cy="78" r="9" className="m-fill" />
          <path d="M20 90h220" className="m-stroke" />
        </svg>
      );
    case "roads":
      return (
        <svg {...base}>
          <path d="M0 30l260 0M0 82h260" className="m-stroke" />
          <path d="M0 56h260" className="m-stroke m-lane" />
          <g className="m-car" style={{ "--d": "0s" }}><rect x="-50" y="38" width="34" height="14" rx="5" className="m-fill" /></g>
          <g className="m-car" style={{ "--d": "-2.2s" }}><rect x="-50" y="62" width="40" height="15" rx="5" className="m-fill" opacity=".6" /></g>
        </svg>
      );
    case "defence":
      return (
        <svg {...base}>
          <path d="M130 8l46 16v26c0 24-18 38-46 46-28-8-46-22-46-46V24z" className="m-fill" opacity=".18" />
          <path d="M130 8l46 16v26c0 24-18 38-46 46-28-8-46-22-46-46V24z" className="m-stroke m-thick" />
          <path d="M108 52l16 16 30-32" className="m-stroke m-thick" />
          <circle cx="130" cy="50" r="44" className="m-ring" />
        </svg>
      );
    case "devolved":
      return (
        <svg {...base}>
          <rect x="20" y="8" width="220" height="14" rx="7" className="m-fill" opacity=".25" />
          {[[44, "S"], [130, "W"], [216, "NI"]].map(([x, t], i) => (
            <g key={t}>
              <path d={`M${x} 22v30`} className="m-stroke m-lane" />
              <circle cx={x} cy="68" r="20" className="m-fill m-pulse" opacity=".35" style={{ "--d": `${i * 0.4}s` }} />
              <text x={x} y="74" textAnchor="middle" className="m-text">{t}</text>
            </g>
          ))}
        </svg>
      );
    default: // pensions
      return (
        <svg {...base}>
          {[0, 1, 2, 3].map((i) => <circle key={i} cx={96 + i * 22} cy="8" r="7" className="m-fill m-drop" style={{ "--d": `${i * 0.4}s` }} />)}
          <path d="M130 30a56 40 0 0 1 56 40H74a56 40 0 0 1 56-40z" className="m-fill" opacity=".3" />
          <path d="M130 30a56 40 0 0 1 56 40H74a56 40 0 0 1 56-40zM130 70v14a6 6 0 0 1-12 0" className="m-stroke m-thick" />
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
        <Motif name={route.motif} />
        <p className="ffl-promise"><b>{route.label}</b>{route.promise}</p>
      </div>
      <ol className="ffl-pipe" key={`${route.key}-pipe`} style={{ "--n": route.stages.length }}>
        {route.stages.map((s, i) => (
          <li key={s.title} className="ffl-stage" style={{ "--i": i }}>
            <span className="ffl-who">{s.who}</span>
            <b>{s.title}</b>
            {s.figure && <strong className="ffl-fig">{s.figure}</strong>}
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
