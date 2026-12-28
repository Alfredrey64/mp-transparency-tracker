/** @jsxImportSource react */
// Careers of the people behind the news, and how each owner came to own what it does.
import { useId, useState } from "react";
import { BIOS, OWNER_STORIES } from "../../data/newsBios";
import { Face, Out } from "./bits";
import "./career.css";

const From = ({ sources }) => <p className="cr-from">From: {sources.map((s, i) => <span key={s.url}>{i > 0 && ", "}<Out href={s.url}>{s.name}</Out></span>)}.</p>;

export function Career({ name }) {
  const bio = BIOS[name];
  if (!bio) return null;
  return (
    <div className="cr-bio">
      {bio.about.map((line) => <p key={line}>{line}</p>)}
      <From sources={bio.sources} />
    </div>
  );
}

// a list of people; pressing one opens their career underneath
export function PersonList({ people }) {
  const [open, setOpen] = useState(null);
  const id = useId();
  return (
    <ul className="cr-list">
      {people.map((x, i) => (
        <li key={x.name} data-open={open === x.name ? "1" : undefined}>
          <button type="button" aria-expanded={open === x.name} aria-controls={`${id}-${i}`} onClick={() => setOpen(open === x.name ? null : x.name)}>
            <Face name={x.name} size={56} />
            <span><b>{x.name}</b><span>{x.role}</span></span>
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
          </button>
          <div className="cr-fold" id={`${id}-${i}`}><div>{open === x.name && <Career name={x.name} />}</div></div>
        </li>
      ))}
    </ul>
  );
}

// an owner's story: a short account and the dates that matter
export function OwnerStory({ id, title = "How it got here" }) {
  const story = OWNER_STORIES[id];
  if (!story) return null;
  return (
    <section className="gk-sec" aria-label={title}>
      <h4>{title}</h4>
      <p className="cr-story">{story.about}</p>
      <ol className="cr-line">
        {story.dates.map(([year, what]) => <li key={year + what}><b>{year}</b><span>{what}</span></li>)}
      </ol>
      <From sources={story.sources} />
    </section>
  );
}
