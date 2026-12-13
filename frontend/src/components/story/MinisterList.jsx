/** @jsxImportSource react */
import { useState } from "react";
import Unfold, { Batches } from "../Unfold";
import MinisterSections from "./MinisterSections";
import MinisterFace from "./MinisterFace";
import { KIND_ICONS } from "./MinisterKindIcons";
import { FILTERS, KIND_COLOURS, jobsOf, sectionsOf, departmentsOf, profileOf, standingOf, ringOf } from "../../lib/ministersView";
import "../../accountability.css";

const PAGE = 20;

function Minister({ minister, mpIds }) {
  const [open, setOpen] = useState(false);
  const sections = sectionsOf(minister);
  const profile = profileOf(minister, mpIds);
  return (
    <li className="mi-row" data-open={open ? "1" : "0"}>
      <button type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <MinisterFace minister={minister} size={64} />
        <span className="mi-who">
          <b>{minister.name}</b>
          <span className="mi-standing" style={ringOf(minister)}><i aria-hidden="true" />{standingOf(minister)}</span>
          <span>{jobsOf(minister)[0]}</span>
        </span>
        <span className="mi-prints">
          {sections.map((s) => {
            const Icon = KIND_ICONS[s.key];
            return (
              <span key={s.key} className="mi-print" data-kind={s.key} style={{ "--k": KIND_COLOURS[s.key] }} title={`${s.title}: ${s.items.length}`}>
                <Icon size={14} />
                <span aria-hidden="true">{s.items.length}{s.key === "family" ? " family" : ""}</span>
                <span className="sr-only">{`${s.title}: ${s.items.length}.`}</span>
              </span>
            );
          })}
        </span>
        <span className="mi-chev" aria-hidden="true" />
      </button>
      <Unfold open={open}>
        <div className="mi-body">
          <MinisterSections minister={minister} />
          {profile && <p className="mi-profile"><a href={profile}>Open {minister.name}&apos;s profile</a></p>}
        </div>
      </Unfold>
    </li>
  );
}

// The search box, the choice of kind and department, and every minister who matches.
export default function MinisterList({ ministers, list, mpIds, q, setQ, filter, setFilter, department, setDepartment }) {
  const [shown, setShown] = useState(PAGE);
  const reset = () => setShown(PAGE);
  return (
    <div className="mi-list">
      <div className="mi-tools">
        <input type="search" aria-label="Search ministers and what they have declared" placeholder="Search a name, job, company or word" value={q} onChange={(e) => { setQ(e.target.value); reset(); }} />
        <select aria-label="Which interests" value={filter} onChange={(e) => { setFilter(e.target.value); reset(); }}>
          {FILTERS.filter(([, , test]) => ministers.some(test)).map(([key, label]) => <option key={key} value={key}>{key === "all" ? "Any interest" : label}</option>)}
        </select>
        <select aria-label="Which department" value={department} onChange={(e) => { setDepartment(e.target.value); reset(); }}>
          <option value="">Every department</option>
          {departmentsOf(ministers).map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
      </div>
      <p className="mi-count" aria-live="polite">{list.length === ministers.length ? `All ${list.length} ministers` : `${list.length} of ${ministers.length} ministers`}</p>
      {list.length === 0 ? <p className="ac-empty">No one matches. Try a shorter word, or clear the choices above.</p> : (
        <Batches items={list} shown={shown} page={PAGE} className="mi-rows" render={(m) => <Minister key={m.id} minister={m} mpIds={mpIds} />} />
      )}
      {list.length > shown && <button type="button" className="ac-more" onClick={() => setShown(shown + PAGE)}>Show {Math.min(PAGE, list.length - shown)} more ({list.length - shown} left)</button>}
    </div>
  );
}
