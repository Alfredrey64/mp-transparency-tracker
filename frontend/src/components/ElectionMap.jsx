import { memo, useEffect, useMemo, useRef, useState } from "react";
import { COLORS, FONT_BODY, FONT_DISPLAY } from "../theme";
import { hexPoints, hexPosition, REGIONS } from "../lib/seatMap";
import { flatHexPoints, flatHexPosition } from "../lib/electionHistory";
import { useMapGestures } from "../lib/useMapGestures";
import { tween } from "../lib/tween";
import "../electionmap.css";
import "../mapcard.css";

// A hexagon map of the seats for the General elections page. Every seat is the same size, so a crowded city counts as much as a
// whole Highland county. `seats` is [[code, name, q, r, region]]; `paint(index)` says what colour a seat is (and an optional note for
// the hover card); the page decides what is selected. The whole map is always in view, so it never scrolls: the buttons beside it
// (or, on a phone, a first tap on the map) zoom in to one part of the country. Press and hold a seat on a phone to pin its card.

const SIZE = 1;
const DIMMED = "#9AA3B8";

const Hexes = memo(function Hexes({ cells, flat, box, region }) {
  return (
    <g>
      {cells.map((c) => (
        <polygon
          key={c.code}
          data-i={c.i}
          className="seat-sweep"
          points={(flat ? flatHexPoints : hexPoints)(c.x, c.y, SIZE * (flat ? 0.96 : 0.97))}
          fill={c.fill}
          style={{ opacity: region && c.region !== region ? 0.12 : c.dim ? 0.18 : 1, transition: "fill 0.3s, opacity 0.35s", cursor: "pointer", animationDelay: `${(((c.x - box.minX) / box.width) * 1.0).toFixed(3)}s` }}
        />
      ))}
    </g>
  );
});

// The window on the map that shows one part of it, kept the same shape as the whole so the picture never changes size.
function viewOf(cells, box, region) {
  if (!region) return [box.minX, box.minY, box.width, box.height];
  const mine = cells.filter((c) => c.region === region);
  const xs = mine.map((c) => c.x);
  const ys = mine.map((c) => c.y);
  const pad = SIZE * 2;
  let w = Math.max(...xs) - Math.min(...xs) + pad * 2;
  let h = Math.max(...ys) - Math.min(...ys) + pad * 2;
  const shape = box.width / box.height;
  if (w / h < shape) w = h * shape;
  else h = w / shape;
  return [(Math.max(...xs) + Math.min(...xs)) / 2 - w / 2, (Math.max(...ys) + Math.min(...ys)) / 2 - h / 2, w, h];
}

// How the seats in a list are coloured, most first.
function shares(list) {
  const by = new Map();
  for (const c of list) {
    const fill = c.dim ? DIMMED : c.fill;
    by.set(fill, (by.get(fill) ?? 0) + 1);
  }
  return [...by].sort((a, b) => b[1] - a[1]);
}

const still = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.calm !== undefined;

export default function ElectionMap({ seats, flat, paint, selected, onSelect, label, compact = false }) {
  const [hover, setHover] = useState(null);
  const [region, setRegion] = useState(null);
  const svg = useRef(null);
  const shown = useRef(null);

  const geometry = useMemo(() => {
    const cells = seats.map(([code, name, q, r, area], i) => ({ code, name, i, region: area, ...(flat ? flatHexPosition(q, r, SIZE) : hexPosition(q, r, SIZE)) }));
    const pad = SIZE * 1.2;
    const xs = cells.map((c) => c.x);
    const ys = cells.map((c) => c.y);
    const minX = Math.min(...xs) - pad;
    const minY = Math.min(...ys) - pad;
    return { cells, box: { minX, minY, width: Math.max(...xs) + pad - minX, height: Math.max(...ys) + pad - minY } };
  }, [seats, flat]);

  const painted = useMemo(() => geometry.cells.map((c) => ({ ...c, ...paint(c.i) })), [geometry, paint]);
  const { box } = geometry;
  const areas = useMemo(() => Object.entries(REGIONS).map(([code, name]) => {
    const list = painted.filter((c) => c.region === code);
    return { code, name, n: list.length, parts: shares(list) };
  }).filter((a) => a.n > 0), [painted]);

  // A seat chosen from somewhere else (a search, say) outside the part on show brings the whole map back.
  const [lastPick, setLastPick] = useState(selected);
  if (lastPick !== selected) {
    setLastPick(selected);
    if (region && selected != null && geometry.cells[selected]?.region !== region) setRegion(null);
  }

  // Glide to the part that was asked for.
  const target = useMemo(() => viewOf(geometry.cells, box, region), [geometry, box, region]);
  useEffect(() => {
    const el = svg.current;
    if (!el) return undefined;
    const from = shown.current ?? target;
    const set = (v) => { shown.current = v; el.setAttribute("viewBox", v.join(" ")); };
    if (still() || from.every((n, i) => n === target[i])) { set(target); return undefined; }
    const run = tween(0, 1, { duration: 0.7, ease: "easeInOut", onUpdate: (p) => set(from.map((n, i) => n + (target[i] - n) * p)) });
    return run.stop;
  }, [target]);

  const at = (e) => {
    const i = e.target?.dataset?.i;
    return i === undefined ? null : Number(i);
  };
  const g = useMapGestures({ aspect: box.width / box.height, readKey: at });

  const cardIndex = g.held ?? hover;
  const card = cardIndex != null ? painted[cardIndex] : null;
  const picked = selected != null ? painted[selected] : null;
  const outline = flat ? flatHexPoints : hexPoints;

  const map = (
    <svg
      ref={svg}
      role="img"
      aria-label={label}
      viewBox={`${box.minX} ${box.minY} ${box.width} ${box.height}`}
      style={compact ? { width: "100%", height: "auto", maxHeight: 640, display: "block", margin: "0 auto", touchAction: "manipulation" } : { aspectRatio: `${box.width} / ${box.height}` }}
      onMouseOver={(e) => { const i = at(e); if (i != null) setHover(i); }}
      onMouseLeave={() => setHover(null)}
      onClick={(e) => {
        if (g.consumeClick()) return;
        const i = at(e);
        if (g.held != null) g.clearHeld();
        if (i == null) return;
        // on a narrow screen the seats are too small to choose from the whole map, so the first tap goes to that part of the country
        if (!compact && !region && e.currentTarget.clientWidth < 520 && window.matchMedia?.("(pointer: coarse)").matches) { setRegion(painted[i].region); return; }
        onSelect?.(i);
      }}
      {...(compact ? {} : g.holdProps)}
    >
      <Hexes cells={painted} flat={flat} box={box} region={region} />
      {picked && <polygon points={outline(picked.x, picked.y, SIZE * 1.18)} fill="none" stroke={COLORS.ink} strokeWidth={region ? 0.25 : 0.4} style={{ pointerEvents: "none" }} />}
      {g.held != null && painted[g.held] && <polygon points={outline(painted[g.held].x, painted[g.held].y, SIZE * 1.3)} fill="none" stroke={COLORS.ink} strokeWidth={0.55} strokeDasharray="1.2 0.9" style={{ pointerEvents: "none" }} />}
    </svg>
  );

  const hoverCard = card && card.i !== selected && (
    <div aria-hidden="true" className="map-card" style={{ background: COLORS.paper, border: `1px solid ${COLORS.hairline}`, borderLeft: `4px solid ${card.swatch ?? COLORS.hairline}`, borderRadius: 10, padding: "7px 12px", pointerEvents: "none", boxShadow: g.held != null ? "0 10px 24px -12px rgba(0,0,0,0.5)" : "none" }}>
      <div style={{ fontFamily: FONT_DISPLAY, fontSize: 15, color: COLORS.ink, lineHeight: 1.2 }}>{card.name}</div>
      <div style={{ fontFamily: FONT_BODY, fontSize: 12, color: COLORS.inkSoft }}>{card.note}</div>
      {g.held != null && <div style={{ fontFamily: FONT_BODY, fontSize: 11, color: COLORS.inkSoft, marginTop: 2 }}>Tap the seat to select it</div>}
    </div>
  );

  // The small side-by-side maps are just the picture.
  if (compact) {
    return (
      <div style={{ position: "relative", background: COLORS.paperCard, border: `1px solid ${COLORS.hairline}`, borderRadius: 16, padding: 8 }}>
        {map}
        <div className="map-dock">{hoverCard}</div>
      </div>
    );
  }

  const button = (code, name, n, parts) => (
    <button key={code ?? "all"} type="button" className="em-area" aria-pressed={region === code} onClick={() => setRegion(code)}>
      <span>{name}<small>{n}</small></span>
      <i aria-hidden="true">{parts.map(([fill, many]) => <u key={fill} style={{ flexGrow: many, background: fill }} />)}</i>
    </button>
  );

  return (
    <div className="em">
      <div className="em-in">
        <div className="em-map">
          {map}
          <div className="map-dock">{hoverCard}</div>
        </div>
        <div className="em-side" role="group" aria-label="Zoom the map to part of the country">
          {button(null, "Whole UK", painted.length, shares(painted))}
          {areas.map((a) => button(a.code, a.name, a.n, a.parts))}
        </div>
      </div>
    </div>
  );
}
