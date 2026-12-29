import { useState } from "react";
import { useGo } from "./useGo";
import { TankLogo } from "../TankLogo";
import { RATINGS, GRADE_MEANS, RATED, gradeOf } from "../../data/thinkTankRatings";

// The top of the think tank page: every rated think tank as a small card, with its mark and, under it, the line where its funders would be named. The better the grade, the more
// of that line can be read; the rest is blacked out. So the wall goes from readable to redacted, and the three totals above are simply its three stretches.
const ZONES = [
  { key: "all", grades: ["A"], colour: "#6FD6A8", says: "show you who pays" },
  { key: "part", grades: ["B", "C", "D"], colour: "#FFB45E", says: "show you part of it" },
  { key: "none", grades: ["E"], colour: "#FF7A8A", says: "show you next to nothing" },
];
// How much of the line each grade can be read, out of 100.
const SHOWN = { A: 100, B: 85, C: 50, D: 25, E: 0 };

export default function TankSight({ dated, onOpen, profiled }) {
  const [ref, go] = useGo(0.15);
  const [picked, setPicked] = useState(null);
  const grade = picked && gradeOf(picked);
  return (
    <section ref={ref} className="tsw" data-go={go} aria-label="At a glance">
      <header>
        <h2>Can you see who pays them?</h2>
        <p>{RATED} think tanks rated by Who Funds You?, {dated}. Each card is one of them. The black is what you are not told.</p>
      </header>
      <div className="tsw-zones">
        {ZONES.map((z) => {
          const names = z.grades.flatMap((g) => RATINGS[g]);
          return (
            <div key={z.key} className="tsw-zone" data-zone={z.key} style={{ "--zc": z.colour, "--n": names.length }}>
              <p><b>{names.length}</b> <span>{z.says}</span> <small>graded {z.grades.length > 1 ? `${z.grades.slice(0, -1).join(", ")} or ${z.grades.at(-1)}` : z.grades[0]}</small></p>
              <ul aria-hidden="true">
                {names.map((name, k) => (
                  <li key={name} style={{ "--k": k, "--seen": `${SHOWN[gradeOf(name)]}%` }}>
                    <button type="button" tabIndex={-1} data-on={picked === name || undefined} onPointerEnter={(e) => e.pointerType === "mouse" && setPicked(name)} onClick={(e) => { if (picked === name && profiled(name)) onOpen(name, e.currentTarget); else setPicked(name); }}>
                      <TankLogo name={name} size={34} />
                      <span className="tsw-line"><i /></span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
      <p className="tsw-read" aria-hidden="true">
        {picked
          ? <><b>{picked}</b><span>Grade {grade}. {GRADE_MEANS[grade]}.{profiled(picked) ? " Press again to read about it." : ""}</span></>
          : <span>Point at or press a card to see which think tank it is. The full list, by name, is at the foot of the page.</span>}
      </p>
    </section>
  );
}
