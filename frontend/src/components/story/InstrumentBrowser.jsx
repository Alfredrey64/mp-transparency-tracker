/** @jsxImportSource react */
import { useId, useMemo, useState } from "react";
import { useGo } from "./useGo";
import { FILTERS, browse, describe } from "../../lib/instrumentsView";
import { dateLong } from "../../lib/upcoming";
import DownloadCsvButton from "../DownloadCsvButton";
import { Batches } from "../Unfold";
import { shortDate } from "../../lib/instrumentsCase";
import { instrumentPlain } from "../../lib/plainFallback";
import { explain } from "../../lib/meaning";
import "../../siart.css";
import SectorKey, { SectorChip } from "./SectorKey";
import { sectorOf } from "../../lib/sectors";

// The newest statutory instruments on the Laws made by ministers page, one card each. A card shows the title, who laid it, the day it was laid and the first line of what it does;
// pressing it opens what the Government says it does in full, how it goes through Parliament and its dates, with a link to the text on legislation.gov.uk. The list can be
// filtered by how it goes through Parliament and searched by title or department. Each card takes the colour of its subject, the same colours as the rest of the site. Ten show at first; a button shows ten more. The figures can be downloaded.
const PAGE = 10;
// The subject is read from the title, and from the department when the title does not say.
const subjectEntry = (r) => ({ title: r.name, about: r.department });

const COLUMNS = [
  ["name", "Title"], ["ref", "Reference"], ["department", "Laid by"], ["laid", "Laid before Parliament"], ["made", "Made"], ["inForce", "Comes into force"], ["procedure", "How it goes through Parliament"],
];

// Made, laid and in force as three dots in a row: filled once the day has come.
function Strip({ r, today }) {
  const steps = [r.made && { k: "made", label: "Made", date: r.made }, r.laid && { k: "laid", label: "Laid", date: r.laid }, r.inForce && { k: "force", label: r.inForce > today ? "Comes into force" : "In force", date: r.inForce }].filter(Boolean);
  if (steps.length < 2) return null;
  return (
    <ol className="ib-strip" aria-label="Where it has got to">
      {steps.map((s) => <li key={s.k} data-done={s.date <= today ? "1" : "0"}><i aria-hidden="true" />{s.label} {shortDate(s.date)}</li>)}
    </ol>
  );
}

function Card({ data, r, index }) {
  const [open, setOpen] = useState(false);
  const uid = useId();
  const d = describe(data, r, data.generated);
  const [first, ...rest] = r.summary ?? [];
  const shown = explain(r, instrumentPlain(r, data.generated));
  const peek = shown.text;
  const subject = sectorOf(subjectEntry(r));
  return (
    <li className="ib-card" data-st={r.route} data-open={open} data-topic={subject.key} style={{ "--i": index, "--tc": subject.colour }}>
      <div className="ib-top">
        <SectorChip entry={subjectEntry(r)} />
        <span className="ib-chip">{d.label}</span>
        {r.kind && <span className="ib-kind">{r.kind}</span>}
        <time dateTime={r.laid}>Laid {dateLong(r.laid)}</time>
      </div>
      <h3>
        <button type="button" className="ib-toggle" aria-expanded={open} aria-controls={`${uid}-panel`} onClick={() => setOpen((v) => !v)}>
          <span>{r.name}</span>
          <i className="ib-chev" aria-hidden="true" />
        </button>
      </h3>
      <p className="ib-who">{r.department ? `Laid by ${r.department}` : "Department not listed"}{r.ref && <> · {r.ref}</>}</p>
      <Strip r={r} today={data.generated} />
      {peek && <div className="ib-peek-w" aria-hidden={open}><div><p className="ib-peek">{peek}</p></div></div>}
      <div className="ib-panel" id={`${uid}-panel`} role="region" aria-label={`More about ${r.name}`} inert={!open}>
        <div>
          <div className="ib-body">
            <section>
              <h4>What it does</h4>
              <p>{shown.text}</p>
              {shown.source === "written" && <p className="ib-src">Put into plain English by an AI tool from the government&apos;s own explanation. It can make mistakes, so that explanation is below.</p>}
              {shown.source === "document" && <p className="ib-src">In the government&apos;s own words, from the explanation published with the instrument.</p>}
              {shown.source === "written" && r.official && (
                <details className="ib-orig">
                  <summary>The government&apos;s own explanation</summary>
                  <p>{r.official.t}</p>
                  <p><a href={r.official.url} target="_blank" rel="noreferrer">Read it in full<span className="sr-only"> (opens in a new tab)</span></a></p>
                </details>
              )}
              {shown.source === "ai" && <p className="ib-src">Rewritten in plain English by an AI tool from the note that comes with the instrument. It can make mistakes, so the Government's own words are below.</p>}
              {shown.source === "title" && <p className="ib-src">A short summary written from the title, the department and the dates, because the Government's note is in legal language. Its own words are below.</p>}
              {shown.source === "official" && <p className="ib-src">In the Government's own words, from the note that comes with the instrument.</p>}
              {(shown.source === "ai" || shown.source === "title") && first && <details className="ib-orig"><summary>The Government's own words</summary>{[first, ...rest].map((x, i) => <p key={i}>{x}</p>)}</details>}
              {shown.source === "official" && rest.map((x, i) => <p key={i}>{x}</p>)}
              {(shown.source === "written" || shown.source === "document") && first && <details className="ib-orig"><summary>The legal note on the instrument</summary>{[first, ...rest].map((x, i) => <p key={i}>{x}</p>)}</details>}
            </section>
            <section>
              <h4>How it goes through Parliament</h4>
              <p>{d.say}</p>
            </section>
            <dl className="ib-dates">
              <div><dt>Laid before Parliament</dt><dd>{dateLong(r.laid)}</dd></div>
              {r.made && <div><dt>Made</dt><dd>{dateLong(r.made)}</dd></div>}
              {r.inForce && <div><dt>{d.force === "comes into force on" ? "Comes into force" : "Came into force"}</dt><dd>{dateLong(r.inForce)}</dd></div>}
            </dl>
            {r.link && <p className="ib-link"><a href={r.link} target="_blank" rel="noreferrer">Read the full text on legislation.gov.uk<span className="sr-only"> (opens in a new tab)</span></a></p>}
            {!r.link && <p className="ib-link">There is no link to the full text yet. A newly laid instrument can take a little while to appear.</p>}
          </div>
        </div>
      </div>
    </li>
  );
}

export default function InstrumentBrowser({ data }) {
  const [ref, go] = useGo(0.1);
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState(PAGE);
  const counts = useMemo(() => Object.fromEntries(FILTERS.map(([k]) => [k, browse(data, { filter: k, query }).length])), [data, query]);
  const list = useMemo(() => browse(data, { filter, query }), [data, filter, query]);
  const change = (fn) => (...args) => { fn(...args); setShown(PAGE); };

  return (
    <div ref={ref} className="rb ib" data-go={go}>
      <div className="rb-tools">
        <div className="rb-filter" role="group" aria-label="Which instruments to show">
          {FILTERS.map(([k, label]) => (
            <button key={k} type="button" aria-pressed={filter === k} onClick={change(() => setFilter(k))}>{label}<span>{counts[k]}</span></button>
          ))}
        </div>
        <label className="rb-search">
          <span>Search by title or department</span>
          <input type="search" value={query} onChange={change((e) => setQuery(e.target.value))} placeholder="For example fishing, pensions or Home Office" />
        </label>
      </div>

      <SectorKey entries={list.map(subjectEntry)} label="Cards are coloured by subject" fold />
      {list.length === 0 && <p className="rb-none">No instruments match. Try a different word or filter.</p>}
      <Batches items={list} shown={shown} page={PAGE} className="ib-list" gap={16} render={(r, i) => <Card key={r.id} data={data} r={r} index={i % PAGE} />} />
      {list.length > shown && <button type="button" className="rb-more" onClick={() => setShown((n) => n + PAGE)}>Show {Math.min(PAGE, list.length - shown)} more of {list.length - shown}</button>}
      <p className="rb-csv"><DownloadCsvButton label="Download these as a spreadsheet" slug="statutory-instruments" columns={COLUMNS.map(([key, header]) => ({ key, header }))} rows={list} /></p>
    </div>
  );
}
