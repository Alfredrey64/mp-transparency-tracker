/** @jsxImportSource react */
// The fuller profile of a person, an owner or an outlet: quick facts, the story, a timeline, any links to politics and the pages it came from. Every kind is laid
// out the same way, so no one is set apart by how much room they get to each part.
import { useEffect, useState } from "react";
import { loadDossiers, loadedDossiers } from "../../lib/newsDossiers";
import { Out } from "./bits";
import "./dossier.css";

function useDossier(kind, id) {
  const [all, setAll] = useState(() => loadedDossiers(kind));
  useEffect(() => {
    let live = true;
    loadDossiers(kind).then((data) => { if (live) setAll(data); }).catch(() => {}); // the short text above still stands
    return () => { live = false; };
  }, [kind]);
  return all?.[id];
}

const Facts = ({ facts }) => (
  <dl className="ds-facts">{facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
);

const Line = ({ title, rows }) => rows?.length > 0 && (
  <div className="ds-part">
    <h5>{title}</h5>
    <ol className="cr-line ds-line">{rows.map(([year, what]) => <li key={year + what}><b>{year}</b><span>{what}</span></li>)}</ol>
  </div>
);

const Points = ({ title, items, tone }) => items?.length > 0 && (
  <div className="ds-part" data-tone={tone}>
    <h5>{title}</h5>
    <ul className="ds-points">{items.map((item) => <li key={item}>{item}</li>)}</ul>
  </div>
);

// \u2060 is a joiner: it stops a comma or full stop starting a line on its own after a link
const Sources = ({ label, sources }) => sources.length > 0 && (
  <p className="ds-from">{label}: {sources.map((s, i) => <span key={s.url}>{i > 0 && "\u2060, "}<Out href={s.url}>{s.name}</Out></span>)}{"\u2060."}</p>
);

// lead and sources are a person's short career and where it came from: they read as one profile with what is added here
export default function Dossier({ kind, id, lead, sources = [] }) {
  const d = useDossier(kind, id);
  if (!d && !lead) return null;
  if (!d) return <div className="ds" data-kind={kind}>{lead}<Sources label="From" sources={sources} /></div>;
  const all = [...new Map([...sources, ...(d.sources ?? [])].map((s) => [s.url, s])).values()];
  return (
    <div className="ds" data-kind={kind}>
      {d.facts.length > 0 && <Facts facts={d.facts} />}
      {lead}
      {d.story?.map((para) => <p className="ds-story" key={para}>{para}</p>)}
      <Line title="Career, step by step" rows={d.path} />
      <Line title="Moments that shaped it" rows={d.dates} />
      <Points title="Known for" items={d.known} />
      <Points title="Also owns or runs" items={d.also} />
      <Points title="Links to politics" items={d.politics} tone="politics" />
      <Points title="On the record" items={d.record} tone="record" />
      <Sources label={lead ? "From" : "More from"} sources={all} />
    </div>
  );
}
