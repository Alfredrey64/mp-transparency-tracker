// The career chart on a phone. The wide chart (CareerTab.jsx) has one bar for every post, which on a narrow screen turns into slivers with cut-off
// names and sideways scrolling. Here each lane is one full-width strip that shows when, with a line of words saying how many and which years; the
// dated list underneath the chart names every one.
import { COLORS } from "../theme";
import { bandsOf, laneCaption, partyColourByName } from "../lib/careerTimeline";
import { useGo } from "./story/useGo";
import "../career.css";

// A year label stays inside the chart at either end.
const nudge = (at) => (at < 6 ? "0" : at > 94 ? "-100%" : "-50%");

export default function CareerBands({ lanes, range, ticks, lost, colours }) {
  const [ref, go] = useGo(0.15);
  const span = range.to - range.from;
  const pct = (t) => ((t - range.from) / span) * 100;
  const colourOf = (lane, band, i) => (lane.key === "party" ? partyColourByName(band.label) : lane.key === "seat" && i % 2 ? "#6D64E8" : colours[lane.key]);
  return (
    <div ref={ref} className="cbd" data-go={go} style={{ border: `1px solid ${COLORS.hairline}`, background: COLORS.paperCard }}>
      <div className="cbd-years" aria-hidden="true">
        {ticks.map((t) => <span key={t.year} style={{ left: `${pct(t.at)}%`, transform: `translateX(${nudge(pct(t.at))})` }}>{t.year}</span>)}
      </div>
      <ul>
        {lanes.map((lane, li) => (
          <li key={lane.key}>
            <p><b>{lane.label}</b><span>{laneCaption(lane)}</span></p>
            <span className="cbd-track" aria-hidden="true">
              {ticks.map((t) => <u key={t.year} style={{ left: `${pct(t.at)}%` }} />)}
              {bandsOf(lane).map((band, i) => (
                <i key={band.from} style={{ left: `${pct(band.from)}%`, width: `${Math.max(pct(band.to) - pct(band.from), 1.2)}%`, background: colourOf(lane, band, i), "--d": `${li * 70}ms` }} />
              ))}
            </span>
          </li>
        ))}
        {lost.length > 0 && (
          <li>
            <p><b>Elections lost</b><span>{lost.map(([seat, date]) => `${seat} ${date.slice(0, 4)}`).join(", ")}</span></p>
            <span className="cbd-track cbd-lost" aria-hidden="true">
              {lost.map(([seat, date]) => <s key={`${seat}-${date}`} style={{ left: `${pct(Date.parse(date))}%` }} />)}
            </span>
          </li>
        )}
      </ul>
    </div>
  );
}
