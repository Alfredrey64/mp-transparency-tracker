/** @jsxImportSource react */
import { useRef } from "react";
import { createPortal } from "react-dom";
import COMMITTEES from "../data/committeeAbout.json";
import PLAIN from "../data/committeePlain.json";
import { committeeInShort, committeeKind, explainParty, explainPost, PLACE, postSubject } from "../lib/rolePlain";
import { duration, monthYear, EVENT_KINDS } from "../lib/careerTimeline";
import { useDialog } from "../lib/useDialog";
import { useExit } from "../lib/useExit";
import CloseX from "./CloseX";
import "../moneypop.css";

const kindOf = (key) => (key === "commons" ? { label: "House of Commons", colour: "#1E4FB8" } : EVENT_KINDS.find((k) => k.key === key)) ?? { label: "Career", colour: "#1E4FB8" };

function Out({ href, children }) {
  return <a href={href} target="_blank" rel="noreferrer">{children}<span className="sr-only"> (opens in a new tab)</span></a>;
}

function Committee({ name, role }) {
  const record = COMMITTEES[name];
  return (
    <>
      <section className="mp-plain"><h3>In plain English</h3><p>{PLAIN[name] ?? committeeInShort(name, record)}</p></section>
      <section><h3>What kind of committee</h3><p>{committeeKind(name, record)}</p></section>
      <section>
        <h3>Their part in it</h3>
        <p>{role === "Chair" ? "Chaired it: ran its meetings and spoke for it." : role ? `${role}.` : "Sat on it as one of its members."}</p>
      </section>
      {(record?.purpose || record?.bill?.long) && (
        <section className="mp-official">
          <h3>{record.purpose ? "Parliament’s official wording" : "The bill’s official description"}</h3>
          <p>{record.purpose ?? `${record.bill.title}. ${record.bill.long}`}</p>
        </section>
      )}
      {record?.from && <p className="mp-small">The committee itself {record.to ? `ran from ${monthYear(record.from)} to ${monthYear(record.to)}` : `was set up in ${monthYear(record.from)}`}.</p>}
      {record && (
        <footer className="mp-sources">
          <h3>Read more on Parliament’s website</h3>
          <ul>
            <li><Out href={`https://committees.parliament.uk/committee/${record.id}/`}>The committee’s page</Out></li>
            {record.bill && <li><Out href={`https://bills.parliament.uk/bills/${record.bill.id}`}>The bill’s page</Out></li>}
          </ul>
        </footer>
      )}
    </>
  );
}

function Body({ event }) {
  if (event.kind === "committee") return <Committee name={event.title} role={event.sub} />;
  if (PLACE[event.kind]) return <section><h3>What it means</h3><p>{PLACE[event.kind]}</p></section>;
  if (event.kind === "party") return <section><h3>What it means</h3><p>{explainParty(event.name ?? event.title)}</p></section>;
  const note = explainPost(event.title, event.kind);
  const subject = (event.kind === "gov" || event.kind === "opp") && postSubject(event.title);
  return (
    <>
      <section className="mp-plain"><h3>In plain English</h3><p>{note.what}</p>{subject && <p>{subject}</p>}</section>
      {note.why && <section><h3>Why it matters</h3><p>{note.why}</p></section>}
    </>
  );
}

// What one entry on a career timeline was: opened by pressing it.
export default function RolePopup({ event, person, now, onClose, returnFocusRef }) {
  const panelRef = useRef(null);
  const closeRef = useRef(null);
  const [closing, close] = useExit(onClose);
  useDialog({ open: true, onClose: close, panelRef, returnFocusRef, initialFocusRef: closeRef });
  const kind = kindOf(event.kind);
  const single = event.kind === "lost" || event.start === event.end;
  const when = single ? monthYear(event.start) : `${monthYear(event.start)} to ${event.end ? monthYear(event.end) : "now"} (${duration(event.start, event.end, now)})`;

  return createPortal(
    <div className="mp-layer" data-closing={closing || undefined} onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div ref={panelRef} className="mp-box" role="dialog" aria-modal="true" aria-labelledby="role-h" tabIndex={-1} style={{ "--c": kind.colour }}>
        <header className="mp-top">
          <div>
            <p className="mp-side">{kind.label}</p>
            <h2 id="role-h">{event.title}</h2>
            <p className="mp-side" style={{ margin: "8px 0 0" }}>{person}: {when}</p>
          </div>
          <button ref={closeRef} type="button" className="mp-x" aria-label="Close" onClick={close}><CloseX size={16} /></button>
        </header>
        <div className="mp-body">
          <Body event={event} />
        </div>
      </div>
    </div>,
    document.body,
  );
}
