/** @jsxImportSource react */
import { useState } from "react";
import { Out, OutletMark, People, Stance } from "./bits";
import { mixed } from "../../lib/newsPick";
import { ago, NAMES } from "./words";

// The rest of the headlines, set out by subject, like the desks of a newsroom: each a panel in its subject's colour with its newest stories, one of them large with the
// faces of the MPs it names.

const ICONS = {
  health: "M9 4h6v5h5v6h-5v5H9v-5H4V9h5z",
  defence: "M12 3l8 3v6c0 5-3.500 7.500-8 9-4.500-1.500-8-4-8-9V6z",
  justice: "M12 4v16M6 20h12M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z",
  environment: "M5 19c0-9 6-14 15-14 0 9-5 15-14 14M5 19l7-7",
  transport: "M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6",
  nations: "M5 21V4M5 4h13l-3 4 3 4H5",
  economy: "M4 20V11M10 20V5M16 20v-7M22 20H2",
  learning: "M4 5h7v15H4zM13 5h7v15h-7z",
  other: "M5 5h14v14H5zM8 9h8M8 12h8M8 15h5",
};
const Icon = ({ name }) => <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICONS[name] ?? ICONS.other} /></svg>;

function Desk({ sector, stories, lead, people }) {
  const [all, setAll] = useState(false);
  const ordered = [lead, ...stories.filter((s) => s !== lead)];
  const shown = all ? ordered : ordered.slice(0, 4);
  return (
    <section className="nw-desk" style={{ "--sc": sector.colour }} aria-label={sector.label}>
      <header><span className="nw-deskicon"><Icon name={sector.key} /></span><h3>{sector.label}</h3><b>{stories.length}<span className="nw-sr"> {stories.length === 1 ? "story" : "stories"}</span></b></header>
      <ul className="nw-list nw-deskrows">
        {shown.map((story, n) => {
          const item = story.items[0];
          const faces = people(item.title, n === 0 ? 2 : 1);
          return (
            <li key={item.link} data-lead={n === 0 ? "1" : undefined}>
              <OutletMark source={item.source} size={n === 0 ? 24 : 30} />
              <div>
                <p className="nw-rowby"><b>{NAMES[item.source]}</b><Stance source={item.source} /><span>{ago(item.at)}{story.items.length > 1 ? `, and ${story.items.length - 1} more` : ""}</span></p>
                <Out href={item.link} className="nw-title">{item.title}</Out>
              </div>
              <People people={faces} size={n === 0 ? 64 : 38} names={false} />
            </li>
          );
        })}
      </ul>
      {ordered.length > shown.length && <button type="button" className="nw-deskmore" onClick={() => setAll(true)}>Show {ordered.length - shown.length} more</button>}
    </section>
  );
}

export default function Desks({ stories, people }) {
  const desks = new Map();
  for (const s of stories) {
    if (!desks.has(s.sector.key)) desks.set(s.sector.key, { sector: s.sector, stories: [] });
    desks.get(s.sector.key).stories.push(s);
  }
  for (const d of desks.values()) d.stories = mixed(d.stories);
  // the busiest desk first, with general politics after the named subjects
  const order = [...desks.values()].sort((a, b) => (a.sector.key === "other") - (b.sector.key === "other") || b.stories.length - a.stories.length);
  // Each desk's large story is its newest one naming an MP whose face is not already large on another desk, so one person in the news does not fill the page.
  const used = new Set();
  const leads = order.map((d) => {
    // a face helps, but not at the price of putting another outlet above the BBC
    const lead = (d.stories[0].items[0].source === "bbc" ? d.stories.filter((s) => s.items[0].source === "bbc") : d.stories).find((s) => people(s.items[0].title, 1).some((p) => !used.has(p.id))) ?? d.stories[0];
    for (const p of people(lead.items[0].title, 2)) used.add(p.id);
    return lead;
  });
  return <div className="nw-desks">{order.map((d, i) => <Desk key={d.sector.key} sector={d.sector} stories={d.stories} lead={leads[i]} people={people} />)}</div>;
}
