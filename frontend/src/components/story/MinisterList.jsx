/** @jsxImportSource react */
import { useMemo, useState } from "react";
import Unfold, { Batches } from "../Unfold";
import MinisterSections from "./MinisterSections";
import { useMpPages } from "../../lib/useMpPages";
import { FILTERS, searchMinisters, jobsOf, sectionsOf } from "../../lib/ministersView";
import "../../accountability.css";

const PAGE = 20;

function Minister({ minister, mpIds }) {
  const [open, setOpen] = useState(false);
  const profile = minister.house === 2 ? `#/lords/${minister.id}` : mpIds?.get(minister.id) ? `#/mp/${mpIds.get(minister.id)}` : null;
  const family = minister.interests.family?.length ?? 0;
  const total = sectionsOf(minister).reduce((n, s) => n + s.items.length, 0);
  return (
    <li className="mi-row">
      <button type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <span className="mi-who">
          <b>{minister.name}</b>
          <span>{jobsOf(minister)[0]}</span>
        </span>
        <span className="mi-counts">
          <span>{total} listed</span>
          {family > 0 && <span className="mi-tag">{family} family</span>}
        </span>
      </button>
      <Unfold open={open}>
        <div className="mi-body">
          <MinisterSections minister={minister} />
          {profile && <p className="mi-intro"><a href={profile}>Open their profile</a></p>}
        </div>
      </Unfold>
    </li>
  );
}

// Every minister on the list, searchable by name, job or anything declared.
export default function MinisterList({ ministers }) {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("all");
  const [shown, setShown] = useState(PAGE);
  const list = useMemo(() => searchMinisters(ministers, q, filter), [ministers, q, filter]);
  const mpIds = useMpPages(true);
  const reset = () => setShown(PAGE);
  return (
    <div className="mi-list">
      <div className="ac-tools">
        <input type="search" aria-label="Search ministers and what they have declared" placeholder="Search a name, job, company or word" value={q} onChange={(e) => { setQ(e.target.value); reset(); }} />
      </div>
      <div className="ac-tools" role="group" aria-label="Which ministers">
        {FILTERS.map(([key, label]) => <button key={key} type="button" aria-pressed={filter === key} onClick={() => { setFilter(key); reset(); }}>{label}</button>)}
      </div>
      <p className="mi-count" aria-live="polite">{list.length === ministers.length ? `All ${list.length} ministers` : `${list.length} of ${ministers.length} ministers`}</p>
      {list.length === 0 ? <p className="ac-empty">No one matches. Try a shorter word, or all ministers.</p> : (
        <Batches items={list} shown={shown} page={PAGE} className="mi-rows" render={(m) => <Minister key={m.id} minister={m} mpIds={mpIds} />} />
      )}
      {list.length > shown && <button type="button" className="ac-more" onClick={() => setShown(shown + PAGE)}>Show {Math.min(PAGE, list.length - shown)} more ({list.length - shown} left)</button>}
    </div>
  );
}
