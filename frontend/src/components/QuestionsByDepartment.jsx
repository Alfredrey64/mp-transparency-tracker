/** @jsxImportSource react */
import { useState } from "react";
import { departmentColour } from "../lib/departmentColour";
import { shortDepartment } from "../lib/meetingsView";
import "./questiondepts.css";

const FIRST = 10;
const n = (v) => v.toLocaleString("en-GB");

// Which departments the last month's written questions went to, and how many have had an answer. Pressing one narrows the list of questions underneath to it.
//   counts: [{ name, total, answered }] for every department, most first; null while they are being read.
export default function QuestionsByDepartment({ counts, chosen, onChoose, days }) {
  const [all, setAll] = useState(false);
  if (!counts) return <div className="qd qd-wait" aria-hidden="true" />;
  if (!counts.length) return null;
  const total = counts.reduce((s, d) => s + d.total, 0);
  const answered = counts.reduce((s, d) => s + d.answered, 0);
  const most = counts[0].total;
  const shown = all ? counts : counts.filter((d, i) => i < FIRST || d.name === chosen);

  return (
    <section className="qd" aria-labelledby="qd-h">
      <header>
        <h2 id="qd-h">Who is being asked the most?</h2>
        <p><b>{n(total)}</b> written questions in the last {days} days, and <b>{Math.round((answered / total) * 100)}%</b> answered so far. Press a department to read its questions.</p>
        <p className="qd-key" aria-hidden="true"><span><i />Answered</span><span><i data-wait="1" />Still waiting</span></p>
      </header>
      <ol>
        {shown.map((d, i) => (
          <li key={d.name}>
            <button type="button" aria-pressed={chosen === d.name} onClick={() => onChoose(chosen === d.name ? "All" : d.name)} style={{ "--c": departmentColour(d.name), "--i": Math.min(i, 12) }}>
              <span className="qd-name">{shortDepartment(d.name.trim())}</span>
              <span className="qd-track" aria-hidden="true">
                <span className="qd-bar" style={{ width: `${Math.max(1.5, (d.total / most) * 100)}%` }}><i style={{ width: `${(d.answered / d.total) * 100}%` }} /></span>
              </span>
              <span className="qd-n">{n(d.total)}<span className="sr-only"> {d.total === 1 ? "question" : "questions"}, {n(d.answered)} answered</span></span>
            </button>
          </li>
        ))}
      </ol>
      {counts.length > FIRST && <button type="button" className="qd-all" aria-expanded={all} onClick={() => setAll((v) => !v)}>{all ? "Show fewer" : `Show all ${counts.length}`}</button>}
    </section>
  );
}
