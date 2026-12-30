// The small map on an MP's banner: their part of the country drawn large, a pin on the constituency, and the whole UK in the corner to show where that part is.
// On a phone there is only room for a small round one, so it shows the whole UK.
// The outlines are fetched only when a profile is opened.
import { useEffect, useState } from "react";
import { navigate } from "../lib/route";
import { seatPlace } from "../lib/seatPlace";

let files;
const load = () => (files ??= Promise.all([import("../data/regionMap.json"), import("../data/constituencyPlaces.json")]).then(([m, p]) => ({ map: m.default, places: p.default })));

export default function SeatMap({ constituency, colour }) {
  const [data, setData] = useState(null);
  useEffect(() => {
    let off = false;
    load().then((d) => { if (!off) setData(d); }).catch(() => { files = undefined; });
    return () => { off = true; };
  }, []);
  const at = data && seatPlace(data.map, data.places, constituency);
  // The card keeps its room while the outlines arrive, so nothing beside it moves.
  if (!at) return <div className="smap smap-wait" aria-hidden="true" />;
  const [x, y] = at.point;
  const unit = at.view[2] / 260; // one screen pixel, near enough, in map units
  return (
    <button type="button" className="smap" style={{ "--sm": colour }} onClick={() => navigate(`#/constituency/${encodeURIComponent(constituency)}`)} aria-label={`${constituency} is in ${at.region.name}. Open the constituency page.`}>
      <span className="smap-view">
        <svg className="smap-zoom" viewBox={at.view.join(" ")} aria-hidden="true">
          {data.map.regions.map((r) => <path key={r.key} d={r.d} className={r.key === at.region.key ? "smap-here" : "smap-land"} />)}
          <circle className="smap-ping" cx={x} cy={y} r={unit * 9} />
          <g transform={`translate(${x} ${y}) scale(${unit})`}>
            <g className="smap-pin">
              <ellipse cy="0" rx="6" ry="2.4" fill="rgba(0,0,0,.35)" />
              <path d="M0 0C-4-8-12-13-12-22a12 12 0 1 1 24 0C12-13 4-8 0 0z" fill="#fff" />
              <circle cy="-22" r="5" fill="var(--sm)" />
            </g>
          </g>
        </svg>
        {/* The whole UK: in the corner to say where that part is, and on a phone it is the map. */}
        <span className="smap-uk">
          <svg viewBox={`0 0 ${data.map.width} ${data.map.height}`} aria-hidden="true">
            {data.map.regions.map((r) => <path key={r.key} d={r.d} className={r.key === at.region.key ? "smap-here" : "smap-land"} />)}
            <circle cx={x} cy={y} r="24" fill="#fff" stroke="#0B1B33" strokeWidth="11" />
          </svg>
        </span>
        <span className="smap-name">{at.region.name}</span>
      </span>
    </button>
  );
}
