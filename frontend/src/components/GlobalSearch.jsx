import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { supabase } from "../supabaseClient";
import { MP_LIST_COLUMNS } from "../lib/mpRows";
import { FONT_BODY } from "../theme";
import { partyColour } from "../lib/format";
import { IconSearch, IconGlossary, IconSettings, IconMethodology, IconShield, IconFeed, IconBook, IconAbout, IconPin } from "./icons";
import { SECTIONS, SECTION_LABEL_BY_KEY, HUB_BY_PAGE } from "../data/sidebarSections";
import { wantHeading } from "../lib/jumpToHeading";
import { filtersForPhrase } from "../lib/careerFilters";
import { navigate } from "../lib/route";
import { useT } from "../lib/useLang";

// Where a search result sends you when it isn't one of the page links.
const goHash = (hash) => {
  navigate(hash);
};

// Words that suggest someone is looking for who held a government post.
const OFFICE_WORDS = /\b(secretary|minister|chancellor|leader|whip|chair|speaker|attorney|treasury|lord chancellor)\b/i;

const GROUP_LABEL = { fontFamily: FONT_BODY, fontSize: 12, fontWeight: 700, color: "var(--sb-faint)", padding: "4px 8px" };

function ResultGroup({ label, children }) {
  return (
    <div style={{ marginBottom: 4 }}>
      <div style={GROUP_LABEL}>{label}</div>
      {children}
    </div>
  );
}

function ResultRow({ onClick, title, sub, dot, icon: Icon }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{ display: "flex", alignItems: "center", gap: 8, width: "100%", background: "none", border: "none", padding: "7px 8px", borderRadius: 7, cursor: "pointer", textAlign: "left" }}
      onMouseEnter={(e) => { e.currentTarget.style.background = "var(--sb-hover)"; }}
      onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
    >
      {dot && <span style={{ width: 6, height: 6, borderRadius: "50%", background: dot, flexShrink: 0 }} />}
      {Icon && <span style={{ display: "flex", color: "var(--sb-soft)", flexShrink: 0 }}><Icon size={13} /></span>}
      <span style={{ minWidth: 0 }}>
        <div style={{ fontFamily: FONT_BODY, fontSize: 14, color: "var(--sb-strong)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{title}</div>
        {sub && <div style={{ fontFamily: FONT_BODY, fontSize: 12, color: "var(--sb-soft)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{sub}</div>}
      </span>
    </button>
  );
}

// Flattened once at module load, not per render — SECTIONS doesn't change
// at runtime, and it's already part of the eager bundle regardless (the
// Sidebar it normally feeds is eager too), so there's no bundle cost to
// pulling it in here as well. PAGES skips "glossary" itself: a glossary
// TERM match already offers exactly that destination, so the page entry
// would just be a second, redundant way to say "go to the Glossary".
// The pages that live outside the menu (the footer's, and Settings) are searchable too.
const EXTRA_PAGES = [
  { key: "myMP", label: "Find your MP", hint: "Your MP, how they vote and what they have declared", icon: IconPin, aka: ["my mp", "who is my mp", "postcode", "represents me", "local mp"] },
  { key: "watchlist", label: "My watchlist", hint: "What has changed for the MPs and bills you follow", icon: IconFeed, aka: ["follow", "following", "alerts", "bills i follow", "saved mps"] },
  { key: "methodology", label: "Where our data comes from", hint: "Sources, how often they update, and where the matching can go wrong", icon: IconMethodology, aka: ["methodology", "sources", "data sources", "how it works", "how accurate", "api", "methods"] },
  { key: "privacy", label: "Privacy policy", hint: "What is stored, and what is not", icon: IconShield, aka: ["privacy", "cookies", "data protection", "gdpr", "tracking", "analytics"] },
  { key: "terms", label: "Terms and conditions", hint: "The rules for using the site", icon: IconBook, aka: ["terms", "terms of use", "legal", "conditions", "disclaimer"] },
  { key: "accessibility", label: "Accessibility", hint: "Text size, motion, contrast and our accessibility statement", icon: IconAbout, aka: ["accessible", "screen reader", "dyslexia", "large text", "reduce motion", "contrast", "calm mode", "colour blind"] },
  { key: "whatsnew", label: "What's new on this site", hint: "Pages and features added recently", icon: IconFeed, aka: ["changelog", "updates", "new features", "release notes", "latest additions"] },
  { key: "settings", label: "Settings", hint: "Your choices for this site", icon: IconSettings, aka: ["preferences", "dark mode", "light mode", "theme", "text size", "options"] },
];
const PAGES = [...SECTIONS.flatMap((s) => s.items).filter((i) => i.key !== "glossary"), ...EXTRA_PAGES];
const PAGE_LABEL = new Map(PAGES.map((p) => [p.key, p.label]));
const PAGE_ICON = new Map(PAGES.map((p) => [p.key, p.icon]));
// Where a page sits in the menus, shown under a result so a visitor learns where to look next time: "Understand it > How Parliament works".
function whereIs(key) {
  const section = SECTION_LABEL_BY_KEY.get(key);
  const group = HUB_BY_PAGE.get(key)?.label;
  return [section, group].filter(Boolean).join(" › ");
}

// Both tables are small enough (~650 MPs, ~100 bills) to keep entirely in
// memory once fetched and filter client-side on every keystroke — a live
// Supabase query per keystroke would be slower and add no real benefit here.
export default function GlobalSearch({ onSelectPolitician, onNavigate, initialQuery = "" }) {
  const t = useT();
  const [politicians, setPoliticians] = useState([]);
  const [bills, setBills] = useState([]);
  const [peers, setPeers] = useState([]);
  // Loaded via a dynamic import, not a static one at the top of this file —
  // GlobalSearch lives in the Sidebar, which (like Home) is in the one
  // bundle every page pays for on first load. The glossary's full term
  // list is sizeable text; statically importing it here would add it to
  // that bundle for every visitor, whether or not they ever open the
  // search box. Deferred until mount instead, same outcome for the user
  // (search works from the first keystroke almost always, since mount
  // happens well before anyone's finished typing) without the eager cost.
  const [glossaryEntries, setGlossaryEntries] = useState([]);
  // Written answers to common questions, loaded on demand for the same reason as the glossary.
  const [answerTools, setAnswerTools] = useState(null);
  // Statistics, councils and donors, loaded on demand for the same reason.
  const [siteTools, setSiteTools] = useState(null);
  // Elections, governments, devolved elections and every seat name since 1950, for the General elections page.
  const [electionTools, setElectionTools] = useState(null);
  // Tax rates and the pages that explore them, loaded on demand.
  const [taxTools, setTaxTools] = useState(null);
  const inputRef = useRef(null);
  const dropdownRef = useRef(null);
  const [query, setQuery] = useState(initialQuery);
  const [open, setOpen] = useState(Boolean(initialQuery));
  const containerRef = useRef(null);

  // Nothing is fetched until the search box is first used (focused or typed in), so a visitor who never searches never pays for the
  // MP list, the glossary, the statistics index and the rest. It starts the moment the box is focused, which is before the first key.
  const [loading, setLoading] = useState(false);
  const startedRef = useRef(false);
  const startLoading = useCallback(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    setLoading(true);
    const people = (async () => {
      const [{ data: p }, { data: b }, { data: l }] = await Promise.all([
        supabase.from("politicians").select(MP_LIST_COLUMNS),
        supabase.from("bills").select("short_title, current_stage, sponsoring_department"),
        supabase.from("peers").select("id, name, party, party_colour, peerage_type"),
      ]);
      setPoliticians(p ?? []);
      setBills(b ?? []);
      setPeers(l ?? []);
    })().catch(() => {});
    const answers = Promise.all([import("../data/answers"), import("../lib/answerSearch")]).then(([a, s]) => setAnswerTools({ answers: a.ANSWERS, find: s.findAnswers }));
    const site = Promise.all([
      import("../lib/siteSearch"), import("../data/onsSectors"), import("../data/councilsIndex.json"),
      import("../data/donorSectors.json"), import("../data/partyDonorSectors.json"), import("../data/donorProfiles.json"), import("../data/pageHeadings.json"), import("../data/pageGuides"),
    ]).then(([ss, ons, councils, donorsA, donorsB, donorsC, headings, guides]) => {
      const measures = ss.buildMeasureIndex(ons.ALL_SERIES, ons.refOf);
      // A heading that only repeats a statistic's name, or another page's name, is left to those results.
      const skip = new Set([...measures.map((m) => m.label), ...PAGE_LABEL.values()].map((l) => String(l).toLowerCase().replace(/[^a-z0-9£%& ]/g, " ").replace(/\s+/g, " ").trim()));
      setSiteTools({
        find: ss,
        measures,
        guides: guides.PAGE_GUIDES,
        sections: ss.buildSectionIndex(headings.default, (k) => PAGE_LABEL.get(k), skip),
        councils: ss.buildCouncilIndex(councils.default.index),
        donors: ss.buildDonorIndex(Object.keys(donorsA.default), Object.keys(donorsB.default), Object.keys(donorsC.default)),
      });
    }).catch(() => {});
    const elections = Promise.all([import("../lib/electionSearch"), import("../data/electionSeatNames.json")]).then(([es, book]) => {
      setElectionTools({ find: es.findElections, index: es.buildElectionIndex(book.default) });
    }).catch(() => {});
    const taxes = import("../lib/taxSearch").then((ts) => { setTaxTools({ find: ts.findTaxes, index: ts.buildTaxIndex() }); }).catch(() => {});
    const glossary = import("../data/glossaryTerms").then(({ PROCEDURE_TERMS, POLITICS_TERMS, STATISTICS_TERMS }) => {
      setGlossaryEntries([...PROCEDURE_TERMS, ...POLITICS_TERMS, ...STATISTICS_TERMS]);
    });
    Promise.allSettled([people, answers, site, elections, taxes, glossary]).then(() => setLoading(false));
  }, []);

  // Opened with words already typed (from the side menu): fetch what the results need without waiting for the box to be focused.
  useEffect(() => { if (initialQuery) startLoading(); }, [initialQuery, startLoading]);

  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // "/" or Ctrl/Cmd+K jumps to the search box from anywhere on the page.
  useEffect(() => {
    function onKey(e) {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName ?? "") || e.target?.isContentEditable;
      const wants = (e.key === "/" && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k");
      if (!wants || !inputRef.current || inputRef.current.offsetParent === null) return;
      e.preventDefault();
      inputRef.current.focus();
      inputRef.current.select();
      setOpen(true);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  // Arrow keys move through the results, Escape closes them.
  function onBoxKeyDown(e) {
    if (e.key === "Escape") {
      setOpen(false);
      inputRef.current?.blur();
      return;
    }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp" && !(e.key === "Enter" && e.target === inputRef.current)) return;
    const buttons = [...(dropdownRef.current?.querySelectorAll("button") ?? [])];
    if (!buttons.length) return;
    e.preventDefault();
    if (e.key === "Enter") { buttons[0].click(); return; }
    const at = buttons.indexOf(document.activeElement);
    const next = e.key === "ArrowDown" ? (at + 1) % buttons.length : at <= 0 ? -1 : at - 1;
    if (next === -1) inputRef.current?.focus(); else buttons[next].focus();
  }

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return { mps: [], peers: [], seats: [], careers: [], offices: false, bills: [], pages: [], sections: [], glossary: [], answers: [], measures: [], councils: [], donors: [], elections: [], taxes: [], trace: false };
    // A question, or at least a couple of words, rather than a name.
    const answers = answerTools && q.length >= 4 ? answerTools.find(q, answerTools.answers, 3) : [];
    const mps = politicians
      .filter((p) => p.name?.toLowerCase().includes(q) || p.constituency?.toLowerCase().includes(q) || p.party?.toLowerCase().includes(q))
      .slice(0, 5);
    const matchedBills = bills.filter((b) => b.short_title?.toLowerCase().includes(q)).slice(0, 5);
    // Pages match on their English name and on their name in the language being read, so a Welsh search finds Welsh page names.
    const pages = siteTools
      ? siteTools.find.findPages(q, PAGES, (p) => [t(p.label), p.label, t(p.hint), p.hint, ...(p.aka ?? []), siteTools.guides[p.key]?.what ?? ""], 5)
      : PAGES.filter((p) => [p.label, p.hint, t(p.label), t(p.hint), ...(p.aka ?? [])].some((w) => w?.toLowerCase().includes(q))).slice(0, 5);
    const sections = siteTools ? siteTools.find.findSections(q, siteTools.sections, 4) : [];
    // Apostrophes and hyphens are ignored on both sides, so "kings speech" finds the King's Speech.
    const plain = (x) => String(x).toLowerCase().replace(/[’'`-]/g, "").replace(/\s+/g, " ");
    const pq = plain(q);
    const glossary = glossaryEntries.filter((g) => plain(g.term).includes(pq) || (g.aliases ?? []).some((a) => plain(a).includes(pq))).slice(0, 4);
    const matchedPeers = peers.filter((p) => p.name?.toLowerCase().includes(q)).slice(0, 4);
    // Constituencies by name, one entry each, opening that seat's page.
    const seats = [...new Set(politicians.map((p) => p.constituency).filter(Boolean))].filter((c) => c.toLowerCase().includes(q)).slice(0, 3);
    const careers = filtersForPhrase(q).slice(0, 3);
    const measures = siteTools ? siteTools.find.findMeasures(q, siteTools.measures, 4) : [];
    const councils = siteTools ? siteTools.find.findCouncils(q, siteTools.councils, 3) : [];
    const donors = siteTools ? siteTools.find.findDonors(q, siteTools.donors, 3) : [];
    const elections = electionTools ? electionTools.find(q, electionTools.index, 5) : [];
    const taxes = taxTools ? taxTools.find(q, taxTools.index, 4) : [];
    return { mps, peers: matchedPeers, seats, careers, offices: OFFICE_WORDS.test(q) && q.length >= 4, bills: matchedBills, pages, sections, glossary, answers, measures, councils, donors, elections, taxes, trace: q.length >= 3 };
  }, [politicians, peers, bills, glossaryEntries, answerTools, siteTools, electionTools, taxTools, query, t]);

  const hasResults = results.mps.length > 0 || results.peers.length > 0 || results.seats.length > 0 || results.careers.length > 0 || results.offices || results.bills.length > 0 || results.pages.length > 0 || results.sections.length > 0 || results.glossary.length > 0 || results.answers.length > 0 || results.measures.length > 0 || results.councils.length > 0 || results.donors.length > 0 || results.elections.length > 0 || results.taxes.length > 0 || results.trace;

  // Said aloud by a screen reader as the results change, since the list appears without the focus moving to it.
  const resultCount = Object.values(results).reduce((n, v) => n + (Array.isArray(v) ? v.length : v ? 1 : 0), 0);
  const announcement = !open || query.trim().length < 2
    ? ""
    : loading && !hasResults ? t("Getting ready.")
    : hasResults ? (resultCount === 1 ? t("1 result. Press the down arrow to move through them.") : t("{n} results. Press the down arrow to move through them.", { n: resultCount }))
    : t("No matches.");

  function selectPolitician(p) {
    onSelectPolitician?.(p);
    setQuery("");
    setOpen(false);
  }

  function selectBill() {
    onNavigate?.("voting");
    setQuery("");
    setOpen(false);
  }

  // Opens a result that lives at its own address, then clears the box.
  function openHash(hash) {
    goHash(hash);
    setQuery("");
    setOpen(false);
  }

  function selectPage(key) {
    onNavigate?.(key);
    setQuery("");
    setOpen(false);
  }

  // A section inside a page: open the page, then scroll to the section once it is there (PageTools does the scrolling).
  function selectSection(h) {
    wantHeading(h.label);
    onNavigate?.(h.page);
    setTimeout(() => window.dispatchEvent(new Event("pt-refresh")), 60);
    setQuery("");
    setOpen(false);
  }

  function selectGlossaryTerm() {
    onNavigate?.("glossary");
    setQuery("");
    setOpen(false);
  }

  return (
    <div ref={containerRef} style={{ position: "relative", marginBottom: 4 }}>
      <div style={{ position: "relative" }} onKeyDown={onBoxKeyDown}>
        <span style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "var(--sb-faint)", display: "flex" }}>
          <IconSearch size={14} />
        </span>
        <input
          ref={inputRef}
          type="search"
          aria-label={t("Search the site")}
          autoComplete="off"
          value={query}
          onChange={(e) => { startLoading(); setQuery(e.target.value); setOpen(true); }}
          onFocus={(e) => { startLoading(); setOpen(true); e.target.style.borderColor = "var(--sb-accent)"; e.target.style.boxShadow = "0 0 0 3px rgba(30,79,184,0.22)"; }}
          onBlur={(e) => { e.target.style.borderColor = "var(--sb-border)"; e.target.style.boxShadow = "none"; }}
          placeholder={t("Search MPs, seats, elections, numbers… (press /)")}
          style={{
            width: "100%", boxSizing: "border-box", padding: "11px 12px 11px 36px",
            fontFamily: FONT_BODY, fontSize: 14, borderRadius: 10,
            border: "1px solid var(--sb-border-strong)", background: "var(--sb-bg)",
            color: "var(--sb-strong)", outline: "none", transition: "border-color 0.15s, box-shadow 0.15s",
          }}
        />
      </div>

      <span className="sr-only" role="status" aria-live="polite">{announcement}</span>

      {open && query.trim().length >= 2 && (
        <div
          ref={dropdownRef}
          role="region"
          aria-label={t("Search results")}
          onKeyDown={onBoxKeyDown}
          style={{
            position: "absolute", top: "calc(100% + 6px)", left: 0, right: 0, zIndex: 20,
            background: "var(--sb-bg-2)", border: "1px solid var(--sb-border-strong)", borderRadius: 10,
            boxShadow: "var(--shadow-2)", padding: 6, maxHeight: "min(60vh, 440px)", overflowY: "auto",
          }}
        >
          {!hasResults && (
            <div style={{ fontFamily: FONT_BODY, fontSize: 12, color: "var(--sb-soft)", padding: "8px 6px" }}>
              {loading ? t("Getting ready…") : t("No matches.")}
            </div>
          )}

          {results.answers.length > 0 && (
            <ResultGroup label={t("Answers")}>
              {results.answers.map((a) => (
                <ResultRow key={a.id} onClick={() => openHash(`#/answers/${a.id}`)} title={a.question} sub={t("A plain-English answer with the latest figures")} />
              ))}
            </ResultGroup>
          )}

          {results.mps.length > 0 && (
            <div style={{ marginBottom: 4 }}>
              <div style={{ fontFamily: FONT_BODY, fontSize: 12, fontWeight: 700, color: "var(--sb-faint)", padding: "4px 8px" }}>
                {t("MPs")}
              </div>
              {results.mps.map((p) => {
                const color = partyColour(p.party_colour, "var(--sb-faint)");
                return (
                  <button
                    key={p.id}
                    onClick={() => selectPolitician(p)}
                    style={{ display: "flex", alignItems: "center", gap: 8, width: "100%", background: "none", border: "none", padding: "7px 8px", borderRadius: 7, cursor: "pointer", textAlign: "left" }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = "var(--sb-hover)"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
                  >
                    <span style={{ width: 6, height: 6, borderRadius: "50%", background: color, flexShrink: 0 }} />
                    <span style={{ minWidth: 0 }}>
                      <div style={{ fontFamily: FONT_BODY, fontSize: 14, color: "var(--sb-strong)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.name}</div>
                      <div style={{ fontFamily: FONT_BODY, fontSize: 12, color: "var(--sb-soft)" }}>{p.party} · {p.constituency}</div>
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {results.peers.length > 0 && (
            <ResultGroup label={t("Peers")}>
              {results.peers.map((p) => (
                <ResultRow key={p.id} onClick={() => openHash(`#/lords/${p.id}`)} title={p.name} sub={`${p.party ?? "Crossbench"} · ${p.peerage_type ?? "Peer"}`} dot={partyColour(p.party_colour, "var(--sb-faint)")} />
              ))}
            </ResultGroup>
          )}

          {results.seats.length > 0 && (
            <ResultGroup label={t("Constituencies")}>
              {results.seats.map((c) => (
                <ResultRow key={c} onClick={() => openHash(`#/constituency/${encodeURIComponent(c)}`)} title={c} sub={t("Result, history and local petitions")} />
              ))}
            </ResultGroup>
          )}

          {(results.careers.length > 0 || results.offices) && (
            <ResultGroup label={t("Explore")}>
              {results.careers.map((f) => (
                <ResultRow key={f.key} onClick={() => openHash(`#/list/career=${f.key}`)} title={`MPs: ${f.label.toLowerCase()}`} sub={t("Filter the MP list")} />
              ))}
              {results.offices && (
                <ResultRow onClick={() => openHash(`#/offices/${encodeURIComponent(query.trim())}`)} title={`Who has held “${query.trim()}”?`} sub={t("Search government and shadow posts")} />
              )}
            </ResultGroup>
          )}

          {results.bills.length > 0 && (
            <div style={{ marginBottom: 4 }}>
              <div style={{ fontFamily: FONT_BODY, fontSize: 12, fontWeight: 700, color: "var(--sb-faint)", padding: "4px 8px" }}>
                {t("Bills")}
              </div>
              {results.bills.map((b, i) => (
                <button
                  key={i}
                  onClick={selectBill}
                  style={{ display: "block", width: "100%", background: "none", border: "none", padding: "7px 8px", borderRadius: 7, cursor: "pointer", textAlign: "left" }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "var(--sb-hover)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
                >
                  <div style={{ fontFamily: FONT_BODY, fontSize: 14, color: "var(--sb-strong)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{b.short_title}</div>
                  <div style={{ fontFamily: FONT_BODY, fontSize: 12, color: "var(--sb-soft)" }}>{b.current_stage ?? "Bill"}</div>
                </button>
              ))}
            </div>
          )}

          {results.elections.length > 0 && (
            <ResultGroup label={t("Elections and governments")}>
              {results.elections.map((x) => (
                <ResultRow key={x.hash} onClick={() => openHash(x.hash)} title={x.name} sub={x.sub} />
              ))}
            </ResultGroup>
          )}

          {results.taxes.length > 0 && (
            <ResultGroup label={t("Tax rates")}>
              {results.taxes.map((x) => (
                <ResultRow key={x.hash + x.name} onClick={() => openHash(x.hash)} title={x.name} sub={x.sub} />
              ))}
            </ResultGroup>
          )}

          {results.measures.length > 0 && (
            <ResultGroup label={t("Statistics")}>
              {results.measures.map((m) => (
                <ResultRow key={m.ref} onClick={() => openHash(`#/indicators/${m.ref}`)} title={m.label} sub={`${m.sectorLabel}: see how it has changed`} />
              ))}
            </ResultGroup>
          )}

          {results.councils.length > 0 && (
            <ResultGroup label={t("Councils")}>
              {results.councils.map((c) => (
                <ResultRow key={c.id} onClick={() => openHash(`#/councils/${c.id}`)} title={c.name} sub={c.control || "Who runs it and who sits on it"} />
              ))}
            </ResultGroup>
          )}

          {results.donors.length > 0 && (
            <ResultGroup label={t("Money")}>
              {results.donors.map((d) => (
                <ResultRow key={d.name} onClick={() => openHash(`#/followTheMoney/${encodeURIComponent(d.name)}`)} title={d.name} sub={t("Trace everyone this donor has funded")} />
              ))}
              {results.trace && (
                <ResultRow onClick={() => openHash(`#/followTheMoney/${encodeURIComponent(query.trim())}`)} title={`Trace “${query.trim()}” as a donor`} sub={t("Search MPs' interests and party donations for this name")} />
              )}
            </ResultGroup>
          )}

          {results.pages.length > 0 && (
            <ResultGroup label={t("Pages")}>
              {results.pages.map((p) => (
                <ResultRow key={p.key} onClick={() => selectPage(p.key)} icon={p.icon} title={t(p.label)} sub={whereIs(p.key)} />
              ))}
            </ResultGroup>
          )}

          {results.sections.length > 0 && (
            <ResultGroup label={t("Inside pages")}>
              {results.sections.map((h) => (
                <ResultRow key={`${h.page}|${h.label}`} onClick={() => selectSection(h)} icon={PAGE_ICON.get(h.page)} title={h.label} sub={`In ${t(h.pageLabel)}`} />
              ))}
            </ResultGroup>
          )}

          {results.glossary.length > 0 && (
            <div>
              <div style={{ fontFamily: FONT_BODY, fontSize: 12, fontWeight: 700, color: "var(--sb-faint)", padding: "4px 8px" }}>
                {t("Glossary")}
              </div>
              {results.glossary.map((g) => (
                <button
                  key={g.term}
                  onClick={selectGlossaryTerm}
                  style={{ display: "flex", alignItems: "flex-start", gap: 8, width: "100%", background: "none", border: "none", padding: "7px 8px", borderRadius: 7, cursor: "pointer", textAlign: "left" }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "var(--sb-hover)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
                >
                  <span style={{ display: "flex", color: "var(--sb-soft)", flexShrink: 0, marginTop: 2 }}>
                    <IconGlossary size={13} />
                  </span>
                  <span style={{ minWidth: 0 }}>
                    <div style={{ fontFamily: FONT_BODY, fontSize: 14, color: "var(--sb-strong)" }}>{g.term}</div>
                    <div style={{ fontFamily: FONT_BODY, fontSize: 12, color: "var(--sb-soft)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{g.def}</div>
                  </span>
                </button>
              ))}
            </div>
          )}


          {(results.donors.length === 0 && results.trace) && (
            <ResultGroup label={t("Money")}>
              {results.donors.map((d) => (
                <ResultRow key={d.name} onClick={() => openHash(`#/followTheMoney/${encodeURIComponent(d.name)}`)} title={d.name} sub={t("Trace everyone this donor has funded")} />
              ))}
              {results.trace && (
                <ResultRow onClick={() => openHash(`#/followTheMoney/${encodeURIComponent(query.trim())}`)} title={`Trace “${query.trim()}” as a donor`} sub={t("Search MPs' interests and party donations for this name")} />
              )}
            </ResultGroup>
          )}
        </div>
      )}
    </div>
  );
}
