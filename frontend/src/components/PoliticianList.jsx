import { mpCareers, loadMpCareers } from "../lib/mpCareersData";
import { useState, useMemo, useEffect } from "react";
import { supabase } from "../supabaseClient";
import { MP_LIST_COLUMNS } from "../lib/mpRows";
import { COLORS, FONT_BODY, PAGE_PADDING, readable } from "../theme";
import { counted, partyColour } from "../lib/format";
import { PageHeader } from "./shared";
import PersonCard from "./PersonCard";
import { IconGiftBox } from "./icons";
import { withScrollPreserved } from "../lib/preserveScroll";
import { fetchAllRows } from "../lib/supabasePagination";
import { interestColumns, mpColumns } from "../lib/exportColumns";
import DownloadCsvButton from "./DownloadCsvButton";
import { CAREER_FILTERS, SORTS, applyCareerFilters, sortMps, careerLine } from "../lib/careerFilters";
import { uniqueEntries } from "../lib/registerRows";
import { markEntries } from "../lib/registerDetails";

const FIRST_CARDS = 48;
const CARD_STEP = 80;

function SkeletonCard() {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "12px 14px",
        background: COLORS.paperCard,
        border: `1px solid ${COLORS.hairline}`,
        borderRadius: 12,
      }}
    >
      <div className="skeleton-pulse" style={{ width: 40, height: 40, borderRadius: "50%", flexShrink: 0 }} />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
        <div className="skeleton-pulse" style={{ width: "70%", height: 14, borderRadius: 4 }} />
        <div className="skeleton-pulse" style={{ width: "45%", height: 11, borderRadius: 4 }} />
      </div>
    </div>
  );
}

function keysFromParam(param) {
  const m = /^career=(.+)$/.exec(param ?? "");
  return m ? m[1].split(",").filter((k) => CAREER_FILTERS.some((f) => f.key === k)) : [];
}

// While the MPs are still arriving, the party buttons are drawn invisibly from this list (party, then MPs) so the row already takes the room it will need and
// the list below does not move down when the real ones replace it. It only holds space: if the parties change, the real row simply replaces it.
const PARTY_SPACE = [["Labour", 361], ["Conservative", 118], ["Liberal Democrat", 71], ["Labour (Co-op)", 43], ["Independent", 11], ["Reform UK", 8], ["Scottish National Party", 8], ["Sinn Féin", 7], ["Green Party", 5], ["Democratic Unionist Party", 5], ["Plaid Cymru", 4], ["Social Democratic & Labour Party", 2], ["Your Party", 2], ["Traditional Unionist Voice", 1], ["Ulster Unionist Party", 1], ["Restore Britain", 1], ["Speaker", 1], ["Alliance", 1]];

export default function PoliticianList({ onSelect, initialCareer = null }) {
  const [politicians, setPoliticians] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState("");
  const [activeParty, setActiveParty] = useState("All");
  const [sortBy, setSortBy] = useState("name");
  // Career facts for every MP, loaded after the list (a small file), which
  // switch on the career filters, the extra sorts and the line on each card.
  const [careers, setCareers] = useState(() => mpCareers);
  const [careersFailed, setCareersFailed] = useState(false);
  const [careerKeys, setCareerKeys] = useState(() => keysFromParam(initialCareer));
  // A search result can point here with "#/list/career=minister".
  const [seenCareerParam, setSeenCareerParam] = useState(initialCareer);
  if (seenCareerParam !== initialCareer) {
    setSeenCareerParam(initialCareer);
    setCareerKeys(keysFromParam(initialCareer));
  }

  useEffect(() => {
    async function load() {
      const { data, error } = await supabase
        .from("politicians")
        .select(MP_LIST_COLUMNS)
        .order("name");
      if (error) setError(error.message);
      else setPoliticians(data);
      setLoading(false);
    }
    load();
    loadMpCareers().then(setCareers).catch(() => { setCareers(null); setCareersFailed(true); });
  }, []);

  const parties = useMemo(() => {
    const map = new Map();
    for (const p of politicians) {
      if (!p.party) continue;
      if (!map.has(p.party)) map.set(p.party, { name: p.party, color: partyColour(p.party_colour, COLORS.inkSoft), count: 0 });
      map.get(p.party).count += 1;
    }
    return [...map.values()].sort((a, b) => b.count - a.count);
  }, [politicians]);

  const mpById = useMemo(() => new Map(politicians.map((p) => [p.id, p])), [politicians]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = politicians;
    if (activeParty !== "All") list = list.filter((p) => p.party === activeParty);
    if (q) {
      list = list.filter(
        (p) =>
          p.name?.toLowerCase().includes(q) ||
          p.constituency?.toLowerCase().includes(q) ||
          p.party?.toLowerCase().includes(q)
      );
    }
    list = applyCareerFilters(list, careers, careerKeys);
    list = sortMps(list, careers, sortBy);
    return list;
  }, [politicians, query, activeParty, sortBy, careers, careerKeys]);

  // 650 cards mounted in one go froze a phone for over a second, so the first screenful appears at once and the rest follow in small slices.
  const [grow, setGrow] = useState({ list: null, n: FIRST_CARDS });
  const shown = grow.list === filtered ? grow.n : FIRST_CARDS;
  useEffect(() => {
    if (loading || shown >= filtered.length) return undefined;
    const t = setTimeout(() => setGrow({ list: filtered, n: shown + CARD_STEP }), 40);
    return () => clearTimeout(t);
  }, [filtered, shown, loading]);

  return (
    <div style={{ maxWidth: 1240, margin: "0 auto", padding: PAGE_PADDING }}>
      <PageHeader
        icon={IconGiftBox}
        title="What your MPs have declared"
        subtitle={loading ? "Search, filter and explore declared gifts, donations and interests for the current MPs. Updated daily from the official register." : `Search, filter and explore declared gifts, donations and interests for ${politicians.length} current MPs. Updated daily from the official register.`}
      />

      <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 16, flexWrap: "wrap" }}>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name, constituency, or party"
          style={{
            flex: "1 1 320px",
            maxWidth: 480,
            boxSizing: "border-box",
            padding: "13px 16px",
            fontFamily: FONT_BODY,
            fontSize: 16,
            border: `1px solid ${COLORS.hairline}`,
            borderRadius: 10,
            background: COLORS.paperCard,
            color: COLORS.ink,
            outline: "none",
            transition: "border-color 0.15s, box-shadow 0.15s",
          }}
          onFocus={(e) => (e.target.style.borderColor = COLORS.accent)}
          onBlur={(e) => (e.target.style.borderColor = COLORS.hairline)}
        />
        <label style={{ display: "flex", alignItems: "center", gap: 8, fontFamily: FONT_BODY, fontSize: 13, fontWeight: 600, color: COLORS.inkSoft }}>
          Sort
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            style={{ fontFamily: FONT_BODY, fontSize: 13, fontWeight: 600, color: COLORS.ink, background: COLORS.paperCard, border: `1px solid ${COLORS.hairline}`, borderRadius: 10, padding: "11px 12px", cursor: "pointer" }}
          >
            {SORTS.filter((o) => careers || (o.key === "name" || o.key === "constituency")).map((o) => (
              <option key={o.key} value={o.key}>{o.label}</option>
            ))}
          </select>
        </label>
      </div>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 24 }}>
        <button
          onClick={() => withScrollPreserved(() => setActiveParty("All"))}
          style={{
            fontFamily: FONT_BODY,
            fontSize: 13,
            fontWeight: 600,
            padding: "7px 14px",
            borderRadius: 999,
            border: `1px solid ${activeParty === "All" ? COLORS.accent : COLORS.hairline}`,
            background: activeParty === "All" ? COLORS.accent : "transparent",
            color: activeParty === "All" ? "#fff" : COLORS.inkSoft,
            cursor: "pointer",
            transition: "all 0.15s",
          }}
        >
          All parties
        </button>
        {(loading ? PARTY_SPACE.map(([name, count]) => ({ name, count, color: COLORS.inkSoft, space: true })) : parties).map((party) => {
          const active = activeParty === party.name;
          return (
            <button
              key={party.name}
              onClick={() => withScrollPreserved(() => setActiveParty(active ? "All" : party.name))}
              {...(party.space ? { disabled: true, tabIndex: -1, "aria-hidden": "true" } : null)}
              style={{
                visibility: party.space ? "hidden" : undefined,
                fontFamily: FONT_BODY,
                fontSize: 13,
                fontWeight: 600,
                display: "flex",
                alignItems: "center",
                gap: 6,
                padding: "7px 14px",
                borderRadius: 999,
                border: `1px solid ${active ? party.color : COLORS.hairline}`,
                background: active ? `${party.color}1a` : "transparent",
                color: active ? party.color : COLORS.inkSoft,
                cursor: "pointer",
                transition: "all 0.15s",
              }}
            >
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: party.color }} />
              {party.name}
              <span style={{ opacity: 0.85, fontWeight: 400 }}>{party.count}</span>
            </button>
          );
        })}
      </div>

      {/* The career filters arrive a moment after the list: their place is kept, so the list does not move down when they appear. */}
      {!careers && !careersFailed && <div aria-hidden="true" className="pl-careers" />}
      {careers && (
        <div className="pl-careers" style={{ marginBottom: 20 }}>
          <div style={{ fontFamily: FONT_BODY, fontSize: 12.5, fontWeight: 700, color: COLORS.inkSoft, marginBottom: 8 }}>Filter by career</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            {CAREER_FILTERS.map((f) => {
              const on = careerKeys.includes(f.key);
              return (
                <button
                  key={f.key}
                  type="button"
                  aria-pressed={on}
                  onClick={() => withScrollPreserved(() => setCareerKeys((prev) => (on ? prev.filter((k) => k !== f.key) : [...prev, f.key])))}
                  style={{
                    fontFamily: FONT_BODY, fontSize: 13, fontWeight: 600, padding: "7px 14px", borderRadius: 999, cursor: "pointer",
                    border: `1px solid ${on ? COLORS.accent : COLORS.hairline}`, background: on ? `${COLORS.accent}1f` : "transparent", color: on ? COLORS.accentText : COLORS.inkSoft,
                    transition: "background-color 0.15s, border-color 0.15s, color 0.15s",
                  }}
                >
                  {on ? "✓ " : ""}{f.label}
                </button>
              );
            })}
            {careerKeys.length > 0 && (
              <button type="button" onClick={() => withScrollPreserved(() => setCareerKeys([]))} style={{ background: "none", border: "none", cursor: "pointer", fontFamily: FONT_BODY, fontSize: 13, fontWeight: 700, color: COLORS.accentText }}>
                Clear
              </button>
            )}
          </div>
          {(careerKeys.length > 0 || activeParty !== "All" || query.trim()) && !loading && (
            <div style={{ fontFamily: FONT_BODY, fontSize: 13, color: COLORS.inkSoft, marginTop: 10 }}>
              Showing <strong style={{ color: COLORS.ink }}>{filtered.length.toLocaleString("en-GB")}</strong> of {politicians.length.toLocaleString("en-GB")} MPs.
            </div>
          )}
        </div>
      )}

      {!loading && !error && politicians.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "6px 22px", marginBottom: 20 }}>
          <DownloadCsvButton
            label={`Download ${filtered.length === politicians.length ? "all" : "these"} ${counted(filtered.length, "MP")} (CSV)`}
            slug="mps"
            columns={mpColumns(window.location.origin)}
            rows={filtered}
          />
          <DownloadCsvButton
            label="Download every declared interest, all MPs (CSV)"
            slug="declared-interests-all-mps"
            columns={interestColumns((i) => mpById.get(i.politician_id))}
            loadRows={async () => markEntries(uniqueEntries(await fetchAllRows(() => supabase.from("financial_interests").select("*").order("id"))), { all: true })}
          />
        </div>
      )}

      {error && (
        <div style={{ color: readable("#9C3B3B"), fontFamily: FONT_BODY, fontSize: 13.5, marginBottom: 16 }}>
          Couldn't load data: {error}
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(280px, 100%), 1fr))", gap: 12 }}>
        {loading &&
          Array.from({ length: 12 }).map((_, i) => <SkeletonCard key={i} />)}

        {!loading &&
          filtered.slice(0, shown).map((p, i) => {
            const color = partyColour(p.party_colour, COLORS.inkSoft);
            return (
              <PersonCard
                key={p.id}
                index={i}
                name={p.name}
                photo={p.thumbnail_url}
                color={color}
                line={`${p.party} · ${p.constituency}`}
                extra={careers && careerLine(careers[p.parliament_member_id]) ? careerLine(careers[p.parliament_member_id]) : null}
                onClick={() => onSelect(p)}
              />
            );
          })}

        {!loading && filtered.length === 0 && (
          <div style={{ gridColumn: "1 / -1", fontFamily: FONT_BODY, fontSize: 13.5, color: COLORS.inkSoft, textAlign: "center", padding: "20px 0" }}>
            No MPs match your filters.
          </div>
        )}
      </div>
    </div>
  );
}
