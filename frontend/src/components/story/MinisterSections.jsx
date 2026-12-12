/** @jsxImportSource react */
import { sectionsOf } from "../../lib/ministersView";
import "../../ministers.css";

// What one minister has declared, kind by kind, in the list's own words. The family's interests are set apart, because they are the part found nowhere else.
export default function MinisterSections({ minister }) {
  const sections = sectionsOf(minister);
  return (
    <div className="mi">
      {sections.map((s) => (
        <div key={s.key} className={s.key === "family" ? "mi-group mi-family" : "mi-group"}>
          <h4>{s.title}</h4>
          <ul>{s.items.map((item) => <li key={item}>{item}</li>)}</ul>
        </div>
      ))}
      {!minister.interests.family && <p className="mi-none">No spouse, partner or family interests are listed for this minister.</p>}
      {minister.notes.map((note) => <p key={note} className="mi-none">{note}</p>)}
    </div>
  );
}
