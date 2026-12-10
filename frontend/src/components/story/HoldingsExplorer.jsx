/** @jsxImportSource react */
import { useEffect, useMemo, useState } from "react";
import Unfold, { Batches } from "../Unfold";
import { expand, visibleRows, byCompany, byPerson, partiesIn, displayName } from "../../lib/holdingsView";
import { industryOf, INDUSTRY_COLOURS, OTHER } from "../../lib/companyIndustry";
import { HolderFace, FaceStack, CompanyMark, HolderStat, Chevron } from "./HoldingsBits";
import { HolderGrid, HoldingList, PersonLink, Tags } from "./HoldingsCompany";
import { useMpPages } from "../../lib/useMpPages";
import { partyHue } from "../../lib/areaReps";
import "../../accountability.css";
import "../../holdings.css";

// Every share and investment holding declared in the Commons and Lords registers (data/shareholdings.json), by company or by person. A count here is a count of declarations over
// each House's own threshold, not an amount of money: neither register publishes a value or a percentage.
const PAGE = 25;
const HOUSE_WORD = { C: "MP", L: "Peer" };
function CompanyRow({ g, people, mpIds }) {
  const [open, setOpen] = useState(false);
  const everyone = [...new Set(g.rows.map((r) => r.p))].map((i) => people[i]).sort((a, b) => a.name.localeCompare(b.name));
  const { title } = displayName(g.name);
  return (
    <li className="hx-row" data-open={open || undefined} style={{ "--ind": INDUSTRY_COLOURS[g.industry] }}>
      <button type="button" className="hx-head" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="hx-lead">
          <CompanyMark k={g.key} name={g.name} size={48} />
          <span className="hx-main">
            <b>{title}</b>
            <Tags industry={g.industry} description={g.description} />
            <FaceStack people={everyone} max={6} size={28} />
          </span>
        </span>
        <HolderStat holders={g.holders} mps={g.mps} peers={g.peers} />
      </button>
      <Unfold open={open}><HolderGrid g={g} people={people} mpIds={mpIds} /></Unfold>
    </li>
  );
}

function PersonRow({ x, mpIds }) {
  const [open, setOpen] = useState(false);
  const { person, rows } = x;
  return (
    <li className="hx-row" data-open={open || undefined} style={{ "--ind": partyHue(person.party) }}>
      <button type="button" className="hx-head" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="hx-lead">
          <HolderFace person={person} size={56} />
          <span className="hx-main">
            <b>{person.name}</b>
            <span className="hx-meta"><em>{HOUSE_WORD[person.house]}</em><span className="hx-party"><i aria-hidden="true" />{person.party || "No party"}</span>{person.house === "C" && person.place ? <span>{person.place}</span> : null}</span>
          </span>
        </span>
        <span className="hxb-stat"><span className="hxb-stat-n"><b>{rows.length}</b><small>{rows.length === 1 ? "holding" : "holdings"}</small></span><Chevron /></span>
      </button>
      <Unfold open={open}>
        <div className="hx-open">
          <HoldingList rows={rows} />
          <p className="hx-link"><PersonLink person={person} mpIds={mpIds} /></p>
        </div>
      </Unfold>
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
          <button type="button" aria-pressed={industry === "all"} onClick={() => { setIndustry("all"); reset(); }}><span className="hx-chip-name">All industries</span><span className="hx-chip-n">{companies.length.toLocaleString("en-GB")}</span></button>
          {industries.map(([name, count]) => (
            <button key={name} type="button" aria-pressed={industry === name} style={{ "--c": INDUSTRY_COLOURS[name] }} onClick={() => { setIndustry(name); reset(); }}>
              <i aria-hidden="true" /><span className="hx-chip-name">{name}</span><span className="hx-chip-n">{count.toLocaleString("en-GB")}</span>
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
