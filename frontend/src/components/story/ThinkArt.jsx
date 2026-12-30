/** @jsxImportSource react */
import { useGo } from "./useGo";
import { caseId } from "../../lib/caseId";

const GRADES = [["A", "#3F7D5C", "Open"], ["B", "#4C7A6B", ""], ["C", "#9C6B30", ""], ["D", "#B5533C", ""], ["E", "#9C3B3B", "Undisclosed"]];

// Takes the reader to a think tank's card further down and gives it a brief glow so the eye finds it.
function showCase(name) {
  const el = document.getElementById(caseId(name));
  if (!el) return;
  const calm = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" });
  el.classList.remove("tt-flash");
  void el.offsetWidth;
  el.classList.add("tt-flash");
  window.setTimeout(() => el.classList.remove("tt-flash"), 2200);
}

// The A to E scale. On a wide screen it is five columns, each as tall as the number of think tanks given that grade, under a bar that runs from open to undisclosed; on a phone
// the same five are rows. Everything arrives in turn when it scrolls into view, and pressing a think tank takes you to what was found about it.
export function Ladder({ tanks }) {
  const [ref, go] = useGo(0.25);
  return (
    <div className="tt-wrap" data-go={go}>
      <div className="tt-meter" aria-hidden="true"><i /></div>
      <ol ref={ref} className="tt-scale" data-staircase="" data-go={go} aria-label="Think tanks placed on the A to E transparency scale">
        {GRADES.map(([g, c, label], i) => {
          const here = tanks.filter((t) => t.grade === g);
          return (
            <li key={g} className="tt-col" style={{ "--tc": c, "--i": i, "--n": here.length }}>
              <span className="tt-grade" aria-hidden="true"><b>{g}</b></span>
              <div className="tt-rung-body">
                <i className="tt-fill" aria-hidden="true" />
                <span className="sr-only">Grade {g}{label ? `, ${label}` : ""}</span>
                {label && <span className="tt-rung-label" aria-hidden="true">{label}</span>}
                {here.length > 0 ? (
                  <ul className="tt-chips">
                    {here.map((t, k) => (
                      <li key={t.name} style={{ "--k": k }}>
                        <button type="button" onClick={() => showCase(t.name)} aria-label={`${t.short ?? t.name}, grade ${g}. Go to what was found.`}>{t.short ?? t.name}</button>
                      </li>
                    ))}
                  </ul>
                ) : <span className="tt-none">None in this sample</span>}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
