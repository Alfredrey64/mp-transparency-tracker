/** @jsxImportSource react */
import { useMemo, useState } from "react";
import { lordsSeats } from "../lib/lordsSeats";
import { lordsViews } from "../lib/lordsViews";
import { longDay } from "../lib/lordsVotesView";
import { useGo } from "./story/useGo";
import NOW from "../data/lordsNow.json";
import "../honours.css";

// Every member of the House of Lords as one dot. The buttons above change what the colours mean, and pressing a name under the picture picks its seats out.
export default function LordsChamber() {
  const views = useMemo(() => lordsViews(NOW), []);
  const chart = useMemo(() => lordsSeats(NOW.total), []);
  const [ref, go] = useGo(0.15);
  const [at, setAt] = useState("party");
  const [picked, setPicked] = useState(null);
  const view = views.find((v) => v.key === at) ?? views[0];
  const group = view.groups.find((g) => g.key === picked) ?? null;
  const head = group ? { n: group.n, text: group.label } : view.head;
  const fills = view.groups.flatMap((g) => Array.from({ length: g.n }, () => g));

  return (
    <section className="hn-house" aria-labelledby="h-house">
      <h2 id="h-house">Who is in the House of Lords today</h2>
      <p className="hn-sub">One dot for each member, counted on {longDay(NOW.generatedAt)}.</p>
      <div className="hn-views" role="group" aria-label="What the colours show">
        {views.map((v) => <button key={v.key} type="button" aria-pressed={v.key === at} onClick={() => { setAt(v.key); setPicked(null); }}>{v.label}</button>)}
      </div>
      <div ref={ref} className="hn-plan" data-go={go}>
        <svg viewBox="0 0 1000 512" role="img" aria-label={`${view.label}: ${view.groups.map((g) => `${g.label} ${g.n}`).join(", ")}.`}>
          {chart.seats.map((s, i) => (
            <circle key={i} cx={s.x} cy={s.y} r={chart.size} data-off={group && fills[i].key !== group.key ? "1" : undefined} style={{ fill: fills[i].colour, "--i": i }} />
          ))}
        </svg>
        <p className="hn-head" aria-live="polite"><b>{head.n}</b><span>{head.text}</span></p>
      </div>
      <ul className="hn-keys">
        {view.groups.map((g) => (
          <li key={g.key}>
            <button type="button" aria-pressed={g.key === picked} onClick={() => setPicked(g.key === picked ? null : g.key)} style={{ "--gc": g.colour }}>
              <i aria-hidden="true" /><span>{g.label}</span><b>{g.n}</b>
            </button>
          </li>
        ))}
      </ul>
      <p className="hn-say">{group ? group.say : "Press a name to see where those members are."}</p>
    </section>
  );
}
