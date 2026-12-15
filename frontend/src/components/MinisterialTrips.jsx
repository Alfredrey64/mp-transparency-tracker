import PageLead from "./PageLead";
import { useState, useMemo, useEffect } from "react";
import { COLORS, FONT_DISPLAY, FONT_BODY, numeric, readable } from "../theme";
import { IconSearch } from "./icons";
import Loading from "./Loading";
import { Batches } from "./Unfold";
import { FilterRow, FilterList } from "./MeetingFilters";
import { monthLabel, dayParts, shortDepartment, longDate } from "../lib/meetingsView";
import { KINDS, kindLabel, tripsFrom, costTally, poundsExact, shortMoney, span, tripDates } from "../lib/tripsView";

// The overseas-trip tables in every department's quarterly return, collected daily from GOV.UK (pipeline/interests/ministerialTravel.js).
const COLLECTION = "https://www.gov.uk/government/collections/ministers-transparency-publications";
const PAGE = 30;

// One quiet colour per kind of transport, used as a small marker beside the name.
const KIND_COLOUR = { chartered: "#B5533C", scheduled: "#4C6FA6", rail: "#2F6F4E", other: "#8A8A8A" };
const DEPARTMENT_PALETTE = ["#B5533C", "#4C6FA6", "#2F6F4E", "#8A5A9E", "#C28A1E", "#5A8A8A"];

const text = { fontFamily: FONT_BODY, color: COLORS.inkSoft, fontSize: 14, lineHeight: 1.6 };
const count = (n) => n.toLocaleString("en-GB");

function Trip({ trip, color }) {
  const { day, weekday } = dayParts(trip.start);
  const month = new Date(trip.start).toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" });
  // What the return wrote for transport is shown when it says more than the plain label does.
  const written = trip.how && trip.how.toLowerCase() !== kindLabel(trip.kind).toLowerCase() ? trip.how : "";
  return (
    <article className="mm-item" style={{ display: "grid", gridTemplateColumns: "56px minmax(0, 1fr)", gap: 14, padding: "18px 0", borderTop: `1px solid ${COLORS.hairline}` }}>
      <time dateTime={trip.start} style={{ textAlign: "left" }}>
        <span style={{ display: "block", ...numeric, fontSize: 30, lineHeight: 1, color: COLORS.ink }}>{day}</span>
        <span style={{ display: "block", fontFamily: FONT_BODY, fontSize: 12.5, color: COLORS.inkSoft, marginTop: 3 }}>{month}</span>
        <span className="sr-only">{weekday}</span>
      </time>
      <div style={{ minWidth: 0 }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", justifyContent: "space-between", columnGap: 16 }}>
          <h3 style={{ fontFamily: FONT_DISPLAY, fontSize: 18, fontWeight: 600, lineHeight: 1.35, color: COLORS.ink, margin: 0, minWidth: 0, overflowWrap: "anywhere" }}>{trip.where}</h3>
          <span style={{ ...numeric, fontSize: 18, color: COLORS.ink, whiteSpace: "nowrap" }}>{poundsExact(trip.cost)}</span>
        </div>
        <div style={{ ...text, fontSize: 13.5, marginTop: 2 }}>
          <span aria-hidden="true" style={{ display: "inline-block", width: 8, height: 8, borderRadius: 2, background: color, marginRight: 7 }} />
          {trip.minister}, {shortDepartment(trip.department)}
        </div>
        <p style={{ ...text, margin: "8px 0 0", color: COLORS.ink, opacity: 0.85 }}>{trip.why}</p>
        <p style={{ ...text, fontSize: 13.5, margin: "8px 0 0" }}>
          {tripDates(trip.start, trip.end)}. {kindLabel(trip.kind)}{written ? ` (${written})` : ""}.
          {trip.officials > 0 && ` ${count(trip.officials)} ${trip.officials === 1 ? "official" : "officials"} went too.`}
          {trip.spouse && " A spouse or partner travelled at public expense."}
        </p>
        <a href={trip.url} target="_blank" rel="noreferrer" style={{ display: "inline-block", margin: "2px 0 -6px", padding: "6px 0", fontFamily: FONT_BODY, fontSize: 13, fontWeight: 600, color: readable(color) }}>
          Read the official return
        </a>
      </div>
    </article>
  );
}

export default function MinisterialTrips() {
  const [file, setFile] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let on = true;
    import("../data/ministerialTravel.json").then((m) => on && setFile(m.default)).catch(() => on && setFailed(true));
    return () => { on = false; };
  }, []);
  if (file) return <Trips file={file} />;
  if (failed) return <p style={{ ...text, padding: "20px 0" }}>The trips did not load. Reload the page, or read them <a href={COLLECTION} target="_blank" rel="noreferrer" style={{ color: COLORS.ink, fontWeight: 600 }}>on GOV.UK</a>.</p>;
  return <Loading />;
}

function Trips({ file }) {
  const [query, setQuery] = useState("");
  const [department, setDepartment] = useState(null);
  const [minister, setMinister] = useState(null);
  const [kind, setKind] = useState(null);
  const [dearest, setDearest] = useState(false);
  const [opened, setOpened] = useState({ view: "", n: PAGE });
  const view = `${query}|${department}|${minister}|${kind}|${dearest}`;
  const shown = opened.view === view ? opened.n : PAGE;

  const all = useMemo(() => tripsFrom(file), [file]);
  const byDepartment = useMemo(() => costTally(all, (t) => t.department), [all]);
  const byMinister = useMemo(() => costTally(all, (t) => t.minister), [all]);
  const byKind = useMemo(() => costTally(all, (t) => t.kind), [all]);
  const colorOf = useMemo(() => Object.fromEntries(byDepartment.map(([d], i) => [d, DEPARTMENT_PALETTE[i % DEPARTMENT_PALETTE.length]])), [byDepartment]);
  const ministerDepartment = useMemo(() => Object.fromEntries(all.map((t) => [t.minister, t.department])), [all]);
  const period = useMemo(() => span(file), [file]);

  const total = useMemo(() => all.reduce((n, t) => n + t.cost, 0), [all]);
  const typical = useMemo(() => {
    const sorted = all.map((t) => t.cost).sort((a, b) => a - b);
    return sorted.length ? sorted[Math.floor(sorted.length / 2)] : 0;
  }, [all]);
  const chartered = byKind.find(([k]) => k === "chartered")?.[1] ?? { trips: 0, cost: 0 };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = all.filter((t) => {
      if (department && t.department !== department) return false;
      if (minister && t.minister !== minister) return false;
      if (kind && t.kind !== kind) return false;
      return !q || `${t.minister} ${t.where} ${t.why}`.toLowerCase().includes(q);
    });
    return dearest ? [...list].sort((a, b) => b.cost - a.cost || b.start.localeCompare(a.start)) : list;
  }, [all, query, department, minister, kind, dearest]);
  const inMonth = useMemo(() => Object.fromEntries(costTally(filtered, (t) => monthLabel(t.start))), [filtered]);
  const filteredCost = useMemo(() => filtered.reduce((n, t) => n + t.cost, 0), [filtered]);

  const filtering = Boolean(query || department || minister || kind);
  const clear = () => { setQuery(""); setDepartment(null); setMinister(null); setKind(null); };
  const maxMinister = byMinister[0]?.[1].cost ?? 0;
  const maxDepartment = byDepartment[0]?.[1].cost ?? 0;
  const maxKind = byKind[0]?.[1].cost ?? 0;

  return (
    <>
      <PageLead
        colour="#E0367A"
        figure={{ value: shortMoney(total), label: "spent on ministers' trips abroad", sub: `${count(all.length)} trips, ${period.text}` }}
        facts={[
          { value: shortMoney(chartered.cost), label: "on RAF and chartered flights", sub: `${count(chartered.trips)} of ${count(all.length)} trips`, share: total ? chartered.cost / total : 0 },
          { value: count(byMinister.length), label: "ministers travelled" },
          { value: shortMoney(typical), label: "cost of a typical trip", sub: "half cost less, half more" },
        ]}
        steps={[
          { title: "Search or filter", text: "Type a place, name or reason, or tap a minister, department or way of travelling in the side list." },
          { title: "Read each trip", text: "Each entry gives the dates, the place, the reason, how they went and the total cost the department reports." },
          { title: "Check what is missing", text: "A trip is listed only when its department's return includes it. A department that has not yet published a quarter has nothing for it here." },
        ]}
      />

      <div className="mm-wrap">
      <div className="mm-layout">
        <aside className="mm-side">
          <p style={{ ...text, margin: 0 }}>The figures beside each name are what the trips cost, not how many there were.</p>

          <div style={{ position: "relative", marginTop: 22 }}>
            <span style={{ position: "absolute", left: 0, top: "50%", transform: "translateY(-50%)", color: COLORS.inkSoft, display: "flex" }}>
              <IconSearch size={15} />
            </span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search a place, minister or reason"
              aria-label="Search trips"
              style={{
                width: "100%", padding: "9px 0 9px 24px", fontFamily: FONT_BODY, fontSize: 14, color: COLORS.ink,
                background: "transparent", border: "none", borderBottom: `1px solid ${COLORS.ink}`, borderRadius: 0, outline: "none",
              }}
            />
          </div>

          <FilterList title="How they travelled">
            {KINDS.filter((k) => byKind.some(([key]) => key === k.key)).map((k) => {
              const v = byKind.find(([key]) => key === k.key)[1];
              return <FilterRow key={k.key} label={k.label} count={v.cost} shown={shortMoney(v.cost)} max={maxKind} color={KIND_COLOUR[k.key]} active={kind === k.key} onClick={() => setKind(kind === k.key ? null : k.key)} />;
            })}
          </FilterList>

          <FilterList title="Ministers">
            {byMinister.map(([name, v]) => (
              <FilterRow
                key={name} label={name} count={v.cost} shown={shortMoney(v.cost)} max={maxMinister} color={colorOf[ministerDepartment[name]]}
                active={minister === name} onClick={() => setMinister(minister === name ? null : name)}
              />
            ))}
          </FilterList>

          <FilterList title="Departments">
            {byDepartment.map(([name, v]) => (
              <FilterRow
                key={name} label={shortDepartment(name)} count={v.cost} shown={shortMoney(v.cost)} max={maxDepartment} color={colorOf[name]}
                active={department === name} onClick={() => setDepartment(department === name ? null : name)}
              />
            ))}
          </FilterList>
        </aside>

        <div style={{ minWidth: 0 }}>
          <p style={{ ...text, margin: "0 0 4px", maxWidth: 640 }}>
            Each cost is the total the department reports for the trip: the travel itself and the costs that go with it. The Prime Minister's trips are in the Cabinet Office's
            return, and flights the government arranges for itself, such as RAF planes, are counted as RAF or chartered. This covers each department's last four quarterly
            returns, collected from GOV.UK automatically and last checked on {longDate(file.generated)}. For earlier ones, browse{" "}
            <a href={COLLECTION} target="_blank" rel="noreferrer" style={{ color: COLORS.ink, fontWeight: 600 }}>each department's own releases</a>.
          </p>

          <div className="seg" role="group" aria-label="Order of the trips" style={{ marginTop: 16, width: "fit-content" }}>
            <button type="button" className="seg-btn" aria-pressed={!dearest} onClick={() => setDearest(false)} style={{ "--c": "#E0367A" }}>Newest first</button>
            <button type="button" className="seg-btn" aria-pressed={dearest} onClick={() => setDearest(true)} style={{ "--c": "#E0367A" }}>Most expensive first</button>
          </div>

          <div style={{ ...text, fontSize: 13.5, margin: "18px 0 6px", minHeight: 22 }} aria-live="polite">
            {filtering ? (
              <>
                Showing {count(filtered.length)} of {count(all.length)} trips, costing {shortMoney(filteredCost)}.{" "}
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
            render={(t, i) => {
              const month = monthLabel(t.start);
              return (
                <div key={t.id}>
                  {!dearest && (i === 0 || month !== monthLabel(filtered[i - 1].start)) && (
                    <h2 className="mm-month" style={{ fontFamily: FONT_DISPLAY, fontSize: 26, fontWeight: 600, color: COLORS.ink, margin: "14px 0 10px" }}>
                      {month} <span style={{ ...numeric, fontSize: 15, fontWeight: 400, color: COLORS.inkSoft }}>{count(inMonth[month].trips)}</span>
                    </h2>
                  )}
                  <Trip trip={t} color={colorOf[t.department]} />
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
