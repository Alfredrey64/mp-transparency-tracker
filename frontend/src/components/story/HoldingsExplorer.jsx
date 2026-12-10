/** @jsxImportSource react */
import { useEffect, useMemo, useState } from "react";
import { supabase } from "../../supabaseClient";
import { Batches } from "../Unfold";
import { expand, visibleRows, byCompany, byPerson, partiesIn, KIND_SHORT } from "../../lib/holdingsView";
import { industryOf, INDUSTRY_COLOURS, OTHER } from "../../lib/companyIndustry";
import { HolderFace, FaceStack, CompanyMark } from "./HoldingsBits";
import "../../accountability.css";
import "../../holdings.css";

// Every share and investment holding declared in the Commons and Lords registers (data/shareholdings.json), by company or by person. A count here is a count of declarations over
// each House's own threshold, not an amount of money: neither register publishes a value or a percentage.
const PAGE = 25;
const HOUSE_WORD = { C: "MP", L: "Peer" };
const day = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
const endedText = (ended) => (ended === "unknown" ? "Ended" : `Ended ${day(ended)}`);

// MPs are linked to their profile by the id Parliament gives them; the site keeps its own number, so one short list is asked for the first time an MP is shown.
function useMpPages(enabled) {
  const [ids, setIds] = useState(null);
  useEffect(() => {
    if (!enabled || ids) return undefined;
    let live = true;
    supabase.from("politicians").select("id, parliament_member_id").then(({ data }) => { if (live && data) setIds(new Map(data.map((r) => [r.parliament_member_id, r.id]))); });
    return () => { live = false; };
  }, [enabled, ids]);
  return ids;
}

function Who({ person, mpIds, bare = false }) {
  const href = person.house === "L" ? `#/lords/${person.id}` : mpIds?.get(person.id) ? `#/mp/${mpIds.get(person.id)}` : null;
  return (
    <span className="hx-who">
      {href ? <a href={href}>{person.name}</a> : <b>{person.name}</b>}
      {!bare && <small>{HOUSE_WORD[person.house]}{person.party ? `, ${person.party}` : ""}{person.house === "C" && person.place ? `, ${person.place}` : ""}</small>}
    </span>
  );
}

function Detail({ r }) {
  const bits = [KIND_SHORT[r.kind], r.jointly ? "held jointly with a partner" : null].filter(Boolean);
  return <>{bits.length > 0 && <span>{bits.join(", ")}</span>}{r.ended && <em>{endedText(r.ended)}</em>}</>;
}

function CompanyRow({ g, people, mpIds }) {
  const [open, setOpen] = useState(false);
  const parts = [g.mps ? `${g.mps} MP${g.mps === 1 ? "" : "s"}` : null, g.peers ? `${g.peers} peer${g.peers === 1 ? "" : "s"}` : null].filter(Boolean).join(" and ");
  const everyone = [...new Set(g.rows.map((r) => r.p))].map((i) => people[i]).sort((a, b) => a.name.localeCompare(b.name));
  const holders = open ? everyone.map((person) => ({ person, rows: g.rows.filter((r) => r.p === person.i) })) : [];
  return (
    <li className="hx-row" data-open={open || undefined} style={{ "--ind": INDUSTRY_COLOURS[g.industry] }}>
      <button type="button" className="hx-head" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="hx-lead">
          <CompanyMark k={g.key} name={g.name} size={44} />
          <span className="hx-main">
            <b>{g.name}</b>
            {g.description && <small>{g.description}</small>}
            <span className="hx-ind"><i aria-hidden="true" />{g.industry}</span>
          </span>
        </span>
        <span className="hx-count">
          <FaceStack people={everyone} max={5} size={30} />
          <b>{g.holders}</b><small>{parts}</small>
          <span className="hx-mix" aria-hidden="true"><i className="m" style={{ width: `${(g.mps / g.holders) * 100}%` }} /><i className="p" style={{ width: `${(g.peers / g.holders) * 100}%` }} /></span>
        </span>
      </button>
      {open && (
        <ul className="hx-people">
          {holders.map(({ person, rows }) => (
            <li key={person.i} data-house={person.house}>
              <HolderFace person={person} size={56} />
              <span className="hx-card">
                <Who person={person} mpIds={mpIds} />
                {rows.map((r, k) => <span key={k} className="hx-detail"><Detail r={r} /></span>)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

function PersonRow({ x, mpIds }) {
  const [open, setOpen] = useState(false);
  const { person, rows } = x;
  return (
    <li className="hx-row" data-open={open || undefined}>
      <button type="button" className="hx-head" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="hx-lead">
          <HolderFace person={person} size={56} />
          <span className="hx-main"><b>{person.name}</b><small>{HOUSE_WORD[person.house]}{person.party ? `, ${person.party}` : ""}{person.house === "C" && person.place ? `, ${person.place}` : ""}</small></span>
        </span>
        <span className="hx-count"><b>{rows.length}</b><small>{rows.length === 1 ? "holding" : "holdings"}</small></span>
      </button>
      {open && (
        <>
          <ul className="hx-people">
            {rows.map((r, k) => (
              <li key={k}><CompanyMark k={r.key} name={r.company} size={40} /><span className="hx-card"><span className="hx-who"><b>{r.company}</b>{r.description && <small>{r.description}</small>}</span><span className="hx-detail"><Detail r={r} /></span></span></li>
            ))}
          </ul>
          <p className="hx-link"><Who person={person} mpIds={mpIds} /></p>
        </>
      )}
    </li>
  );
}

export default function HoldingsExplorer({ file }) {
  const data = useMemo(() => expand(file), [file]);
  const [mode, setMode] = useState("company");
  const [q, setQ] = useState("");
  const [house, setHouse] = useState("all");
  const [party, setParty] = useState("all");
  const [ended, setEnded] = useState(false);
  const [industry, setIndustry] = useState("all");
  const [shown, setShown] = useState(PAGE);
  const mpIds = useMpPages(true);
  // A bar in the picture above asks for its company to be looked up here (see searchFor in HoldingsArt).
  useEffect(() => {
    // The detail is a company name, or { q, mode, industry } from a picture that wants the list sorted to something.
    const onSearch = (e) => {
      const d = typeof e.detail === "object" && e.detail ? e.detail : { q: e.detail };
      setMode(d.mode === "person" ? "person" : "company");
      setQ(String(d.q ?? ""));
      setIndustry(d.industry ?? "all");
      setHouse("all"); setParty("all"); setShown(PAGE);
    };
    window.addEventListener("holdings-search", onSearch);
    return () => window.removeEventListener("holdings-search", onSearch);
  }, []);
  const parties = useMemo(() => partiesIn(data, house), [data, house]);
  const rows = useMemo(() => visibleRows(data, { house, party, ended }), [data, house, party, ended]);
  const companies = useMemo(() => byCompany(rows, data.people, q).map((g) => ({ ...g, industry: industryOf(g.name, g.description, g.key).industry })), [rows, data.people, q]);
  const industries = useMemo(() => {
    const count = new Map();
    for (const g of companies) count.set(g.industry, (count.get(g.industry) ?? 0) + 1);
    return [...count.entries()].sort((a, b) => (a[0] === OTHER) - (b[0] === OTHER) || b[1] - a[1] || a[0].localeCompare(b[0]));
  }, [companies]);
  const list = useMemo(() => (mode === "company" ? (industry === "all" ? companies : companies.filter((g) => g.industry === industry)) : byPerson(rows, data.people, q)), [mode, companies, industry, rows, data.people, q]);
  const reset = () => setShown(PAGE);
  const one = list.length === 1;
  const noun = mode === "company" ? (one ? "company" : "companies") : (one ? "person" : "people");
  const tally = `${list.length.toLocaleString("en-GB")} ${noun}${q.trim() || (mode === "company" && industry !== "all") ? (one ? " matches" : " match") : ""}${mode === "company" && industry !== "all" ? ` in ${industry}` : ""}`;
  return (
    <div className="hx" id="holdings-list">
      <div className="ac-tools" role="group" aria-label="Look up by">
        <button type="button" aria-pressed={mode === "company"} onClick={() => { setMode("company"); reset(); }}>By company</button>
        <button type="button" aria-pressed={mode === "person"} onClick={() => { setMode("person"); reset(); }}>By person</button>
      </div>
      <div className="ac-tools">
        <input type="search" aria-label={mode === "company" ? "Search companies" : "Search by name"} placeholder={mode === "company" ? "Search a company, such as Barclays" : "Search a name"} value={q} onChange={(e) => { setQ(e.target.value); reset(); }} />
        <select aria-label="House" value={house} onChange={(e) => { setHouse(e.target.value); setParty("all"); reset(); }}>
          <option value="all">Both Houses</option>
          <option value="C">House of Commons</option>
          <option value="L">House of Lords</option>
        </select>
        <select aria-label="Party" value={party} onChange={(e) => { setParty(e.target.value); reset(); }}>
          <option value="all">Every party</option>
          {parties.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
      </div>
      <label className="hx-check"><input type="checkbox" checked={ended} onChange={(e) => { setEnded(e.target.checked); reset(); }} /> Include holdings that have ended</label>
      {mode === "company" && industries.length > 1 && (
        <div className="hx-chips" role="group" aria-label="Industry">
          <button type="button" aria-pressed={industry === "all"} onClick={() => { setIndustry("all"); reset(); }}>All industries <small>{companies.length.toLocaleString("en-GB")}</small></button>
          {industries.map(([name, count]) => (
            <button key={name} type="button" aria-pressed={industry === name} style={{ "--c": INDUSTRY_COLOURS[name] }} onClick={() => { setIndustry(name); reset(); }}>
              <i aria-hidden="true" />{name} <small>{count.toLocaleString("en-GB")}</small>
            </button>
          ))}
        </div>
      )}
      <p className="hx-tally" aria-live="polite">{tally}</p>
      {list.length === 0 ? <p className="ac-empty">Nothing matches. Try a shorter word, or both Houses.</p> : (
        <Batches items={list} shown={shown} page={PAGE} className="hx-list" render={(g, i) => (mode === "company"
          ? <CompanyRow key={g.key} g={g} people={data.people} mpIds={mpIds} />
          : <PersonRow key={`${g.person.house}${g.person.id}-${i}`} x={g} mpIds={mpIds} />)} />
      )}
      {list.length > shown && <button type="button" className="ac-more" onClick={() => setShown(shown + PAGE)}>Show {Math.min(PAGE, list.length - shown)} more ({(list.length - shown).toLocaleString("en-GB")} left)</button>}
    </div>
  );
}
