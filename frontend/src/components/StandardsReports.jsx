import { useState, useEffect, useMemo } from "react";
import { m as motion, AnimatePresence } from "motion/react";
import { supabase } from "../supabaseClient";
import { MP_LIST_COLUMNS } from "../lib/mpRows";
import { COLORS, FONT_DISPLAY, FONT_BODY, PAGE_PADDING, readable } from "../theme";
import { PageHeader } from "./shared";
import { LoadFailedNote } from "./LoadFailedNote";
import { formatDate, partyColour } from "../lib/format";
import { IconGavel, IconSearch } from "./icons";
import MANUAL_DETAILS from "../data/standardsReportDetails.json";
import AUTO_DETAILS from "../data/standardsReportAuto.json";
import PLAIN_AUTO from "../data/plainEntriesAuto.json";
import Loading from "./Loading";
import DownloadCsvButton from "./DownloadCsvButton";
import { GlanceCard, YearColumns } from "./Glance";
import ReportYears from "./story/ReportYears";
import "../standards.css";
import { OUTCOMES, outcomeFor, outcomeMeans } from "../lib/standardsOutcome";
import FaceImg from "./FaceImg";
import former from "../data/memberFaces.json";
import blank from "../data/blankPortraits.json";
import { plainName } from "../lib/plainName";

const NO_PHOTO = new Set(blank);

// Parliament's picture of someone who has left the Commons, found by name (data/memberFaces.json). null keeps their initials.
const formerFace = (name) => {
  const face = former[plainName(name ?? "")];
  return face && !NO_PHOTO.has(face.id) ? face : null;
};

// A hand-written entry wins; otherwise the wording read out of the report itself by fetch-standards-details.js.
const detailFor = (id) => MANUAL_DETAILS[String(id)] ?? AUTO_DETAILS[String(id)] ?? null;

// The words come from lib/standardsOutcome; only the colour is decided here.
const OUTCOME_COLOUR = { suspension: "#B5533C", apology: "#8A6D1F", "pass-revoked": "#9C3B3B", censured: "#8A6D1F", "no-action": "#4C7A6B", "no-sanction-possible": "#8A6D1F", "no-breach": "#4C7A6B" };

function classifyOutcome(detail) {
  const outcome = outcomeFor(detail);
  return outcome && { ...outcome, color: readable(outcome.after ? "#9C3B3B" : OUTCOME_COLOUR[outcome.key]) };
}

// A small picture for each outcome, so the tags differ by shape as well as colour.
const OUTCOME_ICON = {
  suspension: <path d="M9 6v12M15 6v12" />,
  apology: <path d="M5 5.750h14v9H11l-4 3.500v-3.500H5Z" />,
  "pass-revoked": <><rect x="5" y="6" width="14" height="12" rx="2" /><path d="M4 20 20 4" /></>,
  censured: <path d="M12 5.600v8.200M12 18v.400" />,
  "no-action": <path d="M6 12h12" />,
  "no-sanction-possible": <><circle cx="12" cy="12" r="7" /><path d="M7 17 17 7" /></>,
  "no-breach": <path d="m5.5 12.5 4.2 4.2 8.8-9.4" />,
};

function TagMark({ k }) {
  return (
    <span className="sr-tag-i" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.600" strokeLinecap="round" strokeLinejoin="round">{OUTCOME_ICON[k]}</svg>
    </span>
  );
}

// The outcome of a report. Pressing it shows only the reports that ended the same way.
function OutcomeBadge({ outcome, chosen, onChoose }) {
  if (!outcome) return null;
  return (
    <button type="button" className="sr-tag" style={{ "--c": outcome.color }} aria-pressed={chosen === outcome.key} onClick={() => onChoose(chosen === outcome.key ? null : outcome.key)}
      title={chosen === outcome.key ? "Show every outcome again" : `Show only: ${OUTCOMES[outcome.key]}`}>
      <TagMark k={outcome.key} />
      <span>{outcome.label}</span>
    </button>
  );
}

// The same tags as a row of filters, each with how many reports ended that way.
function OutcomeFilter({ counts, total, chosen, onChoose }) {
  return (
    <div className="sr-filter" role="group" aria-label="Show reports by outcome">
      <p>Show by outcome</p>
      <div>
        <button type="button" className="sr-chip" aria-pressed={chosen === null} onClick={() => onChoose(null)}><span>All outcomes</span><b>{total}</b></button>
        {[...Object.keys(OUTCOMES), "none"].filter((k) => counts[k] || chosen === k).map((k) => (
          <button type="button" key={k} className="sr-chip" style={{ "--c": k === "none" ? "#64748B" : readable(OUTCOME_COLOUR[k]) }} aria-pressed={chosen === k} onClick={() => onChoose(chosen === k ? null : k)}>
            {k === "none" ? null : <TagMark k={k} />}
            <span>{k === "none" ? "No summary yet" : OUTCOMES[k]}</span><b>{counts[k] ?? 0}</b>
          </button>
        ))}
      </div>
    </div>
  );
}

function StatCard({ value, label, color, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 + index * 0.05, duration: 0.3 }}
      style={{
        flex: "1 1 130px",
        background: COLORS.paperCard,
        border: `1px solid ${COLORS.hairline}`,
        borderTop: `3px solid ${color}`,
        borderRadius: 12,
        padding: "14px 16px",
        textAlign: "center",
        display: "flex", flexDirection: "column", justifyContent: "center",
      }}
    >
      <div style={{ fontFamily: FONT_DISPLAY, fontSize: 26, color: readable(color) }}>{value}</div>
      <div style={{ fontFamily: FONT_BODY, fontSize: 11.5, color: COLORS.inkSoft, marginTop: 2 }}>{label}</div>
    </motion.div>
  );
}

function ReportCard({ report, politician, onSelectPolitician, index, chosen, onChoose }) {
  const past = politician ? null : formerFace(report.extracted_name);
  const color = politician ? partyColour(politician.party_colour, COLORS.inkSoft) : past?.colour ? partyColour(past.colour, COLORS.inkSoft) : COLORS.inkSoft;
  const photo = politician?.thumbnail_url ?? (past ? `https://members-api.parliament.uk/api/Members/${past.id}/Thumbnail` : null);
  const clickable = Boolean(politician);
  const detail = detailFor(report.id);
  const outcome = classifyOutcome(detail);

  return (
    <motion.div
      layout
      className="sr-card"
      initial={{ opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.25, delay: Math.min(index, 10) * 0.02 }}
      style={{
        background: COLORS.paperCard,
        border: `1px solid ${COLORS.hairline}`,
        borderLeft: `4px solid ${color}`,
        borderRadius: 12,
      }}
    >
      {photo ? (
        <FaceImg size={64} width={64} height={64} loading="lazy" className="sr-avatar"
          src={photo}
          style={{ flexShrink: 0, width: 64, height: 64, borderRadius: "50%", objectFit: "cover", objectPosition: "center 18%", background: COLORS.paper, border: `2px solid ${color}` }}
        />
      ) : (
        <div
          className="sr-avatar"
          style={{
            flexShrink: 0, width: 64, height: 64, borderRadius: "50%", display: "block", alignContent: "center", textAlign: "center", textBox: "trim-both cap alphabetic",
            background: `${color}22`, color: readable(color), fontFamily: FONT_DISPLAY, fontSize: 16, fontWeight: 600,
          }}
        >
          {report.extracted_name?.split(/\s+/).map((w) => w[0]).slice(-2).join("").toUpperCase()}
        </div>
      )}
      <div className="sr-main" style={{ minWidth: 0, flex: 1 }}>
        <div className="sr-top" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 4 }}>
          <div className="sr-who" style={{ display: "flex", alignItems: "center", gap: 9, flexWrap: "wrap" }}>
            <button
              onClick={clickable ? () => onSelectPolitician(politician) : undefined}
              style={{
                background: "none", border: "none", padding: 0, cursor: clickable ? "pointer" : "default",
                fontFamily: FONT_DISPLAY, fontSize: 20, fontWeight: 700, color: COLORS.ink, textAlign: "left",
                textDecorationLine: clickable ? "underline" : "none", textDecorationColor: `${color}55`,
              }}
            >
              {report.extracted_name}
            </button>
            <OutcomeBadge outcome={outcome} chosen={chosen} onChoose={onChoose} />
          </div>
          <span className="sr-date" style={{ fontFamily: FONT_BODY, fontSize: 11.5, color: COLORS.inkSoft, flexShrink: 0 }}>{formatDate(report.publication_date)}</span>
        </div>
        <div className="sr-party" style={{ fontFamily: FONT_BODY, fontSize: 12.5, color: COLORS.inkSoft, marginBottom: 6 }}>
          {politician ? (
            <>{politician.party} · currently sitting</>
          ) : (
            "No longer a current MP. This Parliament, or since left office"
          )}
        </div>
        <div className="sr-title" style={{ fontFamily: FONT_BODY, fontSize: 11, color: COLORS.inkSoft, marginBottom: 10 }}>{report.title}</div>

        {detail ? (
          <div
            className="sr-detail"
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 10,
              marginBottom: 12,
              background: COLORS.paper,
              border: `1px solid ${COLORS.hairline}`,
              borderRadius: 10,
              padding: "12px 14px",
            }}
          >
            <div>
              <div style={{ fontFamily: FONT_BODY, fontWeight: 700, fontSize: 11, color: readable("#9C3B3B"), textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 3 }}>
                What happened
              </div>
              <div style={{ fontFamily: FONT_BODY, fontSize: 13.5, color: COLORS.ink, lineHeight: 1.55 }}>{detail.offence}</div>
            </div>
            <div style={{ borderTop: `1px solid ${COLORS.hairline}`, paddingTop: 9 }}>
              <div style={{ fontFamily: FONT_BODY, fontWeight: 700, fontSize: 11, color: outcome?.color ?? color, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 3 }}>
                The outcome
              </div>
              <div style={{ fontFamily: FONT_BODY, fontSize: 13.5, color: COLORS.ink, lineHeight: 1.55 }}>{detail.sanction}</div>
              {outcome && <p className="sr-means">{outcomeMeans(outcome.key, `${detail.offence} ${detail.sanction}`)}</p>}
            </div>
            {!MANUAL_DETAILS[String(report.id)] && PLAIN_AUTO.standards?.[report.id] && (
              <div style={{ borderTop: `1px solid ${COLORS.hairline}`, paddingTop: 9 }}>
                <div style={{ fontFamily: FONT_BODY, fontWeight: 700, fontSize: 11, color: COLORS.inkSoft, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 3 }}>In plain English</div>
                <div style={{ fontFamily: FONT_BODY, fontSize: 13.5, color: COLORS.ink, lineHeight: 1.55 }}>{PLAIN_AUTO.standards[report.id]}</div>
              </div>
            )}
            {!MANUAL_DETAILS[String(report.id)] && (
              <div style={{ fontFamily: FONT_BODY, fontSize: 11.5, color: COLORS.inkSoft, borderTop: `1px solid ${COLORS.hairline}`, paddingTop: 8 }}>
                Both boxes use the Committee's own words, taken from its report. Read the report for the full reasoning.
              </div>
            )}
          </div>
        ) : (
          <div style={{ fontFamily: FONT_BODY, fontSize: 13, color: COLORS.inkSoft, fontStyle: "italic", marginBottom: 12 }}>
            See the Committee's full report below for what was found and what followed.
          </div>
        )}

        <a className="sr-link" href={report.report_url} target="_blank" rel="noreferrer" style={{ fontFamily: FONT_BODY, fontSize: 11.5, fontWeight: 700, color: COLORS.accentText }}>
          Read the Committee's report ↗
        </a>
      </div>
    </motion.div>
  );
}

function YearHeading({ year, count }) {
  return (
    <div id={`sr-y-${year}`} style={{ display: "flex", alignItems: "center", gap: 12, margin: "6px 0 4px", scrollMarginTop: "calc(var(--header-h, 72px) + 18px)" }}>
      <span style={{ fontFamily: FONT_DISPLAY, fontSize: 20, color: COLORS.ink }}>{year}</span>
      <span style={{ fontFamily: FONT_BODY, fontSize: 11.5, color: COLORS.inkSoft, background: COLORS.paperCard, border: `1px solid ${COLORS.hairline}`, borderRadius: 999, padding: "2px 10px" }}>
        {count} {count === 1 ? "report" : "reports"}
      </span>
      <div style={{ flex: 1, height: 1, background: COLORS.hairline }} />
    </div>
  );
}

// Stand-ins used only while the list is loading, drawn invisibly so the page keeps its shape (see the note above the stat cards).
const NO_STATS = { total: 0, suspended: 0, resigned: 0 };
const PLACEHOLDER_YEARS = Array.from({ length: 8 }, (_, i) => ({ year: String(2018 + i), parts: [{ label: "Reports", value: 1, colour: "#B5533C" }] }));

export default function StandardsReports({ onSelectPolitician }) {
  const [reports, setReports] = useState(null);
  const [failed, setFailed] = useState(false);
  const [politicians, setPoliticians] = useState([]);
  const [query, setQuery] = useState("");
  const [currentOnly, setCurrentOnly] = useState(false);
  const [tag, setTag] = useState(null);
  const [pickedYear, setPickedYear] = useState(null);

  useEffect(() => {
    supabase
      .from("standards_reports")
      .select("*")
      .order("publication_date", { ascending: false })
      .then(({ data, error }) => {
        setFailed(Boolean(error));
        setReports(data ?? []);
      });
    supabase.from("politicians").select(MP_LIST_COLUMNS).then(({ data }) => setPoliticians(data ?? []));
  }, []);

  const politicianById = useMemo(() => new Map(politicians.map((p) => [p.id, p])), [politicians]);

  const stats = useMemo(() => {
    if (!reports) return null;
    let suspended = 0;
    let resigned = 0;
    reports.forEach((r) => {
      const detail = detailFor(r.id);
      const outcome = classifyOutcome(detail);
      if (outcome?.key === "suspension") suspended += 1;
      if (outcome?.after) resigned += 1;
    });
    return { total: reports.length, suspended, resigned };
  }, [reports]);

  const byYear = useMemo(() => {
    const counts = new Map();
    for (const r of reports ?? []) {
      const year = (r.publication_date ?? "").slice(0, 4);
      if (year) counts.set(year, (counts.get(year) ?? 0) + 1);
    }
    return [...counts.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([year, value]) => ({ year, parts: [{ label: "Reports", value, colour: "#B5533C" }] }));
  }, [reports]);

  const matching = useMemo(() => {
    if (!reports) return [];
    const q = query.trim().toLowerCase();
    return reports.filter((r) => {
      if (currentOnly && !r.is_current_mp) return false;
      if (q && !`${r.extracted_name} ${r.title} ${classifyOutcome(detailFor(r.id))?.label ?? ""}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [reports, query, currentOnly]);

  const tagOf = (r) => classifyOutcome(detailFor(r.id))?.key ?? "none";
  const pickYear = (year) => {
    setQuery("");
    setCurrentOnly(false);
    setTag(null);
    setPickedYear(year);
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.hasAttribute("data-calm");
    setTimeout(() => document.getElementById(`sr-y-${year}`)?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" }), 120);
  };
  const tagCounts = {};
  for (const r of matching) tagCounts[tagOf(r)] = (tagCounts[tagOf(r)] ?? 0) + 1;
  const filtered = tag ? matching.filter((r) => tagOf(r) === tag) : matching;

  const years = new Map();
  filtered.forEach((r) => {
    const y = r.publication_date ? new Date(r.publication_date).getFullYear() : "Undated";
    if (!years.has(y)) years.set(y, []);
    years.get(y).push(r);
  });
  const grouped = Array.from(years.entries()).sort((a, b) => (b[0] === "Undated" ? -1 : a[0] === "Undated" ? 1 : b[0] - a[0]));

  const pending = reports === null;

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: PAGE_PADDING }}>
      <PageHeader
        icon={IconGavel}
        kicker="Standards & Sanctions"
        title="When the standards system names an MP"
        subtitle="Every report the Commons Committee on Standards has published about a named MP's conduct. The committee's separate work reviewing the rules is not included."
      />

      {/* While the reports are on their way these two blocks are drawn invisibly at their full size, so the note and the filters below them stay put when the figures arrive
          (they used to be pushed down the screen by the stat cards and the chart appearing above them). */}
      {(stats || pending) && (
        <div className="box-row" style={{ "--n": 3, "--min": "100px", "--gap": "12px", marginTop: 24, marginBottom: 20, visibility: pending ? "hidden" : undefined }}>
          <StatCard value={(stats ?? NO_STATS).total} label="Reports on record" color={COLORS.accent} index={0} />
          <StatCard value={(stats ?? NO_STATS).suspended} label="Suspension recommended" color="#B5533C" index={1} />
          <StatCard value={(stats ?? NO_STATS).resigned} label="Then left the Commons" color="#9C3B3B" index={2} />
        </div>
      )}

      {(byYear.length > 1 || pending) && (
        <GlanceCard id="h-sr-glance" title="Reports by year" lead="How many reports the committee published about a named MP in each year." style={{ marginTop: 0, marginBottom: 20, visibility: pending ? "hidden" : undefined }}>
          {pending ? <YearColumns years={PLACEHOLDER_YEARS} label="Number of standards reports published each year" />
            : <ReportYears reports={reports} outcomeOf={tagOf} onPick={pickYear} picked={pickedYear} />}
        </GlanceCard>
      )}

      <div
        style={{
          background: COLORS.paperCard, border: `1px solid ${COLORS.hairline}`, borderRadius: 12, padding: "14px 18px",
          marginBottom: 24, fontFamily: FONT_BODY, fontSize: 13, lineHeight: 1.6, color: COLORS.inkSoft,
        }}
      >
        This isn't every allegation or every investigation: most complaints to the Parliamentary Commissioner for
        Standards are resolved informally and never become a public report. This is specifically the committee's
        formal, published findings, which only happen for the more serious cases. A report appearing here is a
        matter of public record, not an accusation from this site. A report does not always find that a rule was
        broken, so read the outcome on each one. Where a card has no summary, open the report itself.
      </div>

      <div style={{ display: "flex", gap: 14, flexWrap: "wrap", alignItems: "center", marginBottom: 24 }}>
        <div style={{ position: "relative", flex: "1 1 280px", maxWidth: 420 }}>
          <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: COLORS.inkSoft, display: "flex" }}>
            <IconSearch size={15} />
          </span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or outcome…"
            style={{
              width: "100%", boxSizing: "border-box", padding: "11px 14px 11px 36px", fontFamily: FONT_BODY, fontSize: 13.5,
              border: `1px solid ${COLORS.hairline}`, borderRadius: 10, background: COLORS.paperCard, color: COLORS.ink,
            }}
          />
        </div>

        <div style={{ display: "inline-flex", background: COLORS.paperCard, border: `1px solid ${COLORS.hairline}`, borderRadius: 999, padding: 3 }}>
          {[
            { key: false, label: "All reports" },
            { key: true, label: "Current MPs only" },
          ].map((opt) => (
            <button
              key={String(opt.key)}
              onClick={() => setCurrentOnly(opt.key)}
              style={{
                position: "relative", fontFamily: FONT_BODY, fontSize: 12.5, fontWeight: 600, padding: "7px 15px", borderRadius: 999,
                border: "none", background: "transparent", color: currentOnly === opt.key ? "#fff" : COLORS.inkSoft, cursor: "pointer", zIndex: 1,
              }}
            >
              {currentOnly === opt.key && (
                <motion.div
                  layoutId="standardsToggle"
                  transition={{ type: "spring", stiffness: 400, damping: 40 }}
                  style={{ position: "absolute", inset: 0, background: COLORS.accent, borderRadius: 999, zIndex: -1 }}
                />
              )}
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {reports !== null && !failed && reports.length > 0 && <OutcomeFilter counts={tagCounts} total={matching.length} chosen={tag} onChoose={setTag} />}

      {filtered.length > 0 && (
        <p style={{ margin: "-8px 0 20px" }}>
          <DownloadCsvButton
            label="Download these reports as a spreadsheet" slug="standards-reports" rows={filtered}
            columns={[
              { header: "MP", key: "extracted_name" }, { header: "Report", key: "title" }, { header: "Published", key: "publication_date" },
              { header: "What happened", value: (r) => detailFor(r.id)?.offence ?? "" }, { header: "The outcome", value: (r) => detailFor(r.id)?.sanction ?? "" },
              { header: "Current MP", value: (r) => (r.is_current_mp ? "Yes" : "No") }, { header: "Link to the report", key: "report_url" },
            ]}
          />
        </p>
      )}

      {reports === null && <Loading compact />}
      {reports !== null && failed && <LoadFailedNote item="the standards reports list" />}
      {reports !== null && !failed && reports.length === 0 && (
        <div style={{ fontFamily: FONT_BODY, fontSize: 13.5, color: COLORS.inkSoft }}>No data yet. Check back after the next daily update.</div>
      )}
      {reports !== null && !failed && reports.length > 0 && filtered.length === 0 && (
        <div style={{ fontFamily: FONT_BODY, fontSize: 13.5, color: COLORS.inkSoft }}>No matches.</div>
      )}

      <AnimatePresence mode="wait">
        <motion.div key={`${query}-${currentOnly}-${tag}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
          {grouped.map(([year, yearReports]) => (
            <div key={year} style={{ marginBottom: 22 }}>
              <YearHeading year={year} count={yearReports.length} />
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {yearReports.map((r, i) => (
                  <ReportCard key={r.id} report={r} politician={politicianById.get(r.politician_id)} onSelectPolitician={onSelectPolitician} index={i} chosen={tag} onChoose={setTag} />
                ))}
              </div>
            </div>
          ))}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
