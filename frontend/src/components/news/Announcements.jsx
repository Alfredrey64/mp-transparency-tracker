/** @jsxImportSource react */
import { useState } from "react";
import Portrait from "../Portrait";
import { sectorOf, NO_SECTOR } from "../../lib/sectors";
import { aboutDepartment } from "../../lib/departments";
import { ago } from "./words";

// What Downing Street and the departments have just put out, as cards: who runs the department, when it was published, and the headline. Pressing a card explains it.
// The minister's face stands for the department: official crests and department logos are not free to reuse.

const Building = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 21h18M5 21v-9M10 21v-9M14 21v-9M19 21v-9M2.500 9L12 3l9.500 6z" /></svg>
);

// what the pop-up is given for an announcement
const announcementEntry = (a) => ({
  id: a.link, kind: "announcement", title: a.title, date: new Date(a.at).toISOString().slice(0, 10), from: a.by, summary: a.about || null, dept: aboutDepartment(a.by),
  href: a.link, external: true, linkText: "Read the full announcement on GOV.UK",
});

export default function Announcements({ items, head, open }) {
  const [all, setAll] = useState(false);
  const shown = items.slice(0, all ? 12 : 7);
  return (
    <>
      <ul className="nw-news">
        {shown.map((a) => {
          const sector = sectorOf({ title: `${a.title}. ${a.by}` });
          const boss = head(a.by);
          // Downing Street is run by the Prime Minister, who is not named in the site's own words
          const runBy = boss && (/^prime minister/i.test(a.by) ? "Run for the Prime Minister" : `Run by ${boss.name}`);
          return (
            <li key={a.link} style={{ "--sc": sector.key === NO_SECTOR.key ? "#1F4E9A" : sector.colour }}>
              <div className="nw-dept">
                {boss ? <Portrait name={boss.name} photo={boss.photo} colour={boss.colour} size={46} /> : <span className="nw-crest" aria-hidden="true"><Building /></span>}
                <p><b>{a.by}</b><small>{runBy ? `${runBy}, ` : ""}{ago(a.at)}</small></p>
              </div>
              <h3><button type="button" className="nw-open nw-title" aria-haspopup="dialog" onClick={(e) => open(announcementEntry(a), e.currentTarget)}>{a.title}</button></h3>
              {a.about && <p className="nw-about">{a.about}</p>}
              <span className="nw-more" aria-hidden="true">What this means</span>
            </li>
          );
        })}
      </ul>
      {!all && items.length > shown.length && <button type="button" className="nw-btn" onClick={() => setAll(true)}>Show more announcements</button>}
    </>
  );
}
