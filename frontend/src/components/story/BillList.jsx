/** @jsxImportSource react */
// What opens under the tree on Backbench bills and motions when one of its boxes is pressed: every bill that box counts, each with what it would do in plain words, who
// brought it in, and the official title behind a button. Kept in data/backbenchBills.json, fetched the first time a box is opened.
import { useEffect, useRef, useState } from "react";
import { useDataFile } from "../../lib/useDataFile";
import { backbenchBills } from "../../lib/dataFiles";
import { billsAt, findBills, groupHeading, GROUPS, KIND_NAMES, OUTCOMES } from "../../lib/backbenchList";
import { initials } from "../../lib/format";
import FaceImg from "../FaceImg";
import Unfold, { Batches } from "../Unfold";
import { LoadFailedNote } from "../LoadFailedNote";

const PAGE = 12;

function Sponsor({ name, memberId }) {
  const [gone, setGone] = useState(false);
  return memberId && !gone
    ? <FaceImg className="pmbl-face" size={38} src={`/portraits/${memberId}.webp`} width={38} height={38} loading="lazy" onError={() => setGone(true)} />
    : <span className="pmbl-face" aria-hidden="true">{initials(name || "?")}</span>;
}

function Bill({ bill, colour, mixed }) {
  const [open, setOpen] = useState(false);
  return (
    <li className="pmbl-card" style={{ "--c": colour }}>
      <Sponsor name={bill.sponsor} memberId={bill.memberId} />
      <div>
        <h4>{bill.title}</h4>
        <p className="pmbl-who">
          {bill.sponsor && <span>{bill.sponsor}{bill.party ? ` (${bill.party})` : ""}</span>}
          <span>{KIND_NAMES[bill.kind]}</span>
          {mixed && <em>{OUTCOMES[bill.outcome]}</em>}
        </p>
      </div>
      <p className="pmbl-plain">{bill.plain}</p>
      <button type="button" className="pmbl-more" aria-expanded={open} onClick={() => setOpen(!open)}>Official title and full text<span aria-hidden="true" /></button>
      <Unfold open={open} className="pmbl-fold">
        <div className="pmbl-official">
          <p>{bill.longTitle || "Parliament publishes no long title for this bill."}</p>
          <a href={`https://bills.parliament.uk/bills/${bill.id}`} target="_blank" rel="noreferrer">Read it on Parliament’s website</a>
        </div>
      </Unfold>
    </li>
  );
}

// `means` and `colours` come from the tree, so a box and its list are described and coloured the same way.
function Listed({ all, group, kind, means, colours, onClose }) {
  const [typed, setTyped] = useState("");
  const [shown, setShown] = useState(PAGE);
  const mine = billsAt(all, group, kind);
  const hits = findBills(mine, typed);
  const mixed = GROUPS[group].outcomes?.length !== 1 && group !== "gone";
  return (
    <>
      <header className="pmbl-head">
        <h3>{groupHeading(group, mine)}</h3>
        <button type="button" className="pmbl-close" onClick={onClose}>Close</button>
        <p>{GROUPS[group].means ?? means}</p>
      </header>
      {mine.length > PAGE && (
        <input className="pmbl-find" type="search" value={typed} onChange={(e) => { setTyped(e.target.value); setShown(PAGE); }} placeholder="Search by subject or name" aria-label="Search these bills" />
      )}
      {typed && <p className="pmbl-found" aria-live="polite">{hits.length === 1 ? "1 bill matches" : `${hits.length} bills match`}</p>}
      <Batches items={hits} shown={shown} page={PAGE} className="pmbl-list" render={(b) => <Bill key={b.id} bill={b} colour={colours[b.outcome === "withdrawn" || b.outcome === "defeated" ? "gone" : b.outcome]} mixed={mixed} />} />
      {hits.length > shown && (
        <button type="button" className="pmbl-show" onClick={() => setShown(shown + PAGE * 2)}>Show more <span>{hits.length - shown} to go</span></button>
      )}
    </>
  );
}

export function BillList({ group, kind, means, colours, onClose }) {
  const { data, failed } = useDataFile(backbenchBills);
  const box = useRef(null);
  // A box pressed above the list may leave it off the bottom of the screen, so once it has folded open its heading is brought up to the middle. A heading already in the
  // upper part of the screen is left where it is.
  useEffect(() => {
    const wait = setTimeout(() => {
      const el = box.current;
      if (!el) return;
      const { top } = el.getBoundingClientRect();
      const behavior = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
      if (top < 0) el.scrollIntoView?.({ behavior, block: "start" });
      else if (top > window.innerHeight * 0.55) window.scrollBy?.({ top: top - window.innerHeight * 0.4, behavior });
    }, 420);
    return () => clearTimeout(wait);
  }, [group]);
  return (
    <div ref={box} className="pmbl" id="pmb-list" role="region" aria-label="The bills in this box">
      {data ? <Listed key={`${group}-${kind}`} all={data} group={group} kind={kind} means={means} colours={colours} onClose={onClose} />
        : failed ? <LoadFailedNote item="the list of bills" /> : <p className="pmbl-wait">Fetching the bills…</p>}
    </div>
  );
}
