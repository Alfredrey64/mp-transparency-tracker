import { useState, useEffect, useMemo } from "react";
import { m as motion, AnimatePresence } from "motion/react";
import { supabase } from "../supabaseClient";
import { COLORS, FONT_DISPLAY, FONT_BODY, PAGE_PADDING, readable, chip } from "../theme";
import { partyColour, formatDate } from "../lib/format";
import { PageHeader } from "./shared";
import { LoadFailedNote } from "./LoadFailedNote";
import { IconFormerMP } from "./icons";
import { withScrollPreserved } from "../lib/preserveScroll";
import Loading from "./Loading";
import { GlanceCard, YearColumns } from "./Glance";
import { Stats } from "./insight";

const REASON_COLOR = {
  "Resigned": "#B08A2E",
  "Did not return at the next election": COLORS.inkSoft,
  "Death": "#6B5B95",
};
// Hex versions of the same colours, for the chart (which mixes and checks them).
const REASON_HEX = { "Resigned": "#C7871A", "Did not return at the next election": "#5B77B8", "Death": "#7A5AF0" };
const OTHER_HEX = "#8A93A6";

const REASON_ORDER = ["Resigned", "Did not return at the next election", "Death"];

const SORTS = [
  { key: "recent", label: "Most recent" },
  { key: "az", label: "A–Z" },
];

function Avatar({ url, name, color }) {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);
  if (!url || errored) {
    return (
      <div style={{ width: 44, height: 44, borderRadius: "50%", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", ...chip(color), fontFamily: FONT_DISPLAY, fontSize: 15, fontWeight: 600 }}>
        {name?.split(/\s+/).map((w) => w[0]).slice(-2).join("").toUpperCase()}
      </div>
    );
  }
  return (
    <div style={{ width: 44, height: 44, borderRadius: "50%", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", background: COLORS.paperCard, border: `1px solid ${COLORS.hairline}` }}>
      <img loading="lazy" decoding="async"
        src={url}
        alt=""
        onLoad={() => setLoaded(true)}
        onError={() => setErrored(true)}
        style={{ width: 32, height: 32, borderRadius: "50%", objectFit: "cover", objectPosition: "center", opacity: loaded ? 1 : 0, transition: "opacity 0.25s ease" }}
      />
    </div>
  );
}

export default function FormerMps() {
  const [mps, setMps] = useState(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [reasonFilter, setReasonFilter] = useState("All");
  const [sort, setSort] = useState("recent");
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    async function load() {
      const { data, error } = await supabase
        .from("former_mps")
        .select("*")
        .order("membership_end_date", { ascending: false });
      setFailed(Boolean(error));
      setMps(data ?? []);
    }
    load();
  }, []);

  const reasons = useMemo(() => {
    if (!mps) return [];
    const present = new Set(mps.map((m) => m.membership_end_reason).filter(Boolean));
    const ordered = REASON_ORDER.filter((r) => present.has(r));
    const extra = [...present].filter((r) => !REASON_ORDER.includes(r));
    return [...ordered, ...extra];
  }, [mps]);

  const reasonCounts = useMemo(() => {
    if (!mps) return null;
    const counts = new Map();
    for (const m of mps) {
      const r = m.membership_end_reason ?? "Unknown";
      counts.set(r, (counts.get(r) ?? 0) + 1);
    }
    return counts;
  }, [mps]);

  const leavers = useMemo(() => {
    const byYear = new Map();
    for (const m of mps ?? []) {
      const year = (m.membership_end_date ?? "").slice(0, 4);
      if (!year) continue;
      const reason = m.membership_end_reason ?? "Other";
      const parts = byYear.get(year) ?? new Map();
      parts.set(reason, (parts.get(reason) ?? 0) + 1);
      byYear.set(year, parts);
    }
    return [...byYear.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([year, parts]) => ({
      year,
      parts: [...parts.entries()].sort(([a], [b]) => (REASON_ORDER.indexOf(a) + 1 || 9) - (REASON_ORDER.indexOf(b) + 1 || 9)).map(([label, value]) => ({ label, value, colour: REASON_HEX[label] ?? OTHER_HEX })),
    }));
  }, [mps]);

  const filtered = useMemo(() => {
    if (!mps) return [];
    const q = query.trim().toLowerCase();
    let list = mps.filter((m) => {
      if (reasonFilter !== "All" && m.membership_end_reason !== reasonFilter) return false;
      if (!q) return true;
      return m.name?.toLowerCase().includes(q) || m.constituency?.toLowerCase().includes(q) || m.party?.toLowerCase().includes(q);
    });
    if (sort === "az") {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [mps, query, reasonFilter, sort]);

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: PAGE_PADDING }}>
      <PageHeader
        icon={IconFormerMP}
        kicker="Former MPs"
        title="MPs who have just left"
        subtitle="The most recent MPs to leave the Commons, whether by resignation, at a general election or through death. Kept up to date from the official record."
      />

      <div
        style={{
          background: COLORS.paperCard, border: `1px solid ${COLORS.hairline}`, borderRadius: 12, padding: "14px 18px",
          marginTop: 24, marginBottom: 24, fontFamily: FONT_BODY, fontSize: 13, lineHeight: 1.6, color: COLORS.inkSoft,
        }}
      >
        This shows <em>that</em> someone left and Parliament's own recorded reason for it. It can't tell you what
        they went on to do afterwards. There's no reliable public source for that, so rather than guess, we've
        simply left it out.
      </div>

      {/* The chart, search and filters all arrive with the list: drawn any earlier, the search box would jump down under the chart when it came. */}
      {mps === null && <Loading compact />}

      {mps && mps.length > 0 && (
        <GlanceCard id="h-fm-glance" title="Who has left, and why" lead="Each column is a year, split by the reason Parliament recorded for the MP leaving." style={{ marginTop: 0, marginBottom: 24 }}>
          <Stats
            accent="#1E4FB8"
            items={[
              { value: String(mps.length), label: "MPs have left the Commons" },
              ...REASON_ORDER.filter((r) => reasonCounts?.get(r)).map((r) => ({ value: String(reasonCounts.get(r)), label: r === "Death" ? "died in office" : r === "Resigned" ? "resigned" : "did not return at the election", accent: REASON_HEX[r] })),
            ]}
          />
          <div style={{ marginTop: 22 }}>
            <YearColumns
              label="Number of MPs who left the Commons each year, by recorded reason"
              years={leavers}
            />
          </div>
        </GlanceCard>
      )}

      {mps !== null && (
      <>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search by name, constituency, or party"
        style={{
          width: "100%", maxWidth: 420, boxSizing: "border-box", marginBottom: 16, padding: "12px 16px",
          fontFamily: FONT_BODY, fontSize: 15, border: `1px solid ${COLORS.hairline}`, borderRadius: 10,
          background: COLORS.paperCard, color: COLORS.ink,
        }}
      />

      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 10, marginBottom: 20 }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {["All", ...reasons].map((r) => (
            <button
              key={r}
              onClick={() => withScrollPreserved(() => setReasonFilter(r))}
              style={{
                fontFamily: FONT_BODY, fontSize: 12, fontWeight: 600, padding: "6px 12px", borderRadius: 999,
                border: `1px solid ${reasonFilter === r ? COLORS.accent : COLORS.hairline}`,
                background: reasonFilter === r ? COLORS.accent : "transparent",
                color: reasonFilter === r ? "#fff" : COLORS.inkSoft,
                cursor: "pointer",
              }}
            >
              {r}
            </button>
          ))}
        </div>

        <div style={{ display: "flex", gap: 2, background: COLORS.paperCard, border: `1px solid ${COLORS.hairline}`, borderRadius: 999, padding: 3 }}>
          {SORTS.map((s) => (
            <button
              key={s.key}
              onClick={() => withScrollPreserved(() => setSort(s.key))}
              style={{
                position: "relative", fontFamily: FONT_BODY, fontSize: 12, fontWeight: 600, padding: "6px 12px", borderRadius: 999,
                border: "none", cursor: "pointer", background: "transparent", color: sort === s.key ? "#fff" : COLORS.inkSoft,
              }}
            >
              {sort === s.key && (
                <motion.span
                  layoutId="former-mps-sort-pill"
                  transition={{ type: "spring", stiffness: 500, damping: 45 }}
                  style={{ position: "absolute", inset: 0, background: COLORS.accent, borderRadius: 999, zIndex: 0 }}
                />
              )}
              <span style={{ position: "relative", zIndex: 1 }}>{s.label}</span>
            </button>
          ))}
        </div>
      </div>
      </>
      )}

      {mps !== null && failed && <LoadFailedNote item="the former MPs list" />}
      {mps !== null && !failed && filtered.length === 0 && (
        <div style={{ fontFamily: FONT_BODY, fontSize: 13.5, color: COLORS.inkSoft }}>
          {mps.length === 0 ? "No data yet. Check back after the next daily update." : "No one matches that search."}
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
        {filtered.map((m) => {
          const color = partyColour(m.party_colour, COLORS.inkSoft);
          const reasonColor = REASON_COLOR[m.membership_end_reason] ?? COLORS.inkSoft;
          const isOpen = expanded === m.parliament_member_id;
          return (
            <div key={m.parliament_member_id} style={{ borderBottom: `1px solid ${COLORS.hairline}` }}>
              <button
                onClick={() => withScrollPreserved(() => setExpanded(isOpen ? null : m.parliament_member_id))}
                style={{
                  display: "flex", flexWrap: "wrap", alignItems: "center", gap: "6px 14px", padding: "12px 0", width: "100%",
                  background: "none", border: "none", cursor: "pointer", textAlign: "left",
                }}
              >
                <Avatar url={m.thumbnail_url} name={m.name} color={color} />
                <div style={{ minWidth: 0, flex: "1 1 150px" }}>
                  <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 14.5, color: COLORS.ink }}>{m.name}</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 2 }}>
                    <span style={{ width: 6, height: 6, borderRadius: "50%", background: color, flexShrink: 0 }} />
                    <span style={{ fontFamily: FONT_BODY, fontSize: 12.5, color: COLORS.inkSoft, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", minWidth: 0 }}>
                      {m.party} · {m.constituency}
                    </span>
                  </div>
                </div>
                <div style={{ textAlign: "right", flex: "0 1 auto", marginLeft: "auto" }}>
                  <div style={{ fontFamily: FONT_BODY, fontSize: 12.5, color: COLORS.ink }}>{formatDate(m.membership_end_date)}</div>
                  <div style={{ fontFamily: FONT_BODY, fontSize: 11, fontWeight: 700, color: readable(reasonColor), marginTop: 2 }}>{m.membership_end_reason}</div>
                </div>
                <motion.span animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.2 }} style={{ flexShrink: 0, color: COLORS.inkSoft, fontSize: 11, marginLeft: 4 }}>▾</motion.span>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.22, ease: "easeInOut" }}
                    style={{ overflow: "hidden" }}
                  >
                    <div style={{ padding: "0 0 16px 58px", fontFamily: FONT_BODY, fontSize: 13, color: COLORS.inkSoft, lineHeight: 1.6 }}>
                      Represented {m.constituency} for the {m.party}, until leaving the Commons on{" "}
                      {formatDate(m.membership_end_date)}.
                      <div style={{ marginTop: 8 }}>
                        <a
                          href={`https://members.parliament.uk/member/${m.parliament_member_id}/`}
                          target="_blank"
                          rel="noreferrer"
                          style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 13, color: readable(color) }}
                        >
                          View official Parliament profile ↗
                        </a>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}
