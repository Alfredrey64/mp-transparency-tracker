/** @jsxImportSource react */
import { useGo } from "./useGo";
import "../../costyears.css";

// What each kind of cost came to in two years, side by side: for each, a striped bar for the earlier year and a solid, glossy one for the later year in the same colour, the amounts
// at the end of the bars, and a small tag for the change. Bars share one scale and grow out of the left edge, one after another, when the chart scrolls into view.
//   items       [{ label, colour, before, after, beforeText, afterText }]
//   beforeName  afterName   the two years
//   note        the small print under the chart
const change = (a, b) => {
  if (!(a > 0)) return null;
  const p = ((b - a) / a) * 100;
  if (Math.abs(p) < 0.05) return { dir: "flat", text: "No change" };
  const mag = Math.abs(p) >= 10 ? Math.round(Math.abs(p)) : Math.abs(p).toFixed(1);
  return { dir: p > 0 ? "up" : "down", text: `${p > 0 ? "Up" : "Down"} ${mag}%` };
};

export default function CostYears({ items, beforeName, afterName, note }) {
  const [ref, go] = useGo(0.15);
  const top = Math.max(...items.flatMap((i) => [i.before, i.after]));
  return (
    <figure ref={ref} className="cy" data-go={go}>
      <p className="cy-key"><span><i className="then" />{beforeName}</span><span><i className="now" />{afterName}</span></p>
      <ul className="cy-list">
        {items.map((it, k) => {
          const c = change(it.before, it.after);
          return (
            <li key={it.label} style={{ "--tc": it.colour, "--k": k }}>
              <div className="cy-head">
                <span className="cy-name"><i aria-hidden="true" />{it.label}</span>
                {c && <span className="cy-chg" data-dir={c.dir}><span aria-hidden="true">{c.dir === "up" ? "▲" : c.dir === "down" ? "▼" : "•"}</span> {c.text}</span>}
              </div>
              <div className="cy-row"><span className="cy-yr">{beforeName}</span><span className="cy-track" aria-hidden="true"><i className="then" style={{ "--w": Math.max(0.012, it.before / top) }} /></span><b>{it.beforeText}</b></div>
              <div className="cy-row"><span className="cy-yr">{afterName}</span><span className="cy-track" aria-hidden="true"><i className="now" style={{ "--w": Math.max(0.012, it.after / top) }} /></span><b className="now">{it.afterText}</b></div>
            </li>
          );
        })}
      </ul>
      {note && <figcaption>{note}</figcaption>}
    </figure>
  );
}
