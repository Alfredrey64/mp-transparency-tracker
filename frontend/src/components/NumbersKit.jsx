import { useRef } from "react";
import { usePhone } from "../lib/usePhone";
import { m as motion, useReducedMotion, useInView } from "motion/react";
import { COLORS, FONT_BODY, FONT_DISPLAY, numeric } from "../theme";
import { counted, partyColour } from "../lib/format";
import CountUp from "./CountUp";
import Reveal from "./Reveal";
import { fmt, pct1, EDGE, COLUMNS } from "../lib/numbersFormat";
import { scrollRegion } from "../lib/a11y";

// Pieces shared by the Commons and Lords halves of Parliament in Numbers.

// A tile of the grid: a coloured edge for what kind of fact it holds (people,
// careers, seats, change), a title, a one-line note, then the chart.

export function Tile({ span, edge = "people", title, note, children, delay = 0, style }) {
  return (
    <div className={span} style={{ minWidth: 0 }}>
      <Reveal delay={delay}>
        <section style={{ background: COLORS.paperCard, border: `1px solid ${COLORS.hairline}`, boxShadow: `var(--shadow-1), inset 0 3px 0 ${EDGE[edge]}`, borderRadius: 14, padding: "18px 20px 20px", height: "100%", boxSizing: "border-box", ...style }}>
          <h2 style={{ fontFamily: FONT_DISPLAY, fontSize: 19, color: COLORS.ink, margin: 0, letterSpacing: "-0.01em" }}>{title}</h2>
          {note && <p style={{ fontFamily: FONT_BODY, fontSize: 12.5, color: COLORS.inkSoft, lineHeight: 1.55, margin: "8px 0 0", maxWidth: 560 }}>{note}</p>}
          <div style={{ marginTop: 16 }}>{children}</div>
        </section>
      </Reveal>
    </div>
  );
}

export function Figure({ value, format, label, note, size = 38, onOpen }) {
  const body = (
    <>
      <div style={{ ...numeric, fontSize: size, fontWeight: 600, lineHeight: 1, color: COLORS.ink, letterSpacing: "-0.02em" }}>
        <CountUp value={value} format={format} />
      </div>
      <div style={{ fontFamily: FONT_BODY, fontSize: 13, fontWeight: 600, color: COLORS.ink, marginTop: 6 }}>{label}</div>
      {note && <div style={{ fontFamily: FONT_BODY, fontSize: 12, color: COLORS.inkSoft, marginTop: 1, lineHeight: 1.45 }}>{note}</div>}
      {onOpen && <div style={{ fontFamily: FONT_BODY, fontSize: 11.5, fontWeight: 700, color: COLORS.accentText, marginTop: 4 }}>See who ›</div>}
    </>
  );
  if (!onOpen) return <div>{body}</div>;
  return (
    <button type="button" className="nclick" onClick={onOpen} style={{ display: "block", textAlign: "left", background: "none", border: "none", padding: "6px 8px", margin: "-6px -8px", color: "inherit" }}>
      {body}
    </button>
  );
}

// ---- Seats by party, on one scale ----------------------------------------
// Every bar is drawn against the same 0 to 650 axis, labelled, with the
// majority line on it. Parties with only a seat or two are grouped, so the
// chart is about the parties that decide votes.


export function SeatsChart({ stats, onOpen }) {
  const reduce = useReducedMotion();
  // On a phone there is no room for a name, a bar and two figures side by side, so the bar goes underneath and takes the whole width.
  const phone = usePhone();
  const columns = phone ? "minmax(0, 1fr) 40px 56px" : COLUMNS;
  const under = phone ? { gridColumn: "1 / -1", order: 1 } : null;
  const total = stats.total;
  const major = stats.majorityLine;
  const big = stats.seatsByParty.filter((r) => r.count >= 3);
  const small = stats.seatsByParty.filter((r) => r.count < 3);
  const rows = [
    ...big.map((r) => ({ parties: [r.party], key: r.party, label: r.coop ? `${r.party} (incl. Co-op)` : r.party, colour: partyColour(r.colour, COLORS.inkSoft), count: r.count, pct: r.pct, title: null })),
    ...(small.length ? [{ parties: small.map((r) => r.party), key: "others", label: `${small.length} smaller parties`, colour: COLORS.inkSoft, count: small.reduce((n, r) => n + r.count, 0), pct: (small.reduce((n, r) => n + r.count, 0) / total) * 100, title: small.map((r) => `${r.party} ${r.count}`).join(", ") }] : []),
  ];
  const ticks = [0, 0.25, 0.5, 0.75, 1];
  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: columns, columnGap: 12, marginBottom: 4 }}>
        <span />
        <div style={{ position: "relative", height: 18, ...under }}>
          {ticks.map((t) => (
            <span key={t} style={{ position: "absolute", left: `${t * 100}%`, transform: t === 0 ? "none" : t === 1 ? "translateX(-100%)" : "translateX(-50%)", fontFamily: FONT_BODY, fontSize: 11, color: COLORS.inkSoft, whiteSpace: "nowrap" }}>
              {fmt(Math.round(total * t))}
            </span>
          ))}
        </div>
        <span style={{ fontFamily: FONT_BODY, fontSize: 11.5, fontWeight: 700, color: COLORS.inkSoft, textAlign: "right" }}>seats</span>
        <span style={{ fontFamily: FONT_BODY, fontSize: 11.5, fontWeight: 700, color: COLORS.inkSoft, textAlign: "right" }}>share</span>
      </div>
      {rows.map((r, i) => (
        <div
          key={r.key}
          role="button"
          tabIndex={0}
          className="nclick"
          aria-label={`${r.label}: ${counted(r.count, "seat")}. See the MPs`}
          onClick={(e) => onOpen(r, e)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onOpen(r, e);
            }
          }}
          title={r.title ?? `${r.label}: ${counted(r.count, "seat")}`}
          style={{ display: "grid", gridTemplateColumns: columns, columnGap: 12, rowGap: 4, alignItems: "center", padding: "5px 0" }}
        >
          <div style={{ fontFamily: FONT_BODY, fontSize: 13, color: COLORS.ink, lineHeight: 1.25 }}>{r.label}</div>
          <div style={{ position: "relative", height: 14, background: COLORS.paper, borderRadius: 4, ...under }}>
            {[0.25, 0.75].map((t) => (
              <span key={t} aria-hidden="true" style={{ position: "absolute", left: `${t * 100}%`, top: 0, bottom: 0, borderLeft: `1px solid ${COLORS.hairline}` }} />
            ))}
            <motion.div
              initial={reduce ? false : { width: 0 }}
              whileInView={{ width: `${(r.count / total) * 100}%` }}
              viewport={{ once: true, margin: "-20px" }}
              transition={{ duration: 0.8, delay: Math.min(i, 8) * 0.05, ease: [0.22, 1, 0.36, 1] }}
              style={{ height: "100%", minWidth: 3, background: r.colour, borderRadius: "0 4px 4px 0" }}
            />
            <span aria-hidden="true" style={{ position: "absolute", left: `${(major / total) * 100}%`, top: -5, bottom: -5, borderLeft: `2px dashed ${COLORS.ink}`, opacity: 0.75 }} />
          </div>
          <div style={{ ...numeric, textAlign: "right", fontSize: 17, fontWeight: 700, color: COLORS.ink }}>{fmt(r.count)}</div>
          <div style={{ ...numeric, textAlign: "right", whiteSpace: "nowrap", fontSize: 13.5, fontWeight: 500, color: COLORS.inkSoft }}>{pct1(r.pct)}</div>
        </div>
      ))}
      <div style={{ display: "grid", gridTemplateColumns: columns, columnGap: 12, marginTop: 6 }}>
        {!phone && <span />}
        <div style={{ position: "relative", height: 16, ...under }}>
          <span style={{ position: "absolute", left: `${(major / total) * 100}%`, transform: "translateX(-50%)", fontFamily: FONT_BODY, fontSize: 11, fontWeight: 700, color: COLORS.ink, whiteSpace: "nowrap" }}>{major} = majority</span>
        </div>
        {!phone && <><span /><span /></>}
      </div>
    </div>
  );
}

export function SeatsTable({ stats }) {
  const cell = { padding: "7px 10px", fontFamily: FONT_BODY, fontSize: 12.5, color: COLORS.ink, borderBottom: `1px solid ${COLORS.hairline}`, textAlign: "right" };
  return (
    <div {...scrollRegion("Table of figures")} style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 420 }}>
        <thead>
          <tr>
            {["Party", "MPs", "Share of seats", "Women", "Share women"].map((h, i) => (
              <th key={h} style={{ ...cell, textAlign: i === 0 ? "left" : "right", fontWeight: 700, color: COLORS.inkSoft, fontSize: 11.5 }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {stats.seatsByParty.map((r) => (
            <tr key={r.party}>
              <td style={{ ...cell, textAlign: "left" }}>{r.party}</td>
              <td style={{ ...cell, ...numeric }}>{fmt(r.count)}</td>
              <td style={{ ...cell, ...numeric }}>{pct1(r.pct)}</td>
              <td style={{ ...cell, ...numeric }}>{fmt(r.women)}</td>
              <td style={{ ...cell, ...numeric }}>{pct1(r.womenPct)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ---- Women: one dot per MP ------------------------------------------------
export function WomenWaffle({ women, total }) {
  const columns = 26;
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return (
    <div ref={ref} role="img" aria-label={`${women} of ${total} MPs are women`} style={{ display: "grid", gridTemplateColumns: `repeat(${columns}, 1fr)`, gap: 3.5 }}>
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className={inView ? "waffle-dot" : undefined}
          style={{ aspectRatio: "1", borderRadius: "50%", background: i < women ? COLORS.accent : COLORS.hairline, opacity: inView ? undefined : 0, animationDelay: `${Math.floor(i / columns) * 22}ms` }}
        />
      ))}
    </div>
  );
}

// ---- Intakes: who arrived when, and for which party -----------------------
export function CohortChart({ cohorts, onOpen, note = "Coloured by the party each MP sits for today, not the one they arrived with." }) {
  const reduce = useReducedMotion();
  const totals = new Map();
  cohorts.forEach((c) => c.parties.forEach((p) => totals.set(p.party, (totals.get(p.party) ?? 0) + p.count)));
  const top = [...totals.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([p]) => p);
  const colourOf = new Map();
  cohorts.forEach((c) => c.parties.forEach((p) => colourOf.set(p.party, p.colour)));
  // One intake far bigger than the rest (everyone appointed before a given year) would squash every other bar to a sliver, so a bar more than about two and a half times the next is
  // cut short, marked with a break, and the note says so. Its figure is still printed in full.
  const sorted = cohorts.map((c) => c.count).sort((x, y) => y - x);
  const cut = sorted.length > 1 && sorted[0] > sorted[1] * 2.4;
  const cap = cut ? sorted[1] * 1.35 : Math.max(1, sorted[0] ?? 1);
  const HEIGHT = 200;
  const clipped = cut ? cohorts.filter((c) => c.count > cap) : [];
  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${cohorts.length}, minmax(0, 1fr))`, gap: "0 clamp(3px, 1vw, 9px)", alignItems: "stretch" }}>
        {cohorts.map((c, ci) => {
          const segments = [...top.map((p) => ({ party: p, count: c.parties.find((x) => x.party === p)?.count ?? 0, colour: partyColour(colourOf.get(p), COLORS.inkSoft) })), { party: "Others", count: c.parties.filter((x) => !top.includes(x.party)).reduce((n, x) => n + x.count, 0), colour: COLORS.inkSoft }].filter((s) => s.count > 0);
          const over = c.count > cap;
          return (
            <button type="button" key={c.key} className="nclick" onClick={(e) => onOpen(c, e)} aria-label={`${c.label}: ${counted(c.count, "MP")}. See the MPs`} style={{ display: "grid", gridTemplateRows: "26px auto auto", justifyItems: "center", minWidth: 0, background: "none", border: "none", padding: "4px 0 6px", color: "inherit" }}>
              <div style={{ ...numeric, fontSize: 15, fontWeight: 700, color: COLORS.ink, lineHeight: "26px", whiteSpace: "nowrap" }}>{c.count}</div>
              <div style={{ position: "relative", height: HEIGHT, width: "100%", display: "flex", alignItems: "flex-end", borderRadius: 10, background: "color-mix(in srgb, var(--c-hairline) 38%, transparent)", overflow: "hidden" }}>
                <motion.div
                  initial={reduce ? false : { height: 0 }}
                  whileInView={{ height: `${Math.min(1, c.count / cap) * 100}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.85, delay: ci * 0.06, ease: [0.22, 1, 0.36, 1] }}
                  style={{ position: "relative", width: "100%", display: "flex", flexDirection: "column-reverse", gap: 1.5, borderRadius: "8px 8px 0 0", overflow: "hidden" }}
                >
                  {segments.map((s) => (
                    <div key={s.party} title={`${s.party}: ${s.count}`} style={{ flexGrow: s.count, flexBasis: 0, background: s.colour, minHeight: 2 }} />
                  ))}
                </motion.div>
                {over && <i aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, top: "16%", height: 9, background: `repeating-linear-gradient(135deg, ${COLORS.paperCard} 0 3px, transparent 3px 6px)`, borderTop: `2px solid ${COLORS.paperCard}`, borderBottom: `2px solid ${COLORS.paperCard}` }} />}
              </div>
              <div style={{ fontFamily: FONT_BODY, fontSize: 11, color: COLORS.ink, marginTop: 8, textAlign: "center", lineHeight: 1.25, minHeight: "2.5em", alignSelf: "start" }}>{c.label}</div>
            </button>
          );
        })}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px 18px", marginTop: 16 }}>
        {[...top, "Others"].map((p) => (
          <span key={p} style={{ display: "flex", alignItems: "center", gap: 7, fontFamily: FONT_BODY, fontSize: 12, color: COLORS.inkSoft }}>
            <span style={{ width: 10, height: 10, borderRadius: 3, background: p === "Others" ? COLORS.inkSoft : partyColour(colourOf.get(p), COLORS.inkSoft) }} />
            {p}
          </span>
        ))}
      </div>
      <div style={{ fontFamily: FONT_BODY, fontSize: 11.5, color: COLORS.inkSoft, marginTop: 8 }}>{note}</div>
      {clipped.length > 0 && <div style={{ fontFamily: FONT_BODY, fontSize: 11.5, color: COLORS.inkSoft, marginTop: 4 }}>{clipped.map((c) => `${c.label} (${c.count})`).join(", ")}: the bar is cut short, where marked, so the others can be read.</div>}
    </div>
  );
}

export function Switches({ switchers, onOpen }) {
  if (switchers.transitions.length === 0) return <div style={{ fontFamily: FONT_BODY, fontSize: 13, color: COLORS.inkSoft }}>No party changes recorded among current MPs.</div>;
  const max = Math.max(1, ...switchers.transitions.map((t) => t.count));
  return (
    <div>
      {switchers.transitions.map((t, i) => (
        <button type="button" className="nclick" onClick={(e) => onOpen(t, e)} key={`${t.from}-${t.to}`} title={t.names.join(", ")} style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) 90px", gap: 12, alignItems: "center", padding: "7px 4px", width: "100%", textAlign: "left", background: "none", color: "inherit", border: "none", borderRadius: 0, borderTop: i === 0 ? "none" : `1px solid ${COLORS.hairline}` }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontFamily: FONT_BODY, fontSize: 13.5, color: COLORS.ink }}>
              <strong>{t.from}</strong> <span style={{ color: COLORS.inkSoft }}>to</span> <strong>{t.to}</strong>
            </div>
            <div style={{ fontFamily: FONT_BODY, fontSize: 11.5, color: COLORS.inkSoft, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.names.slice(0, 4).join(", ")}{t.names.length > 4 ? ` and ${t.names.length - 4} more` : ""}</div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ flex: 1, height: 7, background: COLORS.paper, borderRadius: 4 }}>
              <motion.div initial={{ width: 0 }} whileInView={{ width: `${(t.count / max) * 100}%` }} viewport={{ once: true }} transition={{ duration: 0.7, delay: i * 0.06 }} style={{ height: "100%", background: "#E0367A", borderRadius: "0 4px 4px 0" }} />
            </div>
            <span style={{ ...numeric, fontSize: 15, fontWeight: 700, color: COLORS.ink }}>{t.count}</span>
          </div>
        </button>
      ))}
    </div>
  );
}

