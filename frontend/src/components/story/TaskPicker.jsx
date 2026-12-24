/** @jsxImportSource react */
// "What do you want to do?": the first question on How to get something done. Each card is a small drawing of the task; picking one shows only the steps for it underneath.
import Mark from "../Mark";
import { TASKS } from "../../lib/tasks";
import TaskArt from "./TaskArt";
import "../../taskpicker.css";

export default function TaskPicker({ path, onPick }) {
  return (
    <section className="gd-pick" aria-labelledby="gd-h">
      <h2 id="gd-h">What do you want to do?</h2>
      <ul>
        {TASKS.map((t) => (
          <li key={t.key}>
            <button type="button" aria-pressed={path === t.key} onClick={() => onPick(t.key)} style={{ "--c": t.colour }}>
              <span className="gd-art"><TaskArt name={t.key} /></span>
              <b>{t.title}</b>
              <small>{t.text}</small>
              <i aria-hidden="true">{path === t.key && <Mark kind="yes" />}</i>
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
