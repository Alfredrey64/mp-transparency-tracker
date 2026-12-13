/** @jsxImportSource react */
import { sectionsOf, KIND_COLOURS } from "../../lib/ministersView";
import { KIND_ICONS } from "./MinisterKindIcons";
import { IconFamilyLinks } from "../icons";
import "../../ministers.css";

// What one minister has declared, kind by kind, in the list's own words and order. The family's interests are drawn joined to the minister by a line, because they are the part
// found nowhere else. Short entries such as union memberships are set as labels, longer ones as their own tiles.
function Items({ kind, items }) {
  if (kind === "family") {
    return (
      <ul className="mi-tree">
        {items.map((item) => <li key={item}><span className="mi-node" aria-hidden="true"><IconFamilyLinks size={15} /></span><span>{item}</span></li>)}
      </ul>
    );
  }
  return <ul className={kind === "unions" ? "mi-labels" : "mi-tiles"}>{items.map((item) => <li key={item}>{item}</li>)}</ul>;
}

// `heading` is the level that follows on from the page around it: under a section heading on the ministers' page, straight under the name on a profile.
export default function MinisterSections({ minister, heading: Heading = "h3" }) {
  const sections = sectionsOf(minister);
  return (
    <div className="mi">
      {sections.map((s) => {
        const Icon = KIND_ICONS[s.key];
        return (
          <section key={s.key} className="mi-group" data-kind={s.key} style={{ "--k": KIND_COLOURS[s.key] }}>
            <Heading>
              <span className="mi-kind" aria-hidden="true"><Icon size={17} /></span>
              <span>{s.title}</span>
              <em aria-label={`${s.items.length} listed`}>{s.items.length}</em>
            </Heading>
            <Items kind={s.key} items={s.items} />
          </section>
        );
      })}
      {!minister.interests.family && <p className="mi-none">No spouse, partner or family interests are listed for this minister.</p>}
      {minister.notes.map((note) => <p key={note} className="mi-none">{note}</p>)}
    </div>
  );
}
