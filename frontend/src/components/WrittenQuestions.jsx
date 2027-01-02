/** @jsxImportSource react */
import { useState, useEffect, useMemo, useRef } from "react";
import { m as motion, AnimatePresence } from "motion/react";
import { supabase } from "../supabaseClient";
import { MP_LIST_COLUMNS } from "../lib/mpRows";
import { COLORS, FONT_DISPLAY, FONT_BODY, PAGE_PADDING, readable } from "../theme";
import { PageHeader } from "./shared";
import { LoadFailedNote } from "./LoadFailedNote";
import { counted, formatDate, partyColour, stripHtml } from "../lib/format";
import { IconQuestion, IconSearch } from "./icons";
import DownloadCsvButton from "./DownloadCsvButton";
import { WRITTEN_QUESTION_COLUMNS } from "../lib/exportColumns";
import Loading from "./Loading";
import FaceImg from "./FaceImg";
import QuestionsByDepartment from "./QuestionsByDepartment";
import { countByDepartment } from "../lib/departmentColour";
import { fetchAllRows } from "../lib/supabasePagination";
import { glide } from "../lib/scrollBehavior";
import "../writtenquestions.css";

const WINDOW_DAYS = 30;

function DepartmentDropdown({ value, options, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const items = ["All", ...options];
  const label = value === "All" ? "All departments" : value.trim();

  return (
    <div ref={ref} style={{ position: "relative", width: "100%" }}>
      <motion.button
        type="button"
        onClick={() => setOpen((o) => !o)}
        whileTap={{ scale: 0.98 }}
        style={{
          width: "100%", boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8,
          fontFamily: FONT_BODY, fontSize: 12.5, fontWeight: 600, color: COLORS.ink,
          padding: "8px 12px", borderRadius: 8, border: `1px solid ${open ? COLORS.accent : COLORS.hairline}`,
          background: COLORS.paper, cursor: "pointer", textAlign: "left",
          boxShadow: open ? `0 0 0 3px ${COLORS.accent}22` : "none", transition: "border-color 0.15s, box-shadow 0.15s",
        }}
      >
        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{label}</span>
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          style={{ display: "flex", flexShrink: 0, color: COLORS.inkSoft }}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </motion.span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            style={{
              position: "absolute", top: "calc(100% + 6px)", left: 0, right: 0, zIndex: 20, transformOrigin: "top",
              background: COLORS.paperCard, border: `1px solid ${COLORS.hairline}`, borderRadius: 10,
              boxShadow: "0 12px 28px rgba(30,42,68,0.16)", padding: 5, maxHeight: 280, overflowY: "auto",
            }}
          >
            {items.map((d) => {
              const active = d === value;
              return (
                <motion.button
                  key={d}
                  type="button"
                  onClick={() => {
                    onChange(d);
                    setOpen(false);
                  }}
                  whileHover={{ backgroundColor: `${COLORS.accent}14` }}
                  style={{
                    display: "block", width: "100%", textAlign: "left", fontFamily: FONT_BODY, fontSize: 12.5,
                    fontWeight: 600, color: active ? COLORS.accentText : COLORS.ink,
                    padding: "8px 10px", borderRadius: 7, border: "none",
                    background: active ? `${COLORS.accent}14` : "transparent", cursor: "pointer",
                    overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                  }}
                >
                  {d === "All" ? "All departments" : d.trim()}
                </motion.button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Avatar({ url, name, color, size = 34 }) {
  const [errored, setErrored] = useState(false);
  if (!url || errored) {
    return (
      <div
        style={{
          flexShrink: 0, width: size, height: size, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
          background: `${color}22`, color: readable(color), fontFamily: FONT_DISPLAY, fontSize: size * 0.34, fontWeight: 600,
        }}
      >
        {name?.split(/\s+/).map((w) => w[0]).slice(-2).join("").toUpperCase()}
      </div>
    );
  }
  return (
    <FaceImg size={size} loading="lazy"
      src={url}
     
      onError={() => setErrored(true)}
      style={{ flexShrink: 0, width: size, height: size, borderRadius: "50%", objectFit: "cover", background: COLORS.paper, border: `1px solid ${COLORS.hairline}` }}
    />
  );
}

// Full question/answer text can now run to several paragraphs (the API's
// list endpoint used to hard-truncate both fields around 255 chars, which
// is why this wasn't needed before — see fetch-written-questions.js for
// the fix that fetches the untruncated text). Clamping to a few lines by
// default, with a toggle that only appears when the text actually overflows
// that clamp, keeps short questions compact while still showing long ones
// in full on request.
function ExpandableText({ children, clampLines, style }) {
  const [expanded, setExpanded] = useState(false);
  const [overflows, setOverflows] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    setOverflows(el.scrollHeight - el.clientHeight > 1);
  }, [children]);

  return (
    <div>
      <div
        ref={ref}
        style={{
          ...style,
          ...(expanded ? {} : { display: "-webkit-box", WebkitBoxOrient: "vertical", WebkitLineClamp: clampLines, overflow: "hidden" }),
        }}
      >
        {children}
      </div>
      {overflows && (
        <button
          onClick={() => setExpanded((e) => !e)}
          style={{ marginTop: 6, background: "none", border: "none", padding: 0, cursor: "pointer", fontFamily: FONT_BODY, fontSize: 11.5, fontWeight: 700, color: COLORS.accentText }}
        >
          {expanded ? "Show less" : "Show more"}
        </button>
      )}
    </div>
  );
}

function QuestionCard({ q, politicianById, onSelectPolitician, index }) {
  const color = partyColour(q.asking_member_party_colour, COLORS.inkSoft);
  const answered = Boolean(q.date_answered);
  // politician_id alone isn't enough — Lords members table written
  // questions too, and they're not in the MPs table this map is built
  // from, so a Lords question had a live-looking underlined name that
  // actually crashed the page on click (onSelectPolitician(undefined)).
  const clickable = Boolean(q.politician_id) && politicianById.has(q.politician_id);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.25, delay: Math.min(index, 8) * 0.02 }}
      style={{ background: COLORS.paperCard, border: `1px solid ${COLORS.hairline}`, borderLeft: `3px solid ${answered ? COLORS.accent : "#B08A3E"}`, borderRadius: 12, padding: "16px 18px" }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
        <Avatar url={q.asking_member_thumbnail_url} name={q.asking_member_name} color={color} />
        <div style={{ minWidth: 0, flex: 1 }}>
          <button
            onClick={clickable ? () => onSelectPolitician(politicianById.get(q.politician_id)) : undefined}
            style={{
              background: "none", border: "none", padding: 0, cursor: clickable ? "pointer" : "default",
              fontFamily: FONT_BODY, fontSize: 13.5, fontWeight: 700, color: COLORS.ink, textAlign: "left",
              textDecorationLine: clickable ? "underline" : "none", textDecorationColor: `${color}55`,
            }}
          >
            {q.asking_member_name ?? "Unknown member"}
          </button>
          <div style={{ fontFamily: FONT_BODY, fontSize: 11, color: COLORS.inkSoft }}>
            {q.asking_member_party ?? "No party"} · {q.house}
          </div>
        </div>
        <span
          style={{
            flexShrink: 0, fontFamily: FONT_BODY, fontSize: 11, fontWeight: 700, padding: "3px 9px", borderRadius: 999,
            textTransform: "uppercase", letterSpacing: "0.03em",
            color: answered ? readable(COLORS.accent) : readable("#B08A3E"), background: answered ? `${COLORS.accent}14` : "#B08A3E1a",
          }}
        >
          {answered ? "Answered" : "Awaiting answer"}
        </span>
      </div>

      <div style={{ fontFamily: FONT_BODY, fontSize: 11, fontWeight: 700, color: COLORS.inkSoft, marginTop: 4, marginBottom: 13 }}>
        To {q.answering_body_name ?? "the government"}{q.heading ? ` · ${q.heading}` : ""}
      </div>
      <ExpandableText clampLines={4} style={{ fontFamily: FONT_DISPLAY, fontSize: 15, color: COLORS.ink, lineHeight: 1.5, marginBottom: answered ? 10 : 0 }}>
        {stripHtml(q.question_text)}
      </ExpandableText>
      {answered && q.answer_text && (
        <ExpandableText clampLines={5} style={{ background: COLORS.paper, borderRadius: 10, padding: "10px 14px", fontFamily: FONT_BODY, fontSize: 13, color: COLORS.inkSoft, lineHeight: 1.6 }}>
          {stripHtml(q.answer_text)}
        </ExpandableText>
      )}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 10 }}>
        <span style={{ fontFamily: FONT_BODY, fontSize: 11, color: COLORS.inkSoft }}>
          Tabled {formatDate(q.date_tabled)}{answered ? ` · Answered ${formatDate(q.date_answered)}` : ""}
        </span>
        <a
          href={`https://questions-statements.parliament.uk/written-questions/detail/${q.date_tabled}/${q.uin}`}
          target="_blank"
          rel="noreferrer"
          style={{ fontFamily: FONT_BODY, fontSize: 11, fontWeight: 700, color: COLORS.accentText }}
        >
          Full record ↗
        </a>
      </div>
    </motion.div>
  );
}

export default function WrittenQuestions({ onSelectPolitician, initialQuery = "" }) {
  const [rows, setRows] = useState(null);
  const [failed, setFailed] = useState(false);
  const [politicians, setPoliticians] = useState([]);
  const [query, setQuery] = useState(initialQuery);
  const [statusFilter, setStatusFilter] = useState("All");
  const [houseFilter, setHouseFilter] = useState("All");

  useEffect(() => {
    supabase
      .from("written_questions")
      .select("*")
      .order("date_tabled", { ascending: false })
      .then(({ data, error }) => {
        setFailed(Boolean(error));
        setRows(data ?? []);
      });
    supabase.from("politicians").select(MP_LIST_COLUMNS).then(({ data }) => setPoliticians(data ?? []));
  }, []);

  const politicianById = useMemo(() => new Map(politicians.map((p) => [p.id, p])), [politicians]);

  // Every question of the last month, by department: only the two columns the chart needs, so reading all of them stays quick.
  const [counts, setCounts] = useState(null);
  useEffect(() => {
    let off = false;
    fetchAllRows(() => supabase.from("written_questions").select("answering_body_name,date_answered").order("id"))
      .then((all) => { if (!off) setCounts(countByDepartment(all)); })
      .catch(() => { if (!off) setCounts([]); });
    return () => { off = true; };
  }, []);
  const departments = useMemo(() => (counts ?? []).map((d) => d.name), [counts]);
  const total = useMemo(() => (counts ?? []).reduce((sum, d) => sum + d.total, 0), [counts]);

  // The list holds the newest 1,000 questions. Choosing a department reads its own newest 1,000, and shows what is already here until they arrive.
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [theirs, setTheirs] = useState({});
  useEffect(() => {
    if (departmentFilter === "All") return undefined;
    let off = false;
    supabase.from("written_questions").select("*").eq("answering_body_name", departmentFilter).order("date_tabled", { ascending: false })
      .then(({ data, error }) => { if (!off && !error) setTheirs((t) => ({ ...t, [departmentFilter]: data ?? [] })); });
    return () => { off = true; };
  }, [departmentFilter]);
  const source = departmentFilter === "All" ? rows : theirs[departmentFilter] ?? rows;
  const inDepartment = counts?.find((d) => d.name === departmentFilter)?.total ?? null;
  const choose = (name) => {
    setDepartmentFilter(name);
    if (name !== "All") window.setTimeout(() => document.getElementById("wq-list")?.scrollIntoView({ behavior: glide(), block: "start" }), 0);
  };

  const filtered = useMemo(() => {
    if (!source) return [];
    const q = query.trim().toLowerCase();
    return source.filter((r) => {
      if (houseFilter !== "All" && r.house !== houseFilter) return false;
      if (departmentFilter !== "All" && r.answering_body_name !== departmentFilter) return false;
      if (statusFilter === "Answered" && !r.date_answered) return false;
      if (statusFilter === "Awaiting" && r.date_answered) return false;
      if (q && !(`${r.asking_member_name} ${r.question_text} ${r.heading ?? ""}`.toLowerCase().includes(q))) return false;
      return true;
    });
  }, [source, query, houseFilter, departmentFilter, statusFilter]);

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: PAGE_PADDING }}>
      <PageHeader
        icon={IconQuestion}
        kicker="Written Questions"
        title="What MPs are actually asking ministers"
        subtitle={`Written questions tabled in either House over the last ${WINDOW_DAYS} days. They are one of the clearest day-to-day signs of what an MP is pressing government on, whether or not it makes the news.`}
      />

      <div
        style={{
          background: COLORS.paperCard, border: `1px solid ${COLORS.hairline}`, borderRadius: 12, padding: "14px 18px",
          marginTop: 24, marginBottom: 24, fontFamily: FONT_BODY, fontSize: 13, lineHeight: 1.6, color: COLORS.inkSoft,
        }}
      >
        A rolling {WINDOW_DAYS}-day window, kept up to date daily, not a full historical archive, which runs into the
        hundreds of thousands of questions. Answers shown are the government's own words, unedited.
      </div>

      <QuestionsByDepartment counts={counts} chosen={departmentFilter} onChoose={choose} days={WINDOW_DAYS} />

      <div id="wq-list" style={{ position: "relative", maxWidth: 460, marginBottom: 20, scrollMarginTop: "calc(var(--header-h, 64px) + 12px)" }}>
        <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: COLORS.inkSoft, display: "flex" }}>
          <IconSearch size={15} />
        </span>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by MP, department, or topic…"
          style={{
            width: "100%", boxSizing: "border-box", padding: "11px 14px 11px 36px", fontFamily: FONT_BODY, fontSize: 13.5,
            border: `1px solid ${COLORS.hairline}`, borderRadius: 10, background: COLORS.paperCard, color: COLORS.ink,
          }}
        />
      </div>

      <div
        className="wq-filters"
        style={{
          display: "flex", flexWrap: "wrap", gap: "18px 28px", alignItems: "flex-end",
          background: COLORS.paperCard, border: `1px solid ${COLORS.hairline}`, borderRadius: 12, padding: "14px 16px", marginBottom: 24,
        }}
      >
        <div>
          <div style={{ fontFamily: FONT_BODY, fontWeight: 700, fontSize: 11, color: COLORS.inkSoft, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 7 }}>
            House
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            {["All", "Commons", "Lords"].map((h) => (
              <button
                key={h}
                onClick={() => setHouseFilter(h)}
                style={{
                  fontFamily: FONT_BODY, fontSize: 12.5, fontWeight: 600, padding: "6px 13px", borderRadius: 999,
                  border: `1px solid ${houseFilter === h ? COLORS.accent : COLORS.hairline}`,
                  background: houseFilter === h ? COLORS.accent : "transparent", color: houseFilter === h ? "#fff" : COLORS.inkSoft, cursor: "pointer",
                }}
              >
                {h}
              </button>
            ))}
          </div>
        </div>

        <div className="wq-rule" style={{ width: 1, alignSelf: "stretch", background: COLORS.hairline, minHeight: 44 }} />

        <div>
          <div style={{ fontFamily: FONT_BODY, fontWeight: 700, fontSize: 11, color: COLORS.inkSoft, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 7 }}>
            Status
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            {["All", "Answered", "Awaiting"].map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                style={{
                  fontFamily: FONT_BODY, fontSize: 12.5, fontWeight: 600, padding: "6px 13px", borderRadius: 999,
                  border: `1px solid ${statusFilter === s ? COLORS.accent : COLORS.hairline}`,
                  background: statusFilter === s ? `${COLORS.accent}18` : "transparent", color: statusFilter === s ? COLORS.accentText : COLORS.inkSoft, cursor: "pointer",
                }}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="wq-rule" style={{ width: 1, alignSelf: "stretch", background: COLORS.hairline, minHeight: 44 }} />

        <div style={{ flex: "1 1 220px", minWidth: 200 }}>
          <div style={{ fontFamily: FONT_BODY, fontWeight: 700, fontSize: 11, color: COLORS.inkSoft, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 7 }}>
            Department
          </div>
          <DepartmentDropdown value={departmentFilter} options={departments} onChange={setDepartmentFilter} />
        </div>
      </div>

      {rows === null && <Loading compact />}
      {rows !== null && failed && <LoadFailedNote item="the written questions list" />}
      {rows !== null && !failed && rows.length === 0 && (
        <div style={{ fontFamily: FONT_BODY, fontSize: 13.5, color: COLORS.inkSoft }}>No data yet. Check back after the next daily update.</div>
      )}
      {rows !== null && !failed && rows.length > 0 && filtered.length === 0 && (
        <div style={{ fontFamily: FONT_BODY, fontSize: 13.5, color: COLORS.inkSoft }}>Nothing matches those filters.</div>
      )}

      {filtered.length > 0 && (
        <div style={{ marginBottom: 14 }}>
          <p style={{ margin: "0 0 10px", fontFamily: FONT_BODY, fontSize: 13, color: COLORS.inkSoft }}>
            {departmentFilter === "All"
              ? total > (rows?.length ?? 0) && `The list and search cover the newest ${rows.length.toLocaleString("en-GB")} of ${total.toLocaleString("en-GB")} questions. Choose a department to go further back.`
              : inDepartment && `${departmentFilter.trim()}: ${inDepartment.toLocaleString("en-GB")} questions in the last ${WINDOW_DAYS} days${inDepartment > 1000 ? ", of which the newest 1,000 are listed here" : ""}.`}
          </p>
          <DownloadCsvButton label={`Download these ${counted(filtered.length, "question and answer", "questions and answers")} (CSV)`} slug="written-questions" columns={WRITTEN_QUESTION_COLUMNS} rows={filtered} />
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {filtered.slice(0, 100).map((q, i) => (
          <QuestionCard key={q.id} q={q} politicianById={politicianById} onSelectPolitician={onSelectPolitician} index={i} />
        ))}
      </div>
      {filtered.length > 100 && (
        <div style={{ fontFamily: FONT_BODY, fontSize: 12.5, color: COLORS.inkSoft, textAlign: "center", marginTop: 16 }}>
          Showing the first 100 of {filtered.length} matches. Narrow your search to see more specific results.
        </div>
      )}
    </div>
  );
}
