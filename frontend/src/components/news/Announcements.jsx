/** @jsxImportSource react */
import { useState } from "react";
import Portrait from "../Portrait";
import { sectorOf, NO_SECTOR } from "../../lib/sectors";
import { Out } from "./bits";
import { ago, shortFor } from "./words";

// What Downing Street and the departments have just put out, as cards: which department, when, and who runs it.

export default function Announcements({ items, head }) {
  const [all, setAll] = useState(false);
  const shown = items.slice(0, all ? 12 : 7);
  return (
    <>
      <ul className="nw-news">
        {shown.map((a) => {
          const sector = sectorOf({ title: `${a.title}. ${a.by}` });
          const boss = head(a.by);
          return (
            <li key={a.link} style={{ "--sc": sector.key === NO_SECTOR.key ? "#1F4E9A" : sector.colour }}>
              <p className="nw-dept">
                <span className="nw-crest" aria-hidden="true">{shortFor(a.by)}</span>
                <span><b>{a.by}</b><small>{ago(a.at)}</small></span>
              </p>
              <Out href={a.link} className="nw-title">{a.title}</Out>
              {boss && (
                <p className="nw-boss"><Portrait name={boss.name} photo={boss.photo} colour={boss.colour} size={34} /><span><small>Department run by</small><b>{boss.name}</b></span></p>
              )}
            </li>
          );
        })}
      </ul>
      {!all && items.length > shown.length && <button type="button" className="nw-btn" onClick={() => setAll(true)}>Show more announcements</button>}
    </>
  );
}
