import PageLead from "./PageLead";
import { useState, useMemo, useEffect } from "react";
import { COLORS, FONT_DISPLAY, FONT_BODY, numeric, readable } from "../theme";
import { PageHeader } from "./shared";
import { IconMeeting, IconSearch } from "./icons";
import FoldList from "./FoldList";
import Loading from "./Loading";
import { Batches } from "./Unfold";
import { monthLabel, dayParts, shortDepartment, splitAttendees, tally, meetingsFrom, mainQuarter, longDate } from "../lib/meetingsView";

// Every department's quarterly returns, collected daily from GOV.UK (pipeline/interests/fetch-ministerial-meetings.js).
const COLLECTION = "https://www.gov.uk/government/collections/ministers-transparency-publications";
const PAGE = 40;

// One quiet colour per department, used only as a small marker beside the name.
const DEPARTMENT_PALETTE = ["#B5533C", "#4C6FA6", "#2F6F4E", "#8A5A9E", "#C28A1E", "#5A8A8A"];

const text = { fontFamily: FONT_BODY, color: COLORS.inkSoft, fontSize: 14, lineHeight: 1.6 };

// A filter row: a name, how many meetings it covers, and a thin bar for scale.
function FilterRow({ label, count, max, color, active, onClick }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      style={{
        display: "block", width: "100%", textAlign: "left", background: "none", border: "none", cursor: "pointer",
        padding: "7px 0 7px 12px", borderLeft: `2px solid ${active ? color : "transparent"}`, font: "inherit",
      }}
    >
      <span style={{ display: "flex", justifyContent: "space-between", gap: 10, fontFamily: FONT_BODY, fontSize: 14, color: active ? COLORS.ink : COLORS.inkSoft, fontWeight: 600 }}>
        <span style={{ minWidth: 0, overflowWrap: "anywhere" }}>{label}</span>
        <span style={{ ...numeric, fontSize: 14, flexShrink: 0 }}>{count}</span>
      </span>
      {max > 0 && (
        <span style={{ display: "block", height: 3, marginTop: 5, background: COLORS.hairline, borderRadius: 2 }}>
          <span style={{ display: "block", height: 3, width: `${(count / max) * 100}%`, background: color, borderRadius: 2, opacity: active ? 1 : 0.55 }} />
        </span>
      )}
    </button>
  );
}

// Folded to the eight with most meetings until asked for.
function FilterList({ title, children }) {
  return (
    <div style={{ marginTop: 26 }}>
      <h2 style={{ fontFamily: FONT_DISPLAY, fontSize: 15, fontWeight: 600, color: COLORS.ink, margin: "0 0 6px" }}>{title}</h2>
      <div className="mm-filterlist"><FoldList count={8} noun={title.toLowerCase()}>{children}</FoldList></div>
    </div>
  );
}

function Meeting({ meeting, color }) {
  const { shown, rest, total } = splitAttendees(meeting.organisation);
  const { day, weekday } = dayParts(meeting.date);
  return (
    <article className="mm-item" style={{ display: "grid", gridTemplateColumns: "56px minmax(0, 1fr)", gap: 14, padding: "18px 0", borderTop: `1px solid ${COLORS.hairline}` }}>
      <time dateTime={meeting.date} style={{ textAlign: "left" }}>
        <span style={{ display: "block", ...numeric, fontSize: 30, lineHeight: 1, color: COLORS.ink }}>{day}</span>
        <span style={{ display: "block", fontFamily: FONT_BODY, fontSize: 12.5, color: COLORS.inkSoft, marginTop: 3 }}>{weekday}</span>
      </time>
      <div style={{ minWidth: 0 }}>
        <h3 style={{ fontFamily: FONT_DISPLAY, fontSize: 18, fontWeight: 600, lineHeight: 1.35, color: COLORS.ink, margin: 0 }}>
          {shown.join(", ")}
          {rest.length > 0 && <span style={{ color: COLORS.inkSoft, fontWeight: 400 }}> and {rest.length} more</span>}
        </h3>
        <div style={{ ...text, fontSize: 13.5, marginTop: 2 }}>
          <span aria-hidden="true" style={{ display: "inline-block", width: 8, height: 8, borderRadius: 2, background: color, marginRight: 7 }} />
          {meeting.minister}, {shortDepartment(meeting.department)}
        </div>
        <p style={{ ...text, margin: "8px 0 0", color: COLORS.ink, opacity: 0.85 }}>{meeting.purpose}</p>
        {rest.length > 0 && (
          <details style={{ marginTop: 8 }}>
            <summary style={{ ...text, fontSize: 13.5, cursor: "pointer", color: COLORS.ink, padding: "13px 0" }}>All {total} attendees</summary>
            <p style={{ ...text, fontSize: 13.5, margin: "6px 0 0" }}>{[...shown, ...rest].join(", ")}</p>
          </details>
        )}
        <a href={meeting.url} target="_blank" rel="noreferrer" style={{ display: "inline-block", margin: "2px 0 -6px", padding: "6px 0", fontFamily: FONT_BODY, fontSize: 13, fontWeight: 600, color: readable(color) }}>
          Read the official return
        </a>
      </div>
    </article>
  );
}

export default function MinisterialMeetings() {
  const [file, setFile] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let on = true;
    import("../data/ministerialMeetings.json").then((m) => on && setFile(m.default)).catch(() => on && setFailed(true));
    return () => { on = false; };
  }, []);

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "clamp(20px, 5vw, 40px) clamp(16px, 5vw, 40px) 60px" }}>
      <PageHeader
        icon={IconMeeting}
        kicker="Who ministers meet"
        title="Who's getting a minister's time"
        subtitle="Ministers have to publish who they meet outside government: companies, charities, unions and industry bodies. These are the meetings in each department's latest quarterly return."
        maxWidth={720}
      />
      {file ? <Meetings file={file} /> : failed ? (
        <p style={{ ...text, padding: "20px 0" }}>The meetings did not load. Reload the page, or read them <a href={COLLECTION} target="_blank" rel="noreferrer" style={{ color: COLORS.ink, fontWeight: 600 }}>on GOV.UK</a>.</p>
      ) : <Loading />}
    </div>
  );
}

function Meetings({ file }) {
  const [query, setQuery] = useState("");
  const [department, setDepartment] = useState(null);
  const [minister, setMinister] = useState(null);
  // How far down the list has been opened, for one search and set of filters: a new one starts from the top again.
  const [opened, setOpened] = useState({ view: "", n: PAGE });
  const view = `${query}|${department}|${minister}`;
  const shown = opened.view === view ? opened.n : PAGE;

  const all = useMemo(() => meetingsFrom(file), [file]);
  const byDepartment = useMemo(() => tally(all, (m) => m.department), [all]);
  const byMinister = useMemo(() => tally(all, (m) => m.minister), [all]);
  const colorOf = useMemo(() => Object.fromEntries(byDepartment.map(([d], i) => [d, DEPARTMENT_PALETTE[i % DEPARTMENT_PALETTE.length]])), [byDepartment]);
  const ministerDepartment = useMemo(() => Object.fromEntries(all.map((m) => [m.minister, m.department])), [all]);
  const usual = useMemo(() => mainQuarter(file.departments), [file]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return all.filter((m) => {
      if (department && m.department !== department) return false;
      if (minister && m.minister !== minister) return false;
      return !q || `${m.minister} ${m.organisation} ${m.purpose}`.toLowerCase().includes(q);
    });
  }, [all, query, department, minister]);
  const inMonth = useMemo(() => Object.fromEntries(tally(filtered, (m) => monthLabel(m.date))), [filtered]);

  const filtering = Boolean(query || department || minister);
  const clear = () => { setQuery(""); setDepartment(null); setMinister(null); };
  const maxMinister = byMinister[0]?.[1] ?? 0;
  const maxDepartment = byDepartment[0]?.[1] ?? 0;
  const count = (n) => n.toLocaleString("en-GB");

  return (
    <>
      <PageLead
        colour="#E0367A"
        figure={{ value: count(all.length), label: "declared meetings", sub: `The latest return from ${byDepartment.length} departments` }}
        facts={[
          { value: count(byMinister.length), label: "ministers" },
          { value: count(byDepartment.length), label: "departments" },
        ]}
        steps={[
          { title: "Search or filter", text: "Type a name or topic, or tap a minister or department in the side list." },
          { title: "Read each meeting", text: "Each entry gives the date, who the minister met and why, with a link to the department's own return." },
          { title: "Check the dates", text: "Departments publish every three months, well after the quarter ends, and some are later than others." },
        ]}
      />

      <div className="mm-wrap">
      <div className="mm-layout">
        <aside className="mm-side">
          {usual && (
            <p style={{ ...text, margin: 0 }}>
              {usual.older.length ? `Most departments' latest return covers ${usual.label}.` : `Every department's latest return covers ${usual.label}.`}
              {usual.older.map((d) => ` ${shortDepartment(d.name)}: ${d.quarter.label}.`).join("")}
            </p>
          )}

          <div style={{ position: "relative", marginTop: 22 }}>
            <span style={{ position: "absolute", left: 0, top: "50%", transform: "translateY(-50%)", color: COLORS.inkSoft, display: "flex" }}>
              <IconSearch size={15} />
            </span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search a minister, group or topic"
              aria-label="Search meetings"
              style={{
                width: "100%", padding: "9px 0 9px 24px", fontFamily: FONT_BODY, fontSize: 14, color: COLORS.ink,
                background: "transparent", border: "none", borderBottom: `1px solid ${COLORS.ink}`, borderRadius: 0, outline: "none",
              }}
            />
          </div>

          <FilterList title="Ministers">
            {byMinister.map(([name, n]) => (
              <FilterRow
                key={name} label={name} count={n} max={maxMinister} color={colorOf[ministerDepartment[name]]}
                active={minister === name} onClick={() => setMinister(minister === name ? null : name)}
              />
            ))}
          </FilterList>

          <FilterList title="Departments">
            {byDepartment.map(([name, n]) => (
              <FilterRow
                key={name} label={shortDepartment(name)} count={n} max={maxDepartment} color={colorOf[name]}
                active={department === name} onClick={() => setDepartment(department === name ? null : name)}
              />
            ))}
          </FilterList>
        </aside>

        <div style={{ minWidth: 0 }}>
          <p style={{ ...text, margin: "0 0 4px", maxWidth: 640 }}>
            Departments publish these returns months after the fact, so this is the newest record there is. It is collected from GOV.UK automatically
            and was last checked on {longDate(file.generated)}. The Attorney General's Office publishes its returns in a different form and is not included. For earlier quarters, browse{" "}
            <a href={COLLECTION} target="_blank" rel="noreferrer" style={{ color: COLORS.ink, fontWeight: 600 }}>each department's own releases</a>.
          </p>

          <div style={{ ...text, fontSize: 13.5, margin: "18px 0 6px", minHeight: 22 }} aria-live="polite">
            {filtering ? (
              <>
                Showing {count(filtered.length)} of {count(all.length)} meetings.{" "}
                <button onClick={clear} style={{ background: "none", border: "none", padding: 0, font: "inherit", color: COLORS.ink, fontWeight: 600, textDecoration: "underline", cursor: "pointer" }}>
                  Clear filters
                </button>
              </>
            ) : null}
          </div>

          {filtered.length === 0 && <p style={{ ...text, padding: "20px 0" }}>Nothing matches that search.</p>}

          <Batches
            key={view}
            items={filtered} shown={shown} page={PAGE} Tag="div" gap={0}
            render={(m, i) => {
              const month = monthLabel(m.date);
              return (
                <div key={m.id}>
                  {(i === 0 || month !== monthLabel(filtered[i - 1].date)) && (
                    <h2 className="mm-month" style={{ fontFamily: FONT_DISPLAY, fontSize: 26, fontWeight: 600, color: COLORS.ink, margin: "14px 0 10px" }}>
                      {month} <span style={{ ...numeric, fontSize: 15, fontWeight: 400, color: COLORS.inkSoft }}>{count(inMonth[month])}</span>
                    </h2>
                  )}
                  <Meeting meeting={m} color={colorOf[m.department]} />
                </div>
              );
            }}
          />
          {filtered.length > shown && (
            <div className="fold-bar">
              <button type="button" onClick={() => setOpened({ view, n: shown + PAGE })}>Show {Math.min(PAGE, filtered.length - shown)} more</button>
            </div>
          )}
        </div>
      </div>
      </div>
    </>
  );
}
