/** @jsxImportSource react */
import { useMemo, useRef } from "react";
import { useDialog } from "../lib/useDialog";
import { useExit } from "../lib/useExit";
import { useDataFile } from "../lib/useDataFile";
import { shareholdings, holdingCompanies } from "../lib/dataFiles";
import { holdingAbout, NOTHING_SAID } from "../lib/holdingAbout";
import { expand, byCompany } from "../lib/holdingsView";
import { aboutEntity } from "../lib/aboutEntity";
import { donorAbout } from "../lib/donorAbout";
import { getDonorSector } from "../lib/donorSectors";
import records from "../data/companyRecords.json";
import codes from "../data/sicCodes.json";
import { INDUSTRY_COLOURS } from "../lib/companyIndustry";
import { CompanyMark, FaceStack } from "./story/HoldingsBits";
import CloseX from "./CloseX";
import CompanyPeople from "./CompanyPeople";
import { companyNumberOf } from "../lib/companyNumber";
import { companyFacts } from "../lib/companyFacts";
import DonorFace from "./DonorFace";
import { donorFace } from "../lib/donorFaces";
import "../entries.css";

// The floating box that opens when a name is pressed in "Where the money came from" or "Shares and investments": what the name is, how the site decided its industry, who else declares it,
// and where to read more. Every line comes from a saved official record or a hand-written profile (lib/aboutEntity.js); nothing is written while the page is open (the hand-written profiles were drafted with AI help), and the box says where each part
// comes from. A name the site knows nothing about says so, and still shows what the register itself says and a link to trace it.
//   about: { name, kind: "donor" | "company", description, status, number, register: [[label, text]], more: [{ text, href }] }

const HOUSE_WORD = { C: "MP", L: "peer" };

function Holders({ keyOf }) {
  const { data } = useDataFile(shareholdings);
  const group = useMemo(() => {
    if (!data) return null;
    const view = expand(data);
    return byCompany(view.rows, view.people).find((g) => g.key === keyOf) ?? null;
  }, [data, keyOf]);
  const people = useMemo(() => {
    if (!group || !data) return [];
    const view = expand(data);
    return [...new Set(group.rows.map((r) => r.p))].map((i) => view.people[i]);
  }, [group, data]);
  if (!group) return null;
  const word = (n, h) => `${n} ${HOUSE_WORD[h]}${n === 1 ? "" : "s"}`;
  return (
    <section>
      <h3>Who declares it</h3>
      <p>{[group.mps ? word(group.mps, "C") : null, group.peers ? word(group.peers, "L") : null].filter(Boolean).join(" and ")} declare{group.holders === 1 ? "s" : ""} a holding in it on Parliament's registers.</p>
      <p><FaceStack people={people} max={8} size={34} /></p>
      <p className="en-sub">{people.slice(0, 10).map((p) => p.name).join(", ")}{people.length > 10 ? `, and ${people.length - 10} more` : ""}.</p>
    </section>
  );
}

// What a company that a member holds shares in does. The Companies House records are read only when such a box is opened.
function CompanyDoes({ about, info }) {
  const { data, failed } = useDataFile(holdingCompanies);
  const record = data?.companies[info.key] ?? null;
  const note = info.blurb ? { text: info.blurb, from: "From the site’s own note on this organisation." }
    : info.describedAs ? { text: `${info.describedAs[0].toUpperCase()}${info.describedAs.slice(1)}.`, from: "Description from Wikidata, the open knowledge base behind Wikipedia." } : null;
  const parts = holdingAbout({ said: about.description ?? "", record, note }, codes);
  const found = record?.n;
  return (
    <section>
      <h3>What it does</h3>
      {parts.map((p) => <div key={p.text}><p>{p.text}</p><p className="en-sub">{p.from}</p></div>)}
      {parts.length === 0 && (data || failed) && <p>{NOTHING_SAID}</p>}
      {found && <CompanyPeople number={companyNumberOf(found)} />}
      <p><a href={found ? `https://find-and-update.company-information.service.gov.uk/company/${encodeURIComponent(found)}` : `https://find-and-update.company-information.service.gov.uk/search?q=${encodeURIComponent(about.name)}`} target="_blank" rel="noreferrer">{found ? "See its record at Companies House" : "Search for it at Companies House"}<span className="sr-only"> (opens in a new tab)</span></a></p>
    </section>
  );
}

export default function AboutDialog({ about, onClose, returnFocusRef }) {
  const panelRef = useRef(null);
  const closeRef = useRef(null);
  const [closing, close] = useExit(onClose);
  useDialog({ open: true, onClose: close, panelRef, returnFocusRef, initialFocusRef: closeRef });
  const info = useMemo(() => aboutEntity(about.name, { kind: about.kind, description: about.description }), [about]);
  const colour = info.industry ? INDUSTRY_COLOURS[info.industry] : null;
  const known = info.blurb || info.describedAs;
  const plain = !known && about.kind === "donor" ? donorAbout({ name: about.name, status: about.status, number: about.number ?? getDonorSector(about.name)?.companyNumber }, { records, codes }) : null;
  const number = about.kind === "donor" && about.status !== "Individual" ? companyNumberOf(about.number ?? getDonorSector(about.name)?.companyNumber) : null;
  const facts = number ? companyFacts(records[number]) : [];
  const links = [...info.links, ...(about.more ?? [])].filter((l, i, all) => all.findIndex((x) => x.href === l.href) === i);
  return (
    <div className="en-layer" data-closing={closing || undefined} onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div ref={panelRef} className="en-box" role="dialog" aria-modal="true" aria-labelledby="ab-h" tabIndex={-1}>
        <div className="en-top">
          <span className="en-label">{about.kind === "company" ? "A company or fund" : "Where the money came from"}</span>
          <button ref={closeRef} type="button" className="en-x" aria-label="Close" onClick={close}><CloseX size={16} /></button>
        </div>
        <h2 id="ab-h" style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {about.kind === "company" && <CompanyMark k={info.key} name={about.name} size={40} />}
          {about.face && <DonorFace name={about.name} status={about.status} size={60} />}
          <span style={{ minWidth: 0, overflowWrap: "anywhere" }}>{about.name}</span>
        </h2>
        {about.face && donorFace(about.name)?.credit && <p className="en-sub">{donorFace(about.name).credit}</p>}
        {info.industry && <p><span className="en-chip" style={{ background: `${colour}1f`, color: "var(--c-ink)", border: `1px solid ${colour}66`, borderRadius: 999, padding: "3px 12px", fontWeight: 700, fontSize: 13 }}>{info.industry}</span></p>}
        {about.kind === "company" && <CompanyDoes about={about} info={info} />}
        {plain && (
          <section>
            <h3>{about.status === "Individual" ? "Who they are" : "What it is"}</h3>
            <p>{plain.text}</p>
            <p className="en-sub">{plain.from}</p>
          </section>
        )}
        {known && about.kind !== "company" && (
          <section>
            <h3>{about.status === "Individual" ? "Who they are" : "What it is"}</h3>
            <p>{info.blurb ?? `${info.describedAs[0].toUpperCase()}${info.describedAs.slice(1)}.`}</p>
            {!info.blurb && <p className="en-sub">Description from Wikidata, the open knowledge base behind Wikipedia.</p>}
          </section>
        )}
        {facts.length > 0 && (
          <section>
            <h3>The company at a glance</h3>
            <dl className="en-glance">{facts.map((f) => <div key={f.label}><dt>{f.label}</dt><dd><b>{f.value}</b>{f.note && <small>{f.note}</small>}</dd></div>)}</dl>
            <p className="en-sub">From its record at Companies House.</p>
          </section>
        )}
        {number && <CompanyPeople number={number} />}
        {about.stands?.length > 0 && (
          <section>
            <h3>What stands out</h3>
            <ul className="en-stands">{about.stands.map((line) => <li key={line}>{line}</li>)}</ul>
          </section>
        )}
        {about.register?.length > 0 && (
          <section>
            <h3>What the register says</h3>
            <dl className="en-facts">{about.register.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          </section>
        )}
        {about.status !== "Individual" && (
          <section>
            <h3>Its industry</h3>
            <p>{info.industry ? (info.label ?? "Placed by the site's rules.") : info.government ? "None is shown: this is a government body, not a business." : known || plain || about.kind === "company" ? "The site does not put it in an industry: what it holds is not enough to place it, so it does not guess." : "The registers do not say what this body does, and the site has not been able to confirm it from a published source, so it shows no industry rather than a guess."}</p>
          </section>
        )}
        {about.kind === "company" && <Holders keyOf={info.key} />}
        <div className="en-link" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {links.map((l) => (
            <a key={l.href} href={l.href} {...(/^https?:/.test(l.href) ? { target: "_blank", rel: "noreferrer" } : { onClick: onClose })}>{l.text}{/^https?:/.test(l.href) && <span className="sr-only"> (opens in a new tab)</span>}</a>
          ))}
        </div>
        <p className="en-sub">{info.blurb || about.kind === "company" ? "Descriptions here were written with AI help from published sources, so check them. " : "Put together from official registers and linked sources. "}A declared interest is not evidence of influence.</p>
      </div>
    </div>
  );
}
