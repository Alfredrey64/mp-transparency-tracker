/** @jsxImportSource react */
import { useState } from "react";
import { Byline, Out, OutletMark, People } from "./bits";
import DeskArt from "./DeskArt";
import { mixed } from "../../lib/newsPick";
import { ago } from "./words";

// The rest of the headlines, set out by subject, like the desks of a newsroom: each a panel in its subject's colour with its newest stories, one of them large with the
// faces of the MPs it names.

function Desk({ sector, stories, lead, people }) {
  const [all, setAll] = useState(false);
  const ordered = [lead, ...stories.filter((s) => s !== lead)];
  const shown = all ? ordered : ordered.slice(0, 4);
  return (
    <section className="nw-desk" style={{ "--sc": sector.colour }} aria-label={sector.label}>
      <header>
        <DeskArt name={sector.key} className="nw-deskwash" />
        <span className="nw-deskicon"><DeskArt name={sector.key} /></span>
        <div>
          <h3>{sector.label}</h3>
          <p>{stories.length} {stories.length === 1 ? "story" : "stories"}, newest {ago(Math.max(...stories.map((s) => s.items[0].at)))}</p>
        </div>
      </header>
      <ul className="nw-list nw-deskrows">
        {shown.map((story, n) => {
          const item = story.items[0];
          const faces = people(item.title, n === 0 ? 2 : 1);
          return (
            <li key={item.link} data-lead={n === 0 ? "1" : undefined}>
              <OutletMark source={item.source} size={30} />
              <div className="nw-rowtext">
                <Byline source={item.source} when={`${ago(item.at)}${story.items.length > 1 ? `, and ${story.items.length - 1} more` : ""}`} />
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
  return <div className="nw-desks" data-no-balance="">{order.map((d, i) => <Desk key={d.sector.key} sector={d.sector} stories={d.stories} lead={leads[i]} people={people} />)}</div>;
}
