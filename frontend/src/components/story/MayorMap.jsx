/** @jsxImportSource react */
import { useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import map from "../../data/mayorMap.json";
import reps from "../../data/representatives.json";
import portraits from "../../data/repPortraits.json";
import { closeInlets, edgeOf, mayorAreas, partyOf, viewFor } from "../../lib/mayorAreas";
import { repPhoto } from "../../lib/repPortrait";
import { tween } from "../../lib/tween";
import { lowData } from "../../lib/lowData";
import CouncilPanel from "./CouncilPanel";
import "../../mayormap.css";

// England's regional mayors on a map of the UK: each mayor's area in its own colour (or their party's). Choosing one, from the map or the list, moves in on it and says who the
// mayor is and which councils are inside; pressing a council opens who runs it and its MPs (CouncilPanel.jsx). Names and areas come from the daily data (representatives.json), so a new mayor appears by itself.
const BY_AREA = ["#3B7DD8", "#C2415D", "#1F9D6B", "#E07A12", "#8A4FC0", "#1F9D9D", "#B8860B", "#D1497A", "#4C5FA8", "#3F8F5F", "#D14B32", "#6B8E23", "#0E7490", "#A0522D", "#7C3AED", "#BE185D"];
const BY_PARTY = { Labour: "#D3362E", Conservative: "#2F6FD6", "Reform UK": "#12A6B8", "Liberal Democrats": "#E89A1C", "Green Party": "#3F8F5F", Independent: "#6E7B95" };
const day = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/London" });

// The mayor's photograph in a ring of their area's colour, or their initials where no freely licensed photo is held.
function Face({ name, size }) {
  const photo = repPhoto(portraits.people, "mayor", name);
  return (
    <span className="mym-face" data-size={size} aria-hidden="true">
      {photo ? <img src={photo.src} alt="" loading="lazy" decoding="async" /> : <span>{name.split(" ").map((w) => w[0]).slice(0, 2).join("")}</span>}
    </span>
  );
}

export default function MayorMap() {
  const { areas, unmapped } = useMemo(() => mayorAreas(reps.mayors, reps.councilAuthority, map.districts), []);
  const inArea = useMemo(() => new Set(areas.flatMap((a) => a.councils)), [areas]);
  // each area as one shape: the councils inside share their borders exactly, so only the rim is left, with hair-thin river mouths closed over
  const shapes = useMemo(() => new Map(areas.map((a) => [a.key, closeInlets(edgeOf([a.d]))])), [areas]);
  const land = useMemo(() => [...map.behind.map(([, d]) => d), ...map.districts.map(([, , d]) => d)].join(""), []);
  const rest = useMemo(() => map.districts.filter(([, name]) => !inArea.has(name)).map(([, , d]) => d).join(""), [inArea]);
  const [picked, setPicked] = useState(null);
  const [hover, setHover] = useState(null);
  const [by, setBy] = useState("area");
  const [council, setCouncil] = useState(null);
  const district = useMemo(() => new Map(map.districts.map(([code, name, d]) => [name, { code, name, d }])), []);
  const still = useReducedMotion() || lowData();
  const svg = useRef(null);
  const view = useRef([0, 0, map.width, map.height]);
  const chosen = areas.find((a) => a.key === picked) ?? null;
  // a council belongs to the area it was opened from: it closes when another area, or the whole country, is shown
  const open = council && chosen?.councils.includes(council) ? district.get(council) : null;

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
  const choose = (key) => { setCouncil(null); setPicked((p) => (p === key ? null : key)); };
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
            <path className="mym-shadow" d={land} transform="translate(4 6)" />
            {map.behind.map(([name, d]) => <path key={name} className="mym-behind" d={d} />)}
            <path className="mym-none" d={rest} />
            {areas.map((a, i) => (
              <path key={a.key} className="mym-area" fillRule="evenodd" d={shapes.get(a.key)} data-state={picked || hover ? (a.key === picked || a.key === hover ? "on" : "off") : undefined} style={{ "--c": colour(a, i) }}
                onClick={() => choose(a.key)} onPointerEnter={(e) => { if (e.pointerType === "mouse") setHover(a.key); }} onPointerLeave={() => setHover(null)} />
            ))}
            {areas.map((a) => <path key={a.key} className="mym-rim" d={shapes.get(a.key)} />)}
            {[hover, picked].filter(Boolean).map((key, i) => (
              <g key={`${key}-${i}`} className="mym-lift" data-picked={key === picked ? "1" : undefined}>
                <path className="mym-halo" d={shapes.get(key)} />
                <path className="mym-ring" d={shapes.get(key)} />
              </g>
            ))}
            {open && <path key={open.code} className="mym-one" d={open.d} />}
          </svg>
          {(() => {
            const shown = areas.find((a) => a.key === hover) ?? chosen;
            return (
              <p className="mym-tip" aria-hidden="true" data-who={shown ? "1" : undefined} style={shown ? { "--c": colour(shown, areas.indexOf(shown)) } : undefined}>
                {shown ? <><Face key={shown.key} name={shown.name} size="tip" /><span><b>{shown.area}</b><small>{shown.name}</small></span></> : "Grey areas have no regional mayor"}
              </p>
            );
          })()}
          {chosen && <button type="button" className="mym-back" onClick={() => { setCouncil(null); setPicked(null); }}>Show the whole country</button>}
        </figure>

        <div className="mym-side">
          <div className="mym-card" aria-live="polite" style={chosen ? { "--c": colour(chosen, areas.indexOf(chosen)) } : undefined} data-on={chosen ? "1" : undefined}>
            {chosen ? (
              <>
                <div className="mym-top">
                  <Face key={chosen.key} name={chosen.name} size="big" />
                  <div>
                    <h3>{chosen.post}</h3>
                    <p className="mym-who"><b>{chosen.name}</b><span>{chosen.party}</span></p>
                    <p className="mym-next">{chosen.next ? `Next election: ${chosen.next}` : "Next election not yet set"}</p>
                  </div>
                </div>
                <p className="mym-sub">{chosen.councils.length === 33 && chosen.area === "London" ? "The 32 boroughs and the City of London" : `The ${chosen.councils.length} council areas inside`}</p>
                <p className="mym-press">Press one to see who runs it and its MPs.</p>
                <ul className="mym-councils">
                  {chosen.councils.map((c) => <li key={c}><button type="button" aria-expanded={open?.name === c} onClick={() => setCouncil((was) => (was === c ? null : c))}>{c}</button></li>)}
                </ul>
                {(() => {
                  const photo = repPhoto(portraits.people, "mayor", chosen.name);
                  return photo && <p className="mym-credit">Photo: {photo.page ? <a href={photo.page} target="_blank" rel="noreferrer">{photo.credit}</a> : photo.credit}{photo.licence ? `, ${photo.licence}` : ""}</p>;
                })()}
              </>
            ) : (
              <p className="mym-hint">Pick an area to see its mayor and the councils inside it.</p>
            )}
          </div>
          <ul className="mym-list">
            {areas.map((a, i) => (
              <li key={a.key}>
                <button type="button" aria-pressed={picked === a.key} onClick={() => fromList(a.key)} onPointerEnter={(e) => { if (e.pointerType === "mouse") setHover(a.key); }} onPointerLeave={() => setHover(null)} style={{ "--c": colour(a, i) }}>
                  <Face name={a.name} />
                  <span><b>{a.area}</b><small>{a.name}</small></span>
                </button>
              </li>
            ))}
          </ul>
          {by === "party" && <p className="mym-key">{parties.map((p) => <span key={p} style={{ "--c": BY_PARTY[p] ?? "#6E7B95" }}><i aria-hidden="true" />{p}</span>)}</p>}
        </div>
        {/* under the map and list on a wide screen; on a phone, straight under the mayor's card (mayormap.css) */}
        {open && <div className="mym-panel"><CouncilPanel key={open.code} code={open.code} name={open.name} still={still} onClose={() => setCouncil(null)} /></div>}
      </div>
      {unmapped.length > 0 && <p className="mym-small">Not yet drawn: {unmapped.map((m) => `${m.post.replace(/^Mayor of (the )?/, "")} (${m.name})`).join(", ")}.</p>}
      <p className="mym-small">Mayors as listed on {day(reps.checked)}, checked daily. {map.attribution}</p>
    </div>
  );
}
