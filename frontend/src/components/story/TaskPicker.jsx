/** @jsxImportSource react */
// "What do you want to do?": the first question on How to get something done. Each card is a small drawing of the task; picking one shows only the steps for it underneath.
import { TASKS } from "../../lib/tasks";
import "../../taskpicker.css";

const Art = {
  council: <><path d="M8 26 40 10l32 16z" fill="#8FA3CC" />{[14, 28, 42, 56].map((x) => <rect key={x} x={x} y="28" width="9" height="22" fill="#A9B8DB" />)}<rect x="8" y="50" width="64" height="6" fill="#8FA3CC" /><g className="gd-bin"><rect x="62" y="38" width="14" height="18" rx="2" fill="#2E8B65" /><rect x="60" y="35" width="18" height="4" rx="2" fill="#1F6F5C" /></g></>,
  nhs: <><rect x="14" y="14" width="52" height="42" rx="4" fill="#E7EDF9" /><g className="gd-beat"><path d="M35 22h10v9h9v10h-9v9H35v-9h-9V31h9z" fill="#2C7DA0" /></g></>,
  department: <><rect x="18" y="14" width="44" height="42" rx="3" fill="#D9E2F4" />{[24, 36, 48].map((x) => [20, 32].map((y) => <rect key={`${x}-${y}`} x={x} y={y} width="8" height="8" fill="#6D7FAE" />))}<rect x="35" y="44" width="10" height="12" fill="#2B3654" /><path className="gd-flag" d="M40 14V3h16l-4 4 4 4H40" fill="#7B5BD6" stroke="#7B5BD6" strokeWidth="1.5" /></>,
  police: <><path d="M40 6 62 14v16c0 13-9 22-22 27-13-5-22-14-22-27V14z" fill="#5A4FCF" /><path className="gd-star" d="m40 19 4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="#FFD98A" /></>,
  information: <><rect x="16" y="8" width="38" height="48" rx="3" fill="#fff" stroke="#B9C6E2" strokeWidth="2" /><path d="M23 19h24M23 28h24M23 37h16" stroke="#8FA3CC" strokeWidth="3" /><g className="gd-lens"><circle cx="52" cy="40" r="12" fill="#C9E0FF" fillOpacity="0.6" stroke="#C88A1E" strokeWidth="4" /><path d="m60 49 9 9" stroke="#C88A1E" strokeWidth="5" strokeLinecap="round" /></g></>,
  say: <><path d="M10 12h44a6 6 0 0 1 6 6v18a6 6 0 0 1-6 6H30L18 54l2-12H10a6 6 0 0 1-6-6V18a6 6 0 0 1 6-6z" fill="#E7EDF9" /><g className="gd-dots">{[20, 32, 44].map((x, i) => <circle key={x} cx={x} cy="27" r="4" fill="#B08A2E" style={{ "--i": i }} />)}</g><g className="gd-pen"><path d="m60 44 12-22 7 4-12 22-8 6z" fill="#B3262E" /></g></>,
};

export default function TaskPicker({ path, onPick }) {
  return (
    <section className="gd-pick" aria-labelledby="gd-h">
      <h2 id="gd-h">What do you want to do?</h2>
      <ul>
        {TASKS.map((t) => (
          <li key={t.key}>
            <button type="button" aria-pressed={path === t.key} onClick={() => onPick(t.key)} style={{ "--c": t.colour }}>
              <svg viewBox="0 0 80 62" aria-hidden="true">{Art[t.key]}</svg>
              <b>{t.title}</b>
              <small>{t.text}</small>
            </button>
          </li>
        ))}
      </ul>
      <p className="gd-also">
        <button type="button" aria-pressed={path === "unsure"} onClick={() => onPick("unsure")}>I’m not sure who is responsible</button>
        <a href="#/petitions">Get Parliament to debate something: start a petition</a>
      </p>
    </section>
  );
}
