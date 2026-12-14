import { useState, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { m as motion, AnimatePresence, useReducedMotion } from "motion/react";
import { supabase } from "../supabaseClient";
import { fetchAllRows } from "../lib/supabasePagination";
import { LoadFailedNote } from "./LoadFailedNote";
import { COLORS, FONT_DISPLAY, FONT_BODY, FONT_NUMERIC, PAGE_PADDING, readable, chip } from "../theme";
import { PageHeader } from "./shared";
import WhatThisMeans, { Everyday } from "./WhatThisMeans";
import { describeSpread } from "../lib/interpret";
import { GlossaryTerm } from "./GlossaryTerm";
import { counted, partyColour, initials } from "../lib/format";
import { IconRankings, IconSearch } from "./icons";
import { withScrollPreserved } from "../lib/preserveScroll";
import Loading from "./Loading";
import FaceImg from "./FaceImg";
import CountUp from "./CountUp";
import { uniqueEntries } from "../lib/registerRows";
import { isRegularPay, kindOf } from "../lib/moneyKinds";
import "../rankings.css";

// Independents and the Speaker don't sit under a party whip, so "voted
// against the party majority" isn't a meaningful idea for them — the same
// exclusion PoliticianDetail's RebellionRateBox applies one MP at a time.
const NO_PARTY_MAJORITY_CONCEPT = ["independent", "speaker"];

// A brand-new MP (by-election, or one who's simply missed most divisions)
// can otherwise post a misleading 100% rebellion rate off a single vote —
// this is the same kind of floor the site already uses elsewhere (e.g. only
// the largest donors get sector-tagged) to keep a ranking meaningful.
const MIN_VOTES_FOR_REBELLION_RANKING = 10;

const TOP_N = 30;

function Avatar({ url, name, color, size = 36, eager = false, fluid = false }) {
  const [errored, setErrored] = useState(false);
  // `fluid` takes its size from the --av variable in rankings.css, so the podium can have smaller faces on a phone.
  const dim = fluid ? "var(--av)" : size;
  if (!url || errored) {
    return (
      <div
        className={fluid ? "rk-av" : undefined}
        style={{
          flexShrink: 0, width: dim, height: dim, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
          ...chip(color), fontFamily: FONT_DISPLAY, fontSize: fluid ? "calc(var(--av) * 0.34)" : size * 0.36, fontWeight: 600, boxSizing: "border-box",
        }}
      >
        {initials(name)}
      </div>
    );
  }
  return (
    <FaceImg loading={eager ? "eager" : "lazy"} decoding={eager ? "sync" : "async"}
      className={fluid ? "rk-av" : undefined}
      width={size} height={size}
      src={url} size={size}
      onError={() => setErrored(true)}
      style={{ flexShrink: 0, width: dim, height: dim, borderRadius: "50%", objectFit: "cover", background: COLORS.paper, border: `1px solid ${COLORS.hairline}`, boxSizing: "border-box" }}
    />
  );
}

// The standard "nice numbers" axis algorithm (Heckbert) — picks a step
// that's always 1, 2, or 5 times a power of ten, so ticks land on round
// values like £50,000 or 10% instead of whatever the data's actual min/max
// happen to divide into (quintiles of £166,813 gives you a tick at
// "£41,703", which nobody reads as a scale — they read it as a specific
// MP's figure that got mislabelled).
function niceNumber(range, round) {
  if (!range || range <= 0) return 1;
  const exponent = Math.floor(Math.log10(range));
  const fraction = range / 10 ** exponent;
  let niceFraction;
  if (round) {
    if (fraction < 1.5) niceFraction = 1;
    else if (fraction < 3) niceFraction = 2;
    else if (fraction < 7) niceFraction = 5;
    else niceFraction = 10;
  } else {
    if (fraction <= 1) niceFraction = 1;
    else if (fraction <= 2) niceFraction = 2;
    else if (fraction <= 5) niceFraction = 5;
    else niceFraction = 10;
  }
  return niceFraction * 10 ** exponent;
}

function niceScale(dataMin, dataMax, targetTicks = 5) {
  const range = niceNumber(dataMax - dataMin, false);
  const step = niceNumber(range / (targetTicks - 1), true);
  const niceMin = Math.floor(dataMin / step) * step;
  const niceMax = Math.ceil(dataMax / step) * step;
  const ticks = [];
  for (let v = niceMin; v <= niceMax + step / 2; v += step) ticks.push(Math.round(v * 1000) / 1000);
  return { niceMin, niceMax, step, ticks };
}

// Where does the shown Top 30 actually sit against all of Parliament? A
// ranked list alone can't answer that — two MPs one place apart in rank
// could be nearly tied or worlds apart in value. Bucketing every ranked
// MP's value (not just the visible Top 30) into a real histogram shows
// the actual shape of the spread — often a long tail, not evenly spaced —
// with the bins that make up the list below highlighted against the rest.
// The bars and the axis share the same niceMin/niceMax domain, so a tick
// at "£50,000" always lines up with the bar actually at £50,000. Every
// non-empty bar is also clickable — the only way to actually find "who has
// the lowest attendance" is to be able to select the bottom of the chart,
// not just read the shape of it.
function DistributionChart({ data, color, shownCount, formatValue, activeBin, onSelectBin }) {
  const BINS = 24;
  const { bins, min, max, ticks, binWidth } = useMemo(() => {
    const values = data.map((e) => e.value);
    const dataMin = Math.min(...values, 0);
    const dataMax = Math.max(...values);
    const scale = niceScale(dataMin, dataMax);
    const width = (scale.niceMax - scale.niceMin) / BINS || 1;
    const counts = Array.from({ length: BINS }, () => 0);
    for (const v of values) {
      const idx = Math.min(BINS - 1, Math.max(0, Math.floor((v - scale.niceMin) / width)));
      counts[idx]++;
    }
    return { bins: counts, min: scale.niceMin, max: scale.niceMax, ticks: scale.ticks, binWidth: width };
  }, [data]);

  const maxBinCount = Math.max(...bins, 1);
  const thresholdValue = data[Math.min(shownCount, data.length) - 1]?.value ?? min;
  const thresholdBin = Math.min(BINS - 1, Math.floor(((thresholdValue - min) / (max - min || 1)) * BINS));

  return (
    <div style={{ marginBottom: 22, background: COLORS.paperCard, border: `1px solid ${COLORS.hairline}`, borderRadius: 12, padding: "16px 18px 12px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 10, flexWrap: "wrap", marginBottom: 12 }}>
        <div style={{ fontFamily: FONT_BODY, fontWeight: 700, fontSize: 12, color: COLORS.ink }}>
          How {data.length} ranked MPs spread out. Tap a bar to see who's there
        </div>
        {activeBin != null && (
          <button
            onClick={() => onSelectBin?.(null)}
            style={{ fontFamily: FONT_BODY, fontSize: 11, fontWeight: 700, color: readable(color), background: "none", border: "none", cursor: "pointer", padding: 0 }}
          >
            Clear selection ×
          </button>
        )}
      </div>

      <div style={{ position: "relative", height: 92, paddingTop: 16, marginBottom: 2, boxSizing: "border-box" }}>
        <div aria-hidden="true" style={{ position: "absolute", top: 0, left: `${(thresholdBin / BINS) * 100}%`, right: 0, borderTop: `2px solid ${color}`, borderLeft: `2px solid ${color}`, borderRight: `2px solid ${color}`, height: 8, borderRadius: "4px 4px 0 0", opacity: 0.8 }} />
        <span aria-hidden="true" style={{ position: "absolute", top: -1, right: 6, transform: "translateY(-100%)", fontFamily: FONT_BODY, fontWeight: 700, fontSize: 10.5, color: readable(color), background: COLORS.paperCard, padding: "0 4px" }}>the {Math.min(shownCount, data.length)} shown below</span>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 2, height: "100%" }}>
          {bins.map((count, i) => {
            const isActive = activeBin === i;
            return (
              <motion.button
                key={i}
                onClick={() => count > 0 && onSelectBin?.(isActive ? null : i, { min: min + i * binWidth, max: min + (i + 1) * binWidth })}
                initial={{ scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={{ duration: 0.3, delay: i * 0.012, ease: "easeOut" }}
                whileHover={count > 0 ? { scaleY: 1.04 } : {}}
                style={{
                  flex: 1, height: `${Math.max((count / maxBinCount) * 100, count > 0 ? 4 : 0)}%`,
                  background: `linear-gradient(180deg, ${color}, ${color}88)`, opacity: isActive ? 1 : i >= thresholdBin ? 0.98 : 0.28,
                  border: isActive ? `2px solid ${COLORS.ink}` : "none",
                  boxShadow: isActive ? `0 0 14px ${color}` : i >= thresholdBin && count > 0 ? `0 -4px 12px -6px ${color}` : "none",
                  borderRadius: "6px 6px 0 0", transformOrigin: "bottom", padding: 0,
                  cursor: count > 0 ? "pointer" : "default",
                }}
                title={`${count} MP${count === 1 ? "" : "s"}`}
              />
            );
          })}
        </div>
      </div>

      {/* The axis: a baseline with five real, formatted values along it —
          not just "low"/"high", plus tick marks so each label clearly
          points at its position on the bars above, the way a real chart
          axis does. */}
      <div style={{ position: "relative", height: 28, borderTop: `1px solid ${COLORS.hairline}` }}>
        {ticks.map((value) => {
          const f = (value - min) / (max - min || 1);
          const atStart = f < 0.02;
          const atEnd = f > 0.98;
          return (
            <div
              key={value}
              style={{
                position: "absolute", left: `${f * 100}%`, top: 0, transform: `translateX(-${f * 100}%)`,
                display: "flex", flexDirection: "column", alignItems: atStart ? "flex-start" : atEnd ? "flex-end" : "center",
              }}
            >
              <div style={{ width: 1, height: 5, background: COLORS.hairline, marginLeft: atStart ? 0 : atEnd ? "auto" : "50%" }} />
              <div style={{ fontFamily: FONT_NUMERIC, fontVariantNumeric: "lining-nums tabular-nums", fontSize: 11, fontWeight: 650, color: COLORS.ink, marginTop: 4, whiteSpace: "nowrap" }}>
                {formatValue({ value })}
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ marginTop: 6, fontFamily: FONT_BODY, fontSize: 11.5, color: COLORS.inkSoft, lineHeight: 1.5 }}>
        The bracket marks where the {Math.min(shownCount, data.length)} MPs shown below fall.
      </div>
    </div>
  );
}

const MEDALS = { 1: ["#E8B53A", "#B8862E"], 2: ["#C9CED6", "#8E96A3"], 3: ["#D08A55", "#9A5D2F"] };

function Medal({ rank, size = 26 }) {
  const [light, dark] = MEDALS[rank] ?? ["#8A8FA8", "#5b6075"];
  return (
    <span
      aria-hidden="true"
      style={{
        flexShrink: 0, width: size, height: size, borderRadius: "50%", display: "inline-flex", alignItems: "center", justifyContent: "center",
        background: `linear-gradient(145deg, ${light}, ${dark})`, color: "#fff", fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: size * 0.5,
        boxShadow: `0 2px 0 ${dark}, 0 6px 12px ${dark}55`, textShadow: "0 1px 1px rgba(0,0,0,0.35)",
      }}
    >
      {rank}
    </span>
  );
}

// The top three on a stage: the tallest plinth in the middle, the MP's face with a medal, and, on the plinth, the figure counting up to its value, a small bar for how it compares with
// the leader's, and how far behind the leader it is. Each place has a fixed height (see rankings.css), so the stage is the same size on every tab and nothing moves the page while it plays.
function Podium({ entries, color, formatValue, gap, total, onSelectPolitician }) {
  const order = [entries[1], entries[0], entries[2]].filter(Boolean);
  const leader = entries[0];
  return (
    <div role="group" aria-label="The top three" className="rk-pod" style={{ "--c": color }}>
      {order.map((entry) => {
        const p = entry.politician;
        const pColor = partyColour(p.party_colour, COLORS.inkSoft);
        const first = entry.rank === 1;
        // how this value compares with the leader's, as a bar inside the plinth (only when both are positive, so the comparison means something)
        const share = leader.value > 0 && entry.value > 0 ? Math.min(1, entry.value / leader.value) : null;
        return (
          <button key={p.id} type="button" className="rk-pod-col" data-place={entry.rank} onClick={() => onSelectPolitician(p)} style={{ "--pc": pColor }}>
            <span className="rk-pod-head">
              <span className="rk-pod-face">
                <span className="rk-pod-ring"><Avatar url={p.thumbnail_url} name={p.name} color={pColor} size={first ? 116 : 90} eager fluid /></span>
                <span className="rk-pod-medal"><Medal rank={entry.rank} size={first ? 34 : 30} /></span>
              </span>
              <span className="rk-pod-name">{p.name}</span>
              <span className="rk-pod-party"><i aria-hidden="true" /><span>{p.party ?? "No party"}</span></span>
            </span>
            <span className="rk-pod-block" aria-hidden="true">
              <span className="rk-pod-cap" />
              <span className="rk-pod-val rk-num"><CountUp value={entry.value} format={(v, places) => formatValue({ value: v }, places)} duration={1.3} anchor="middle" /></span>
              <span className="rk-pod-gap">{first ? `Leads ${total.toLocaleString("en-GB")} MPs` : gap(leader.value - entry.value)}</span>
              {share != null && <span className="rk-pod-meter"><i style={{ "--s": share }} /></span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}

// One MP in the race: their face rides at the end of their bar, so the length of the bar and the position of the face both say how far ahead they are.
function RaceRow({ entry, index, maxValue, color, valueLabel, onSelectPolitician }) {
  const reduce = useReducedMotion();
  const p = entry.politician;
  const pColor = partyColour(p.party_colour, COLORS.inkSoft);
  const pct = Math.min(100, Math.max(8, (entry.value / maxValue) * 100));
  const delay = Math.min(index, 12) * 0.03;
  return (
    <motion.button
      layout="position"
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2, delay: Math.min(index, 12) * 0.02 }}
      onClick={() => onSelectPolitician(p)}
      className="rk-row"
      style={{ "--c": color, "--pc": pColor, "--rk-ink": readable(color) }}
    >
      <span className="rk-rank">{entry.rank <= 3 ? <Medal rank={entry.rank} size={28} /> : <span className="rk-num">{entry.rank}</span>}</span>
      <span style={{ minWidth: 0, display: "block" }}>
        <span className="rk-top">
          <span style={{ minWidth: 0 }}>
            <span className="rk-who">{p.name}</span>
            <span className="rk-who rk-sub">{p.party ?? "No party"} · {p.constituency ?? "No constituency"}{entry.extra ? ` · ${entry.extra}` : ""}</span>
          </span>
          <span className="rk-val rk-num">{valueLabel}</span>
        </span>
        <span aria-hidden="true" className="rk-track">
          <motion.span className="rk-fill" initial={reduce ? false : { width: 0 }} animate={{ width: `${pct}%` }} transition={{ delay, duration: 0.7, ease: [0.22, 1, 0.36, 1] }} />
          <motion.span className="rk-face" initial={reduce ? false : { left: "0%" }} animate={{ left: `${pct}%` }} transition={{ delay, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>
            <Avatar url={p.thumbnail_url} name={p.name} color={pColor} size={30} />
          </motion.span>
        </span>
      </span>
    </motion.button>
  );
}

// Who is in the list, by party: one bar split into the parties' colours.
function PartyStrip({ entries }) {
  const parts = useMemo(() => {
    const m = new Map();
    for (const e of entries) {
      const key = e.politician.party ?? "No party";
      const cur = m.get(key) ?? { party: key, colour: partyColour(e.politician.party_colour, COLORS.inkSoft), count: 0 };
      cur.count++;
      m.set(key, cur);
    }
    return [...m.values()].sort((a, b) => b.count - a.count);
  }, [entries]);
  if (entries.length < 4) return null;
  return (
    <div style={{ margin: "0 0 18px" }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 700, fontSize: 12, color: COLORS.ink, marginBottom: 8 }}>Which parties the {counted(entries.length, "MP")} below {entries.length === 1 ? "belongs" : "belong"} to</div>
      <div role="img" aria-label={parts.map((p) => `${p.party} ${p.count}`).join(", ")} style={{ display: "flex", height: 16, borderRadius: 8, overflow: "hidden", gap: 2 }}>
        {parts.map((p) => <motion.span key={p.party} initial={{ flexGrow: 0 }} animate={{ flexGrow: p.count }} transition={{ duration: 0.6 }} style={{ flexBasis: 0, background: p.colour, minWidth: 4 }} title={`${p.party}: ${p.count}`} />)}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "2px 14px", marginTop: 8 }}>
        {parts.slice(0, 8).map((p) => (
          <span key={p.party} style={{ display: "inline-flex", alignItems: "center", gap: 6, fontFamily: FONT_BODY, fontSize: 12, color: COLORS.ink }}>
            <span aria-hidden="true" style={{ width: 9, height: 9, borderRadius: "50%", background: p.colour }} />
            {p.party} <strong className="rk-num">{p.count}</strong>
          </span>
        ))}
      </div>
    </div>
  );
}

export default function Rankings({ onSelectPolitician, onNavigate }) {
  const [politicians, setPoliticians] = useState(null);
  const [failed, setFailed] = useState(false);
  const [votingRows, setVotingRows] = useState(null);
  const [interestRows, setInterestRows] = useState(null);
  const [category, setCategory] = useState("expenses");
  const [query, setQuery] = useState("");
  const [binFilter, setBinFilter] = useState(null); // { index, min, max } | null

  function changeCategory(key) {
    setCategory(key);
    setBinFilter(null);
  }

  useEffect(() => {
    async function load() {
      const [p, v, i] = await Promise.all([
        fetchAllRows(() => supabase.from("politicians").select("id, name, party, party_colour, constituency, thumbnail_url, ipsa_expenses")),
        fetchAllRows(() => supabase.from("voting_records").select("politician_id, division_id, voted_with_party_majority")),
        fetchAllRows(() => supabase.from("financial_interests").select("politician_id, category, value_amount, source_url").order("id")),
      ]);
      setPoliticians(p);
      setVotingRows(v);
      setInterestRows(uniqueEntries(i));
    }
    load().catch(() => setFailed(true));
  }, []);

  const politicianById = useMemo(() => new Map((politicians ?? []).map((p) => [p.id, p])), [politicians]);

  const totalDivisions = useMemo(() => {
    if (!votingRows) return 0;
    return new Set(votingRows.map((r) => r.division_id)).size;
  }, [votingRows]);

  const expensesRanking = useMemo(() => {
    if (!politicians) return null;
    return politicians
      .filter((p) => p.ipsa_expenses?.total)
      .map((p) => ({ politician: p, value: p.ipsa_expenses.total }))
      .sort((a, b) => b.value - a.value)
      .map((e, i) => ({ ...e, rank: i + 1 }));
  }, [politicians]);

  const earningsRanking = useMemo(() => {
    if (!politicians || !interestRows) return null;
    const totals = new Map();
    // A regular wage is declared as a rate, so it cannot be added to fees paid once.
    const waged = new Set(interestRows.filter(isRegularPay).map((r) => r.politician_id));
    for (const row of interestRows) {
      if (kindOf(row.category) !== "pay" || !(row.value_amount > 0)) continue;
      totals.set(row.politician_id, (totals.get(row.politician_id) ?? 0) + row.value_amount);
    }
    return [...totals.entries()]
      .map(([politicianId, value]) => ({ politician: politicianById.get(politicianId), value, extra: waged.has(politicianId) ? "also has a regular wage" : null }))
      .filter((e) => e.politician)
      .sort((a, b) => b.value - a.value)
      .map((e, i) => ({ ...e, rank: i + 1 }));
  }, [politicians, interestRows, politicianById]);

  const rebellionRanking = useMemo(() => {
    if (!politicians || !votingRows) return null;
    const tallies = new Map(); // politician_id -> { total, against }
    for (const row of votingRows) {
      if (row.voted_with_party_majority === null || row.voted_with_party_majority === undefined) continue;
      const t = tallies.get(row.politician_id) ?? { total: 0, against: 0 };
      t.total += 1;
      if (row.voted_with_party_majority === false) t.against += 1;
      tallies.set(row.politician_id, t);
    }
    return [...tallies.entries()]
      .map(([politicianId, t]) => ({ politician: politicianById.get(politicianId), total: t.total, against: t.against }))
      .filter((e) => e.politician && !NO_PARTY_MAJORITY_CONCEPT.includes((e.politician.party ?? "").toLowerCase()) && e.total >= MIN_VOTES_FOR_REBELLION_RANKING)
      .map((e) => ({ politician: e.politician, value: Math.round((e.against / e.total) * 1000) / 10, total: e.total }))
      .sort((a, b) => b.value - a.value)
      .map((e, i) => ({ ...e, rank: i + 1 }));
  }, [politicians, votingRows, politicianById]);

  const attendanceRanking = useMemo(() => {
    if (!politicians || !votingRows) return null;
    // Votes have arrived but there are no recorded divisions: an empty table, not a table still on its way.
    if (totalDivisions === 0) return [];
    const counts = new Map();
    for (const row of votingRows) {
      counts.set(row.politician_id, (counts.get(row.politician_id) ?? 0) + 1);
    }
    return [...counts.entries()]
      .map(([politicianId, count]) => ({ politician: politicianById.get(politicianId), count }))
      .filter((e) => e.politician)
      .map((e) => ({ politician: e.politician, value: Math.round((e.count / totalDivisions) * 1000) / 10, count: e.count }))
      .sort((a, b) => b.value - a.value)
      .map((e, i) => ({ ...e, rank: i + 1 }));
  }, [politicians, votingRows, politicianById, totalDivisions]);

  const CATEGORIES = useMemo(
    () => [
      {
        key: "expenses",
        label: "Business Expenses",
        color: "#2F6FA3",
        data: expensesRanking,
        formatValue: (e) => `£${Math.round(e.value).toLocaleString()}`,
        gap: (d) => `£${Math.round(d).toLocaleString()} behind 1st`,
        intro: (
          <>
            How much each MP has claimed in business costs, staffing, travel, accommodation, and office running
            costs, through IPSA, the Independent Parliamentary Standards Authority
            {onNavigate && (
              <>
                {" "}(
                <button
                  onClick={() => withScrollPreserved(() => onNavigate("glossary"))}
                  style={{ background: "none", border: "none", padding: 0, font: "inherit", color: "inherit", textDecoration: "underline", cursor: "pointer" }}
                >
                  see Glossary
                </button>
                )
              </>
            )}
            , this financial year.
          </>
        ),
        caveat: "A high total often reflects a large constituency, a big staff, or higher regional costs, not impropriety: every claim is itself checked and audited by IPSA before it's paid out. See the Claims tab on an MP's own page for the itemised breakdown.",
      },
      {
        key: "earnings",
        label: "One-off Earnings",
        color: "#1E8E85",
        data: earningsRanking,
        formatValue: (e) => `£${Math.round(e.value).toLocaleString()}`,
        gap: (d) => `£${Math.round(d).toLocaleString()} behind 1st`,
        intro: "Payments for single pieces of outside work, such as speeches, articles or consultancy, added up from the Register of Members' Financial Interests. Regular wages are declared as a rate (so much a month or year), so they are not added in: an MP who has one is marked, and the rate is on their page.",
        caveat: "Declaring outside earnings isn't a breach of any rule. It's what the register is for. MPs with no entries here simply haven't declared any outside income, not necessarily none at all if something is below the registration threshold.",
      },
      {
        key: "rebellion",
        label: "Rebellion Rate",
        color: "#7A5BC7",
        data: rebellionRanking,
        formatValue: (e, places = 0) => `${places ? e.value.toFixed(places) : e.value}%`,
        gap: (d) => `${(Math.round(d * 10) / 10).toLocaleString("en-GB")} points behind 1st`,
        intro: (
          <>
            How often an MP voted against their own party's majority, across the {totalDivisions} Commons{" "}
            <GlossaryTerm term="Division">divisions</GlossaryTerm> recorded so far.
          </>
        ),
        caveat: `Only MPs with at least ${MIN_VOTES_FOR_REBELLION_RANKING} recorded votes are ranked, so a handful of votes can't inflate a rate. Independents and the Speaker aren't ranked: a party "majority" isn't a meaningful idea for them.`,
      },
      {
        key: "attendance",
        label: "Attendance",
        color: "#3E9B4F",
        data: attendanceRanking,
        formatValue: (e, places = 0) => `${places ? e.value.toFixed(places) : e.value}%`,
        gap: (d) => `${(Math.round(d * 10) / 10).toLocaleString("en-GB")} points behind 1st`,
        intro: (
          <>
            The share of the {totalDivisions} recorded Commons <GlossaryTerm term="Division">divisions</GlossaryTerm>{" "}
            each MP voted in, tracked so far.
          </>
        ),
        caveat: (
          <>
            Official records don't distinguish being absent from being{" "}
            <GlossaryTerm term="Pairing">paired</GlossaryTerm> or deliberately abstaining, and an MP who joined
            Parliament partway through this window will show a lower rate simply because they weren't yet in office
            for earlier votes.
          </>
        ),
      },
    ],
    [expensesRanking, earningsRanking, rebellionRanking, attendanceRanking, totalDivisions, onNavigate]
  );

  const active = CATEGORIES.find((c) => c.key === category);
  const loading = active.data === null && !failed;
  // Changing tab fades the old list out before the new one fades in, and a tab whose figures are still arriving shows a short "Loading" box. Either way the box would be nearly empty
  // for a moment and the page would collapse under the reader, so it keeps the height of the list it replaced until the new one is in place.
  const bodyRef = useRef(null);
  const heldHeight = useRef(0);
  const lastCategory = useRef(category);
  const holding = useRef(false);
  const holdTimer = useRef(0);
  const loadingNow = useRef(loading);
  useLayoutEffect(() => {
    const box = bodyRef.current;
    if (!box) return;
    loadingNow.current = loading;
    if (lastCategory.current !== category) {
      lastCategory.current = category;
      holding.current = true;
      clearTimeout(holdTimer.current);
      holdTimer.current = setTimeout(() => {
        holding.current = false;
        const el = bodyRef.current;
        if (!el || loadingNow.current) return;
        el.style.minHeight = "";
        heldHeight.current = el.offsetHeight;
      }, 500);
    }
    box.style.minHeight = loading || holding.current ? `${heldHeight.current}px` : "";
    if (!loading && !holding.current) heldHeight.current = box.offsetHeight;
  });
  useEffect(() => () => clearTimeout(holdTimer.current), []);

  const filtered = useMemo(() => {
    if (!active.data) return [];
    let list = active.data;
    const q = query.trim().toLowerCase();
    if (q) list = list.filter((e) => e.politician.name.toLowerCase().includes(q) || (e.politician.constituency ?? "").toLowerCase().includes(q));
    if (binFilter) list = list.filter((e) => e.value >= binFilter.min && e.value < binFilter.max);
    return list;
  }, [active.data, query, binFilter]);

  // With no bin selected, this is a "Top 30" leaderboard. Selecting a bar
  // on the histogram switches it to "every MP in that exact range" instead
  // — that's the only way to actually answer "who has the lowest
  // attendance", since the bottom of the distribution is never in the
  // Top 30 by definition.
  const shown = binFilter ? filtered : filtered.slice(0, TOP_N);
  // One line on how spread out the ranked figures are, and, for money, what
  // the biggest one comes to in everyday terms.
  const spread = useMemo(() => {
    if (!active.data?.length) return null;
    const sorted = active.data.map((e) => e.value).sort((a, b) => a - b);
    return describeSpread({ sorted, format: (v) => active.formatValue({ value: v }), noun: "MP", zero: "have none" });
  }, [active]);
  const topValueEveryday = active.key === "expenses" || active.key === "earnings" ? active.data?.[0]?.value : null;
  const maxValue = active.data?.[0]?.value || 1;
  // The podium is for the plain top of the table; a search or a clicked bar shows a plain list instead.
  const showPodium = !binFilter && !query.trim() && shown.length >= 3 && shown[0]?.rank === 1;
  const rest = showPodium ? shown.slice(3) : shown;
  // Below the podium the bars are measured against the first one left, so the gaps between MPs are easy to see.
  const restMax = showPodium ? rest[0]?.value || maxValue : maxValue;

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: PAGE_PADDING }}>
      <PageHeader
        icon={IconRankings}
        kicker="Rankings"
        title="MP league tables"
        subtitle="Four measures, each built from data tracked elsewhere on this site: business expenses, one-off outside earnings, rebellion rate and voting attendance. None is a verdict on an individual MP. Read the note under each table for what it can and can't tell you."
      />

      <div style={{ display: "inline-flex", flexWrap: "wrap", gap: 6, background: COLORS.paperCard, border: `1px solid ${COLORS.hairline}`, borderRadius: 999, padding: 4, marginTop: 24, marginBottom: 20 }}>
        {CATEGORIES.map((c) => (
          <button
            key={c.key}
            onClick={() => changeCategory(c.key)}
            style={{
              position: "relative", fontFamily: FONT_BODY, fontSize: 12.5, fontWeight: 600, padding: "8px 16px", borderRadius: 999,
              border: "none", background: "transparent", color: category === c.key ? "#fff" : COLORS.inkSoft, cursor: "pointer", zIndex: 1,
            }}
          >
            {category === c.key && (
              <motion.div
                layoutId="rankingsTogglePill"
                transition={{ type: "spring", stiffness: 400, damping: 40 }}
                style={{ position: "absolute", inset: 0, background: c.color, borderRadius: 999, zIndex: -1 }}
              />
            )}
            {c.label}
          </button>
        ))}
      </div>

      <div
        style={{
          background: `${active.color}0c`, border: `1px solid ${active.color}33`, borderRadius: 12, padding: "14px 18px",
          marginBottom: 20, fontFamily: FONT_BODY, fontSize: 13, lineHeight: 1.6, color: COLORS.ink,
        }}
      >
        <div style={{ marginBottom: 6 }}>{active.intro}</div>
        <div style={{ color: COLORS.inkSoft, fontSize: 12.5 }}>{active.caveat}</div>
      </div>

      {!loading && active.data?.length > 0 && (
        <>
          {spread && (
            <WhatThisMeans
              result={{ marker: "How spread out it is", tone: "mid", text: spread }}
              style={{ marginTop: 0, marginBottom: 14 }}
            />
          )}
          {topValueEveryday && <div style={{ marginBottom: 14 }}><Everyday amount={topValueEveryday} lead={`The largest figure here, ${active.formatValue({ value: topValueEveryday })}, is`} /></div>}
        <DistributionChart
          key={active.key}
          data={active.data}
          color={active.color}
          shownCount={TOP_N}
          formatValue={active.formatValue}
          activeBin={binFilter?.index}
          onSelectBin={(index, range) => setBinFilter(index == null ? null : { index, ...range })}
        />
        </>
      )}

      <div style={{ position: "relative", maxWidth: 420, marginBottom: 16 }}>
        <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: COLORS.inkSoft, display: "flex" }}>
          <IconSearch size={15} />
        </span>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by MP or constituency…"
          style={{
            width: "100%", boxSizing: "border-box", padding: "11px 14px 11px 36px", fontFamily: FONT_BODY, fontSize: 13.5,
            border: `1px solid ${COLORS.hairline}`, borderRadius: 10, background: COLORS.paperCard, color: COLORS.ink,
          }}
        />
      </div>

      {binFilter && (
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14, fontFamily: FONT_BODY, fontSize: 13 }}>
          <span style={{ color: COLORS.ink }}>
            Showing all <strong>{filtered.length}</strong> MP{filtered.length === 1 ? "" : "s"} between{" "}
            <strong>{active.formatValue({ value: binFilter.min })}</strong> and <strong>{active.formatValue({ value: binFilter.max })}</strong>
          </span>
          <button
            onClick={() => setBinFilter(null)}
            style={{ fontFamily: FONT_BODY, fontSize: 12.5, fontWeight: 700, color: active.color, background: "none", border: "none", cursor: "pointer", padding: 0 }}
          >
            Back to Top {TOP_N}
          </button>
        </div>
      )}

      <div ref={bodyRef}>
      {loading && <Loading compact />}
      {failed && active.data === null && <LoadFailedNote item="the rankings" />}
      {!loading && !failed && filtered.length === 0 && (
        <div style={{ fontFamily: FONT_BODY, fontSize: 13.5, color: COLORS.inkSoft }}>No matches.</div>
      )}

      <AnimatePresence mode="wait">
        <motion.div key={category} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.18 }} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {showPodium && <Podium entries={shown.slice(0, 3)} color={active.color} formatValue={active.formatValue} gap={active.gap} total={active.data.length} onSelectPolitician={onSelectPolitician} />}
          {!loading && shown.length > 0 && <PartyStrip entries={shown} />}
          {showPodium && rest.length > 0 && <div style={{ fontFamily: FONT_BODY, fontSize: 11.5, color: COLORS.inkSoft, margin: "-6px 0 2px" }}>The bars below are measured against {rest[0].politician.name}, in 4th place, so the gaps between MPs are easy to see.</div>}
          {rest.map((entry, i) => (
            <RaceRow
              key={entry.politician.id}
              entry={entry}
              index={i}
              maxValue={restMax}
              color={active.color}
              valueLabel={active.formatValue(entry)}
              onSelectPolitician={onSelectPolitician}
            />
          ))}
        </motion.div>
      </AnimatePresence>
      </div>

      {!loading && filtered.length > TOP_N && (
        <div style={{ fontFamily: FONT_BODY, fontSize: 12.5, color: COLORS.inkSoft, textAlign: "center", marginTop: 16 }}>
          Showing the top {TOP_N} of {filtered.length} ranked MPs. Search by name to find someone further down the list.
        </div>
      )}
    </div>
  );
}
