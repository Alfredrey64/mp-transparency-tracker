/** @jsxImportSource react */
import { useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import map from "../../data/mayorMap.json";
import reps from "../../data/representatives.json";
import { mayorAreas, partyOf, viewFor } from "../../lib/mayorAreas";
import { tween } from "../../lib/tween";
import { lowData } from "../../lib/lowData";
import "../../mayormap.css";

// England's regional mayors on a map of the UK: each mayor's area in its own colour (or their party's). Choosing one, from the map or the list, moves in on it and says who the
// mayor is and which councils are inside. Names and areas come from the daily data (representatives.json), so a new mayor appears by itself.
const BY_AREA = ["#3B7DD8", "#C2415D", "#1F9D6B", "#E07A12", "#8A4FC0", "#1F9D9D", "#B8860B", "#D1497A", "#4C5FA8", "#3F8F5F", "#D14B32", "#6B8E23", "#0E7490", "#A0522D", "#7C3AED", "#BE185D"];
const BY_PARTY = { Labour: "#D3362E", Conservative: "#2F6FD6", "Reform UK": "#12A6B8", "Liberal Democrats": "#E89A1C", "Green Party": "#3F8F5F", Independent: "#6E7B95" };
const day = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/London" });

export default function MayorMap() {
  const { areas, unmapped } = useMemo(() => mayorAreas(reps.mayors, reps.councilAuthority, map.districts), []);
  const inArea = useMemo(() => new Set(areas.flatMap((a) => a.councils)), [areas]);
  const rest = useMemo(() => map.districts.filter(([, name]) => !inArea.has(name)).map(([, , d]) => d).join(""), [inArea]);
  const [picked, setPicked] = useState(null);
  const [hover, setHover] = useState(null);
  const [by, setBy] = useState("area");
  const still = useReducedMotion() || lowData();
  const svg = useRef(null);
  const view = useRef([0, 0, map.width, map.height]);
  const chosen = areas.find((a) => a.key === picked) ?? null;

  // glide the view to the chosen area (or back out), by writing the viewBox directly: the outlines are not redrawn for each frame
  useEffect(() => {
    const from = view.current;
    const to = viewFor(chosen?.box, map.width, map.height);
    const set = (t) => { view.current = from.map((v, i) => v + (to[i] - v) * t); svg.current?.setAttribute("viewBox", view.current.map((v) => v.toFixed(1)).join(" ")); };
    if (still || document.documentElement.hasAttribute("data-calm")) { set(1); return undefined; }
    const run = tween(0, 1, { duration: 0.8, ease: "easeInOut", onUpdate: set });
    return () => run.stop();
  }, [chosen, still]);

  const colour = (a, i) => (by === "party" ? BY_PARTY[partyOf(a.party)] ?? "#6E7B95" : BY_AREA[i % BY_AREA.length]);
  const mapBox = useRef(null);
  const choose = (key) => setPicked((p) => (p === key ? null : key));
  // on a phone the list is below the map: take the reader back up to watch it move in and to read the card under it
  const fromList = (key) => {
    choose(key);
    if (picked !== key && window.matchMedia?.("(max-width: 760px)").matches) requestAnimationFrame(() => mapBox.current?.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" }));
  };
  const parties = [...new Set(areas.map((a) => partyOf(a.party)))].sort();

  return (
    <div className="mym">
      <div className="mym-head">
        <p><b>{areas.length + unmapped.length} areas of England have a regional mayor.</b> Choose one on the map or in the list.</p>
        <div className="mym-by" role="group" aria-label="Colour the map by">
          {[["area", "By area"], ["party", "By mayor’s party"]].map(([k, label]) => <button key={k} type="button" aria-pressed={by === k} onClick={() => setBy(k)}>{label}</button>)}
        </div>
      </div>

      <div className="mym-body">
        <figure className="mym-map" ref={mapBox}>
          <svg ref={svg} viewBox={`0 0 ${map.width} ${map.height}`} role="img" aria-label={`Map of the United Kingdom showing the areas with regional mayors: ${areas.map((a) => a.area).join(", ")}. The list beside it gives each one.`}>
            {map.behind.map(([name, d]) => <path key={name} className="mym-behind" d={d} />)}
            <path className="mym-none" d={rest} />
            {areas.map((a, i) => (
              <g key={a.key} className="mym-area" data-state={picked || hover ? (a.key === picked || a.key === hover ? "on" : "off") : undefined} style={{ "--c": colour(a, i) }}
                onClick={() => choose(a.key)} onPointerEnter={(e) => { if (e.pointerType === "mouse") setHover(a.key); }} onPointerLeave={() => setHover(null)}>
                <path className="mym-edge" d={a.d} />
                <path className="mym-fill" d={a.d} />
              </g>
            ))}
          </svg>
          <p className="mym-tip" aria-hidden="true">{hover ? areas.find((a) => a.key === hover)?.area : chosen ? chosen.area : "Grey areas have no regional mayor"}</p>
          {chosen && <button type="button" className="mym-back" onClick={() => setPicked(null)}>Show the whole country</button>}
        </figure>

        <div className="mym-side">
          <div className="mym-card" aria-live="polite" style={chosen ? { "--c": colour(chosen, areas.indexOf(chosen)) } : undefined} data-on={chosen ? "1" : undefined}>
            {chosen ? (
              <>
                <h3>{chosen.post}</h3>
                <p className="mym-who"><b>{chosen.name}</b><span>{chosen.party}</span></p>
                <p className="mym-next">{chosen.next ? `Next election: ${chosen.next}` : "Next election not yet set"}</p>
                <p className="mym-sub">{chosen.councils.length === 33 && chosen.area === "London" ? "The 32 boroughs and the City of London" : `The ${chosen.councils.length} council areas inside`}</p>
                <ul className="mym-councils">{chosen.councils.map((c) => <li key={c}>{c}</li>)}</ul>
              </>
            ) : (
              <p className="mym-hint">Pick an area to see its mayor and the councils inside it.</p>
            )}
          </div>
          <ul className="mym-list">
            {areas.map((a, i) => (
              <li key={a.key}>
                <button type="button" aria-pressed={picked === a.key} onClick={() => fromList(a.key)} onPointerEnter={(e) => { if (e.pointerType === "mouse") setHover(a.key); }} onPointerLeave={() => setHover(null)} style={{ "--c": colour(a, i) }}>
                  <i aria-hidden="true" />
                  <span><b>{a.area}</b><small>{a.name}</small></span>
                </button>
              </li>
            ))}
          </ul>
          {by === "party" && <p className="mym-key">{parties.map((p) => <span key={p} style={{ "--c": BY_PARTY[p] ?? "#6E7B95" }}><i aria-hidden="true" />{p}</span>)}</p>}
        </div>
      </div>
      {unmapped.length > 0 && <p className="mym-small">Not yet drawn: {unmapped.map((m) => `${m.post.replace(/^Mayor of (the )?/, "")} (${m.name})`).join(", ")}.</p>}
      <p className="mym-small">Mayors as listed on {day(reps.checked)}, checked daily. {map.attribution}</p>
    </div>
  );
}
