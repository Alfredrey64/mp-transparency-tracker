import { useGo } from "./useGo";
import { TankLogo } from "../TankLogo";
import Glyph from "../Glyph";
import { RATINGS, RATED, gradeOf } from "../../data/thinkTankRatings";

// The top of the think tank page: every rated think tank as a small card with its mark, name and grade, standing in the group that says how much it tells you. Pressing a card
// opens what the think tank does, who runs it and what is known about its money.
const ZONES = [
  { key: "all", grades: ["A"], colour: "#6FD6A8", says: "show you who pays" },
  { key: "part", grades: ["B", "C", "D"], colour: "#FFB45E", says: "show you part of it" },
  { key: "none", grades: ["E"], colour: "#FF7A8A", says: "show you next to nothing" },
];
export default function TankSight({ dated, source, onOpen }) {
  const [ref, go] = useGo(0.15);
  return (
    <section ref={ref} className="tsw" data-go={go} aria-label="At a glance">
      <header>
        <h2>Can you see who pays them?</h2>
        <p>{RATED} think tanks rated by Who Funds You?, {dated}. Press any one to see what it does and who funds it.</p>
      </header>
      <div className="tsw-zones">
        {ZONES.map((z) => {
          const names = z.grades.flatMap((g) => RATINGS[g]);
          return (
            <div key={z.key} className="tsw-zone" data-zone={z.key} style={{ "--zc": z.colour, "--n": names.length }}>
              <div className="tsw-head">
                <b>{names.length}</b>
                <p>
                  <strong>{z.says}</strong>
                  <span className="tsw-share" aria-hidden="true"><i style={{ width: `${(names.length / RATED) * 100}%` }} /></span>
                </p>
                <span className="tsw-grades">
                  <span aria-hidden="true">{z.grades.length > 1 ? "Grades" : "Grade"}</span>
                  {z.grades.map((g) => <i key={g} aria-hidden="true"><Glyph text={g} /></i>)}
                  <span className="sr-only">graded {z.grades.length > 1 ? `${z.grades.slice(0, -1).join(", ")} or ${z.grades.at(-1)}` : z.grades[0]}</span>
                </span>
              </div>
              <ul>
                {names.map((name, k) => (
                  <li key={name} style={{ "--k": k }}>
                    <button type="button" aria-haspopup="dialog" data-grade={gradeOf(name)} onClick={(e) => onOpen(name, e.currentTarget)}>
                      <TankLogo name={name} size={44} />
                      <span className="tsw-name">{name}</span>
                      <i className="tsw-grade" aria-hidden="true"><Glyph text={gradeOf(name)} /></i>
                      <span className="sr-only">, grade {gradeOf(name)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
      <p className="tsw-source">
        Source: <a href={source} target="_blank" rel="noreferrer">Who Funds You? ratings<span className="sr-only"> (opens in a new tab)</span></a>, every think tank on its table. A grade describes
        openness about money, not the quality of anyone's research.
      </p>
    </section>
  );
}
