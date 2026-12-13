/** @jsxImportSource react */
import { Suspense, lazy, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { sectionsOf, KIND_COLOURS } from "../../lib/ministersView";
import { KIND_ICONS } from "./MinisterKindIcons";
import { IconFamilyLinks } from "../icons";
import "../../ministers.css";

const OrgDialog = lazy(() => import("../OrgDialog"));

// What one minister has declared, kind by kind, in the list's own words and order. The family's interests are drawn joined to the minister by a line, because they are the part
// found nowhere else. Short entries such as union memberships are set as labels, longer ones as their own tiles. Every entry can be pressed for a box saying more about it
// (components/OrgDialog.jsx, fetched on the first press).
function Items({ kind, items, onOpen }) {
  const entry = (item, before) => (
    <button type="button" className="mi-open" aria-haspopup="dialog" onClick={(e) => onOpen(item, e.currentTarget)}>
      {before}
      <span className="mi-text">{item}</span>
      <svg className="mi-more" width="13" height="13" viewBox="0 0 14 14" aria-hidden="true"><path d="M4.5 2.5 10 7l-5.5 4.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </button>
  );
  if (kind === "family") {
    return (
      <ul className="mi-tree">
        {items.map((item) => <li key={item}>{entry(item, <span className="mi-node" aria-hidden="true"><IconFamilyLinks size={15} /></span>)}</li>)}
      </ul>
    );
  }
  return <ul className={kind === "unions" ? "mi-labels" : "mi-tiles"}>{items.map((item) => <li key={item}>{entry(item)}</li>)}</ul>;
}

// `heading` is the level that follows on from the page around it: under a section heading on the ministers' page, straight under the name on a profile.
export default function MinisterSections({ minister, heading: Heading = "h3" }) {
  const sections = sectionsOf(minister);
  const [open, setOpen] = useState(null);
  const openerRef = useRef(null);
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
            <Items kind={s.key} items={s.items} onOpen={(line, el) => { openerRef.current = el; setOpen({ line, kind: s.key, title: s.title, minister }); }} />
          </section>
        );
      })}
      {!minister.interests.family && <p className="mi-none">No spouse, partner or family interests are listed for this minister.</p>}
      {minister.notes.map((note) => <p key={note} className="mi-none">{note}</p>)}
      {open && createPortal(<Suspense fallback={null}><OrgDialog entry={open} returnFocusRef={openerRef} onClose={() => setOpen(null)} /></Suspense>, document.body)}
    </div>
  );
}
