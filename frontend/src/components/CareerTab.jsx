import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { YearsMeaning } from "./MpMeaning";
import { COLORS, FONT_BODY, FONT_DISPLAY, numeric, readable } from "../theme";
import { loadCareerDetail, peekCareerDetail } from "../lib/careerDetail";
import {
  EVENT_KINDS, axisTicks, buildEvents, buildLanes, careerStory, chartRange, duration, monthYear, ms, partyColourByName, summarise,
} from "../lib/careerTimeline";
import { scrollRegion } from "../lib/a11y";
import CareerGlance from "./CareerGlance";
import CareerBands from "./CareerBands";
import { useGo } from "./story/useGo";
import { toCss } from "../lib/zoom";
import "../careerbar.css";

// The box that says what an entry was, and the committee record it reads, are fetched when first needed.
const RolePopup = lazy(() => import("./RolePopup"));

// The Career tab on a profile: how an MP's career has progressed. A short
// story, headline figures, a swimlane chart of every spell (seats, parties,
// government, shadow front bench, other posts, committees), then the same
// thing as a dated log you can filter. All from Parliament's own biography
// record for the MP.

const LANE_COLOURS = { lords: "#9B4FE0", commons: "#1E4FB8", seat: "#1E4FB8", gov: "#1FA97C", opp: "#E8A33D", other: "#7B6CF0", committee: "#2F8FBF" };
const ROW = 24;
const LABEL_W = 104;

// The party they are in now, and for how long without a break.
function currentParty(detail, now) {
  const spells = detail.p ?? [];
  const name = spells[spells.length - 1]?.[0];
  let i = spells.length - 1;
  while (i > 0 && spells[i - 1][0] === name) i -= 1;
  return name ? { name, colour: partyColourByName(name), years: (now - ms(spells[i][1])) / (365.25 * 24 * 3600 * 1000) } : {};
}

// Dark text on pale bars, white on dark ones.
function textOn(hex) {
  const h = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  return 0.299 * r + 0.587 * g + 0.114 * b > 160 ? "#1b1b1b" : "#fff";
}

// The card that opens over a bar when you point at it or touch it: the name of the post or spell, what it was in, the dates and how long it lasted. It is drawn on the page itself
// (not clipped by the chart's own scrolling box) and kept inside the window.
function BarCard({ tip }) {
  const ref = useRef(null);
  const [pos, setPos] = useState(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !tip) return;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const vw = toCss(document.documentElement.clientWidth);
    const at = { x: toCss(tip.x), top: toCss(tip.top), bottom: toCss(tip.bottom) };
    const left = Math.min(Math.max(8, at.x - w / 2), vw - 8 - w);
    const above = at.top - h - 10 >= 8;
    setPos({ left, top: above ? at.top - h - 10 : at.bottom + 10, above, arrow: Math.min(Math.max(at.x - left, 14), w - 14) });
  }, [tip]);
  if (!tip) return null;
  return createPortal(
    <div ref={ref} className="cl-tip" role="tooltip" data-ready={pos ? "1" : "0"} data-above={pos?.above ? "1" : "0"} style={{ left: pos ? pos.left : -9999, top: pos ? pos.top : 0, "--tc": tip.colour, "--arrow": `${pos?.arrow ?? 20}px` }}>
      <span className="cl-tip-lane">{tip.lane}</span>
      <b className="cl-tip-name">{tip.label}</b>
      {tip.note && <span className="cl-tip-note">{tip.note}</span>}
      <span className="cl-tip-when">{tip.when}</span>
      {tip.length && <span className="cl-tip-len">{tip.length}</span>}
    </div>,
    document.body,
  );
}

function Swimlanes({ detail, now, onPick }) {
  const lanes = useMemo(() => buildLanes(detail, now), [detail, now]);
  const range = useMemo(() => chartRange(lanes, now), [lanes, now]);
  const ticks = useMemo(() => axisTicks(range), [range]);
  const span = range.to - range.from;
  const pos = (t) => `${((t - range.from) / span) * 100}%`;
  const lost = detail.l.filter((l) => l[1]);
  const [ref, go] = useGo(0.15);
  const [tip, setTip] = useState(null);
  // Pointing at or touching a bar opens its card; leaving, scrolling, pressing elsewhere or Escape closes it.
  useEffect(() => {
    if (!tip) return undefined;
    const close = () => setTip(null);
    const key = (e) => { if (e.key === "Escape") close(); };
    const away = (e) => { if (!e.target.closest?.(".career-bar")) close(); };
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    document.addEventListener("keydown", key);
    document.addEventListener("pointerdown", away);
    return () => { window.removeEventListener("scroll", close, true); window.removeEventListener("resize", close); document.removeEventListener("keydown", key); document.removeEventListener("pointerdown", away); };
  }, [tip]);
  const open = (e, item, lane, colour) => {
    const r = e.currentTarget.getBoundingClientRect();
    const from = new Date(item.from).toISOString().slice(0, 10);
    const to = item.ongoing ? null : new Date(item.to).toISOString().slice(0, 10);
    setTip({ x: r.left + r.width / 2, top: r.top, bottom: r.bottom, label: item.label, note: item.note ?? null, lane: lane.label, colour, when: `${monthYear(from)} to ${to ? monthYear(to) : "now"}`, length: duration(from, to, now) });
  };

  if (lanes.length === 0 && lost.length === 0) return null;
  return (
    <>
    <CareerBands lanes={lanes} range={range} ticks={ticks} lost={lost} colours={LANE_COLOURS} />
    <div {...scrollRegion("Career timeline")} ref={ref} className="cl" data-go={go} style={{ overflowX: "auto", border: `1px solid ${COLORS.hairline}`, borderRadius: 14, background: COLORS.paperCard }}>
      <div style={{ minWidth: 600, padding: "10px 14px 12px" }}>
        {/* year axis */}
        <div style={{ display: "grid", gridTemplateColumns: `${LABEL_W}px minmax(0, 1fr)`, gap: 10 }}>
          <span />
          <div style={{ position: "relative", height: 18 }}>
            {ticks.map((t) => (
              <span key={t.year} className="cl-tick" style={{ position: "absolute", left: pos(t.at), transform: "translateX(-50%)", ...numeric, fontSize: 11, color: COLORS.inkSoft }}>{t.year}</span>
            ))}
          </div>
        </div>

        {lanes.map((lane, li) => (
          <div key={lane.key} style={{ display: "grid", gridTemplateColumns: `${LABEL_W}px minmax(0, 1fr)`, gap: 10, alignItems: "start", padding: "6px 0", borderTop: `1px solid ${COLORS.hairline}` }}>
            <div className="cl-lane" style={{ fontFamily: FONT_BODY, fontSize: 12, fontWeight: 700, color: COLORS.inkSoft, paddingTop: 3, position: "sticky", left: 0, background: COLORS.paperCard, zIndex: 2, animationDelay: `${li * 70}ms` }}>{lane.label}</div>
            <div style={{ position: "relative", height: lane.rows * ROW }}>
              {ticks.map((t) => (
                <span key={t.year} aria-hidden="true" className="cl-grid" style={{ position: "absolute", left: pos(t.at), top: 0, bottom: 0, borderLeft: `1px solid ${COLORS.hairline}`, opacity: 0.55 }} />
              ))}
              {lane.items.map((item, i) => {
                const colour = lane.key === "party" ? partyColourByName(item.label) : lane.key === "seat" ? (i % 2 ? "#6D64E8" : "#1E4FB8") : LANE_COLOURS[lane.key];
                const widthPct = ((item.to - item.from) / span) * 100;
                const tipText = `${item.label}${item.note ? ` (${item.note})` : ""}: ${monthYear(new Date(item.from).toISOString().slice(0, 10))} to ${item.ongoing ? "now" : monthYear(new Date(item.to).toISOString().slice(0, 10))}`;
                return (
                  <div
                    key={`${item.label}-${item.from}-${i}`}
                    className="career-bar keep-line" data-on={item.ongoing ? "1" : "0"}
                    role="img" aria-label={tipText}
                    onPointerEnter={(e) => { if (e.pointerType === "mouse") open(e, item, lane, colour); }}
                    onPointerLeave={(e) => { if (e.pointerType === "mouse") setTip(null); }}
                    onClick={(e) => {
                      setTip(null);
                      const day = (t) => new Date(t).toISOString().slice(0, 10);
                      const seat = lane.key === "seat";
                      onPick({ kind: lane.key, title: seat ? `MP for ${item.label}` : item.label, name: item.label, sub: item.note || null, start: day(item.from), end: item.ongoing ? null : day(item.to) }, e.currentTarget);
                    }}
                    style={{
                      cursor: "pointer",
                      position: "absolute", left: pos(item.from), width: `${Math.max(widthPct, 0.5)}%`, top: item.row * ROW + 2, height: ROW - 6,
                      background: colour, color: textOn(colour), borderRadius: item.ongoing ? "4px 10px 10px 4px" : 4, padding: "0 6px", boxSizing: "border-box",
                      fontFamily: FONT_BODY, fontSize: 11, fontWeight: 600, lineHeight: `${ROW - 6}px`, overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis",
                      animationDelay: `${li * 70 + (i % 8) * 25}ms`,
                    }}
                  >
                    {widthPct > 4 ? item.label : ""}
                  </div>
                );
              })}
            </div>
          </div>
        ))}

        <BarCard tip={tip} />

        {lost.length > 0 && (
          <div style={{ display: "grid", gridTemplateColumns: `${LABEL_W}px minmax(0, 1fr)`, gap: 10, alignItems: "center", padding: "8px 0 2px", borderTop: `1px solid ${COLORS.hairline}` }}>
            <div style={{ fontFamily: FONT_BODY, fontSize: 12, fontWeight: 700, color: COLORS.inkSoft, position: "sticky", left: 0, background: COLORS.paperCard, zIndex: 2 }}>Elections lost</div>
            <div style={{ position: "relative", height: 18 }}>
              {lost.map(([seat, date]) => (
                <span
                  key={`${seat}-${date}`} className="cl-lost"
                  title={`Stood for ${seat} and lost, ${monthYear(date)}`}
                  style={{ position: "absolute", left: pos(ms(date)), top: 3, width: 11, height: 11, marginLeft: -5, background: "#C2415D", transform: "rotate(45deg)", borderRadius: 2 }}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
    </>
  );
}

function Log({ events, now, onPick }) {
  const [hidden, setHidden] = useState(() => new Set());
  const [newestFirst, setNewestFirst] = useState(false);
  const counts = useMemo(() => {
    const c = {};
    for (const e of events) c[e.kind] = (c[e.kind] ?? 0) + 1;
    return c;
  }, [events]);
  const shown = useMemo(() => {
    const list = events.filter((e) => !hidden.has(e.kind));
    return newestFirst ? [...list].reverse() : list;
  }, [events, hidden, newestFirst]);
  const groups = useMemo(() => {
    const out = [];
    for (const e of shown) {
      const last = out[out.length - 1];
      if (last && last.year === e.years) last.items.push(e);
      else out.push({ year: e.years, items: [e] });
    }
    return out;
  }, [shown]);
  const kind = (k) => EVENT_KINDS.find((x) => x.key === k);
  const toggle = (k) =>
    setHidden((prev) => {
      const next = new Set(prev);
      if (next.has(k)) next.delete(k);
      else next.add(k);
      return next;
    });

  return (
    <div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", marginBottom: 14 }}>
        {EVENT_KINDS.filter((k) => counts[k.key]).map((k) => {
          const on = !hidden.has(k.key);
          return (
            <button
              key={k.key}
              type="button"
              onClick={() => toggle(k.key)}
              aria-pressed={on}
              style={{ display: "flex", alignItems: "center", gap: 6, fontFamily: FONT_BODY, fontSize: 12.5, fontWeight: 600, padding: "5px 11px", borderRadius: 999, cursor: "pointer", border: `1px solid ${on ? k.colour : COLORS.hairline}`, background: on ? `${k.colour}1c` : "transparent", color: on ? COLORS.ink : COLORS.inkSoft }}
            >
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: on ? k.colour : COLORS.hairline }} />
              {k.label} <span style={{ ...numeric, color: COLORS.inkSoft }}>{counts[k.key]}</span>
            </button>
          );
        })}
        <button type="button" onClick={() => setNewestFirst((v) => !v)} style={{ marginLeft: "auto", background: "none", border: "none", cursor: "pointer", fontFamily: FONT_BODY, fontSize: 12.5, fontWeight: 700, color: COLORS.accentText }}>
          {newestFirst ? "Show oldest first" : "Show newest first"}
        </button>
      </div>

      {groups.length === 0 && <div style={{ fontFamily: FONT_BODY, fontSize: 13.5, color: COLORS.inkSoft }}>Nothing selected. Turn a filter back on.</div>}
      {groups.map((g) => (
        <div key={g.year} style={{ display: "grid", gridTemplateColumns: "56px minmax(0, 1fr)", gap: 14, contentVisibility: "auto", containIntrinsicSize: "auto 120px" }}>
          <div style={{ ...numeric, fontSize: 18, fontWeight: 600, color: COLORS.inkSoft, paddingTop: 10 }}>{g.year}</div>
          <div style={{ borderLeft: `2px solid ${COLORS.hairline}`, paddingLeft: 16, paddingBottom: 6 }}>
            {g.items.map((e, i) => {
              const k = kind(e.kind);
              const single = e.kind === "lost" || e.start === e.end;
              return (
                <div key={`${e.kind}-${e.title}-${e.start}-${i}`} style={{ position: "relative", borderBottom: i === g.items.length - 1 ? "none" : `1px solid ${COLORS.hairline}` }}>
                  <span aria-hidden="true" style={{ position: "absolute", left: -23, top: 15, width: 10, height: 10, borderRadius: "50%", background: k.colour, border: `2px solid ${COLORS.paper}` }} />
                  <button type="button" className="cl-row" style={{ "--rc": k.colour }} aria-haspopup="dialog" onClick={(ev) => onPick(e, ev.currentTarget)}>
                  <span className="cl-row-main">
                  <span style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: "2px 10px" }}>
                    <span style={{ fontFamily: FONT_BODY, fontSize: 14.5, fontWeight: 600, color: COLORS.ink }}>{e.title}</span>
                    <span style={{ fontFamily: FONT_BODY, fontSize: 11, fontWeight: 700, color: readable(k.colour) }}>{k.label}</span>
                  </span>
                  {e.sub && <span style={{ display: "block", fontFamily: FONT_BODY, fontSize: 12.5, color: COLORS.inkSoft, marginTop: 1 }}>{e.sub}</span>}
                  <span style={{ display: "block", fontFamily: FONT_BODY, fontSize: 12, color: COLORS.inkSoft, marginTop: 2 }}>
                    {single ? monthYear(e.start) : `${monthYear(e.start)} to ${e.ongoing ? "now" : monthYear(e.end)}`}
                    {!single && ` · ${duration(e.start, e.end, now)}`}
                    {e.ongoing && !single && <strong style={{ color: COLORS.accentText }}> · current</strong>}
                  </span>
                  </span>
                  <span className="cl-what" aria-hidden="true">What is this?</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function CareerTab({ politician, house = "commons" }) {
  // A peer's row id in the peers table is their Parliament member id.
  const memberId = house === "lords" ? politician.id : politician.parliament_member_id;
  // Fetched ahead by the profile as a rule, and then drawn straight away with no "Loading" line first.
  const [state, setState] = useState(() => {
    const ready = memberId == null ? undefined : peekCareerDetail(memberId, house);
    return ready === undefined ? { id: null, detail: null, failed: false } : { id: memberId, detail: ready, failed: false };
  });
  const [now] = useState(() => Date.now());

  useEffect(() => {
    if (memberId == null) return;
    let cancelled = false;
    loadCareerDetail(memberId, house)
      .then((detail) => {
        if (!cancelled) setState({ id: memberId, detail, failed: false });
      })
      .catch(() => {
        if (!cancelled) setState({ id: memberId, detail: null, failed: true });
      });
    return () => {
      cancelled = true;
    };
  }, [memberId, house]);

  const detail = state.id === memberId ? state.detail : null;
  const loading = memberId != null && state.id !== memberId;
  const summary = useMemo(() => (detail ? summarise(detail, now) : null), [detail, now]);
  const story = useMemo(() => (detail ? careerStory(politician.name, detail, now) : []), [detail, politician.name, now]);
  const events = useMemo(() => (detail ? buildEvents(detail) : []), [detail]);
  const [picked, setPicked] = useState(null);
  const fromRef = useRef(null);
  const pick = (event, from) => {
    fromRef.current = from;
    setPicked(event);
  };

  if (memberId == null || (!loading && !detail)) {
    return (
      <div style={{ fontFamily: FONT_BODY, fontSize: 13.5, color: COLORS.inkSoft, padding: "20px 0", textAlign: "center" }}>
        {state.failed ? "Couldn't load this career record just now. Try again in a moment." : "No career record is available for this MP yet."}
      </div>
    );
  }
  if (loading) return <div style={{ fontFamily: FONT_BODY, color: COLORS.inkSoft, padding: "20px 0" }}>Loading career…</div>;

  const hasAnything = events.length > 0;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {!hasAnything && <p style={{ fontFamily: FONT_BODY, fontSize: 13.5, color: COLORS.inkSoft, margin: 0 }}>Parliament's record holds no dated career entries for this {house === "lords" ? "peer" : "MP"}.</p>}

      {/* A peer's page goes straight to the chart: the "Career so far" panel is for MPs only. Its figures say what the later sentences of the story did, so only the first ones are kept. */}
      {hasAnything && summary && house !== "lords" && (
        <CareerGlance
          summary={summary} now={now} party={currentParty(detail, now)}
          // The length of service is in the first ring, so the sentence stops before saying it again.
          lede={story.slice(0, summary.lordsFrom && summary.firstElected ? 2 : 1).map((line) => line.replace(/, (about \d+ years|less than a year) in the Commons\.$/, "."))}
          // The comparison counts from the first election, breaks and all, so it is left out for anyone who has had a break: it would contradict the ring.
          foot={summary.firstElected && (now - Date.parse(summary.firstElected)) / (365.25 * 24 * 3600 * 1000) - summary.yearsInCommons < 1 ? <YearsMeaning politician={politician} /> : null}
        />
      )}

      {hasAnything && (
        <section>
          <h2 style={{ fontFamily: FONT_DISPLAY, fontSize: 21, color: COLORS.ink, margin: "0 0 4px" }}>The career on one chart</h2>
          <p style={{ fontFamily: FONT_BODY, fontSize: 12.5, color: COLORS.inkSoft, lineHeight: 1.55, margin: "0 0 12px" }}>
            <span className="cl-say-wide">Each bar is a spell in a seat, a party, a post or a committee. A rounded right end means it is still going. Point at a bar for its dates, or press it to see what it was.</span>
            <span className="cl-say-phone">When they held each kind of role. A filled stretch means they held at least one then; every one is named and dated in the list below.</span>
          </p>
          <Swimlanes detail={detail} now={now} onPick={pick} />
        </section>
      )}

      {hasAnything && (
        <section>
          <h2 style={{ fontFamily: FONT_DISPLAY, fontSize: 21, color: COLORS.ink, margin: "0 0 12px" }}>Every step, in order</h2>
          <Log events={events} now={now} onPick={pick} />
        </section>
      )}

      <p style={{ fontFamily: FONT_BODY, fontSize: 11.5, color: COLORS.inkSoft, lineHeight: 1.55, margin: 0 }}>
        From Parliament's Members API biography record. It lists the posts and committees Parliament has recorded, so informal or party-only roles may be missing, and dates can be a
        few days either side of an announcement.
      </p>
      {picked && (
        <Suspense fallback={null}>
          <RolePopup event={picked} person={politician.name} now={now} onClose={() => setPicked(null)} returnFocusRef={fromRef} />
        </Suspense>
      )}
    </div>
  );
}
