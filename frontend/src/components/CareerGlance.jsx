import { glanceDials } from "../lib/careerGlance";
import { useGo } from "./story/useGo";
import AnimatedValue from "./story/AnimatedValue";
import "../career.css";

// The "Career so far" panel on the Career tab: who they have sat for, then the headline figures as a row of rings that draw themselves as the panel comes into view.
// `lede` is the sentences the figures cannot say (the seats, and any time in the Lords), `party` the party they are in now, and `foot` the line that places them among other MPs.
export default function CareerGlance({ summary, now, lede = [], party, foot }) {
  const [ref, go] = useGo(0.15);
  const dials = glanceDials(summary, now, party);
  return (
    <section ref={ref} className="cg" data-go={go} aria-labelledby="cg-title">
      <div className="cg-head">
        <h2 id="cg-title">Career so far</h2>
        {lede.map((line) => <p key={line}>{line}</p>)}
      </div>
      <ul className="cg-dials" style={{ "--n": dials.length }}>
        {dials.map((d, i) => (
          <li key={d.key} data-empty={d.empty ? "1" : "0"} style={{ "--tc": d.colour, "--i": i, "--len": Math.round(d.fill * 100) }}>
            <span className="cg-ring">
              <svg viewBox="0 0 80 80" aria-hidden="true">
                <circle className="cg-track" cx="40" cy="40" r="34" />
                {d.fill > 0 && <circle className="cg-arc" cx="40" cy="40" r="34" pathLength="100" />}
              </svg>
              <span>
                <b><AnimatedValue text={d.value} /></b>
                {d.unit && <small>{d.unit}</small>}
              </span>
            </span>
            <span className="cg-label">{d.label}</span>
            <span className="cg-note">{d.note}</span>
          </li>
        ))}
      </ul>
      {foot && <div className="cg-foot">{foot}</div>}
    </section>
  );
}
