import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { holdPlace } from "../lib/holdPlace";
import { supabase } from "../supabaseClient";
import { COLORS, FONT_DISPLAY, FONT_BODY, PAGE_PADDING, readable, solid } from "../theme";
import { PageHeader } from "./shared";
import { LoadFailedNote } from "./LoadFailedNote";
import { GlossaryTerm } from "./GlossaryTerm";
import { counted, partyColour, stripHtml, formatDate } from "../lib/format";
import { isScrolling } from "../lib/scrollState";
import { IconCommittee } from "./icons";
import { CommitteeIcon } from "./committeeIcon";
import { committeeColour, committeesBySubject } from "../lib/committeeColour";
import CountUp from "./CountUp";
import Loading from "./Loading";
import { fetchAllRows } from "../lib/supabasePagination";
import { navigate } from "../lib/route";
import Portrait from "./Portrait";
import "../committeecards.css";
import "../committees.css";
import { usePhone } from "../lib/usePhone";

const HOUSE_FILTERS = ["All", "Commons", "Lords", "Joint"];

// The same green/red the bill-stage diagram already uses for the two
// Houses — real chamber colours (Commons benches are green, Lords' are
// red), not an arbitrary pair, so it means the same thing wherever it
// shows up on the site. Joint committees get the sitewide accent instead
// of a blend of the two, since "joint" isn't a colour between green and
// red, it's a genuinely different category.
const HOUSE_COLOR = { Commons: COLORS.commonsGreen, Lords: COLORS.garnet, Joint: COLORS.accent };

// Committee members carry Parliament's own member number. A peer's profile here is filed under that number; an MP's is filed under the site's own number, so the table that joins the two is
// read once (about 650 short rows) the first time a committee is opened.
let mpIdsPromise = null;
function useMpIds() {
  const [ids, setIds] = useState(null);
  useEffect(() => {
    let off = false;
    mpIdsPromise ??= fetchAllRows(() => supabase.from("politicians").select("id, parliament_member_id"))
      .then((rows) => Object.fromEntries(rows.map((r) => [r.parliament_member_id, r.id])))
      .catch(() => { mpIdsPromise = null; return {}; });
    mpIdsPromise.then((m) => { if (!off) setIds(m); });
    return () => { off = true; };
  }, []);
  return ids;
}

function MemberChip({ member, showHouse, mpIds }) {
  const color = partyColour(member.party_colour, COLORS.inkSoft);
  const houseColor = HOUSE_COLOR[member.house];
  const pmid = member.parliament_member_id;
  const peer = member.house === "Lords";
  const profile = !pmid ? null : peer ? `#/lords/${pmid}` : mpIds?.[pmid] ? `#/mp/${mpIds[pmid]}` : null;
  const inner = (
    <>
      <Portrait name={member.name} photo={pmid ? `https://members-api.parliament.uk/api/Members/${pmid}/Thumbnail` : null} colour={color} size={26} className="cm-chip-face" />
      <span style={{ color: COLORS.ink, fontWeight: member.is_chair ? 700 : 400 }}>
        {member.name}{member.is_chair ? " (Chair)" : ""}
      </span>
      {showHouse && houseColor && (
        <span style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.03em", color: readable(houseColor) }}>
          {member.house}
        </span>
      )}
    </>
  );
  const style = {
    display: "inline-flex", alignItems: "center", gap: 8, fontFamily: FONT_BODY, fontSize: 12.5, textAlign: "left",
    padding: "4px 12px 4px 5px", borderRadius: 999, background: COLORS.paper,
    border: `1px solid ${showHouse && houseColor ? `${houseColor}55` : COLORS.hairline}`,
  };
  return profile ? (
    <button type="button" className="cm-chip-link" style={{ ...style, cursor: "pointer", minHeight: 36 }} onClick={() => navigate(profile)} aria-label={`${member.name}${member.is_chair ? ", chair" : ""}, ${member.party ?? ""}. Open their profile.`}>{inner}</button>
  ) : <span style={style}>{inner}</span>;
}

function InquiryRow({ inquiry }) {
  return (
    <a
      href={inquiry.url}
      target="_blank"
      rel="noreferrer"
      style={{ display: "block", padding: "10px 0", borderTop: `1px solid ${COLORS.hairline}`, textDecoration: "none" }}
    >
      <div style={{ fontFamily: FONT_BODY, fontSize: 13.5, fontWeight: 600, color: COLORS.ink, marginBottom: 2 }}>
        {inquiry.title} ↗
      </div>
      <div style={{ fontFamily: FONT_BODY, fontSize: 11.5, color: COLORS.inkSoft }}>
        Opened {formatDate(inquiry.open_date)}
        {inquiry.close_date ? ` · Closes ${formatDate(inquiry.close_date)}` : ""}
      </div>
    </a>
  );
}

// Who holds the places, as one bar split by party. The names and counts are read out to a screen reader and shown on hover; opening the committee lists every member.
function PartyBar({ members }) {
  const parties = useMemo(() => {
    const groups = new Map();
    for (const m of members ?? []) {
      const key = m.party || "Other";
      if (!groups.has(key)) groups.set(key, { name: key, count: 0, color: partyColour(m.party_colour, COLORS.inkSoft) });
      groups.get(key).count += 1;
    }
    return [...groups.values()].sort((x, y) => y.count - x.count || x.name.localeCompare(y.name));
  }, [members]);
  if (!parties.length) return <span className="cm-bar2" data-empty="1" aria-hidden="true" />;
  return (
    <span className="cm-bar2" role="img" aria-label={`By party: ${parties.map((p) => `${p.name} ${p.count}`).join(", ")}`}>
      {parties.map((p) => <i key={p.name} style={{ flexGrow: p.count, background: p.color }} title={`${p.name}: ${p.count}`} />)}
    </span>
  );
}


// The four headline figures as one clean band, divided by thin lines, instead of four separate coloured boxes.
const ledIcon = (d) => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>;
const IconSearch = () => ledIcon(<><circle cx="11" cy="11" r="6.5" /><path d="m16 16 5 5" /></>);
const IconSplitHouses = () => ledIcon(<><rect x="3" y="5" width="8" height="14" rx="2" /><rect x="13" y="5" width="8" height="14" rx="2" /></>);

function Ledger({ items }) {
  return (
    <div className="cm-ledger">
      {items.map((it, i) => (
        <div key={it.label} style={{ "--lc": it.color, "--i": i }}>
          <span className="cm-led-icon" aria-hidden="true">{it.icon}</span>
          <b>{typeof it.value === "number" ? <CountUp value={it.value} format={(n) => Math.round(n).toLocaleString("en-GB")} duration={1.1} /> : it.value}</b>
          <span className="cm-led-label">{it.label}</span>
          {it.split ? (
            <span className="cm-led-bar cm-led-split" role="img" aria-label={it.splitLabel}>
              {it.split.map((p) => <i key={p.label} style={{ flexGrow: p.value, background: p.color }} title={`${p.label}: ${p.value}`} />)}
            </span>
          ) : <span className="cm-led-bar" aria-hidden="true"><i style={{ background: it.color }} /></span>}
        </div>
      ))}
    </div>
  );
}

// A ring of every committee place, in party colours: who actually holds the scrutiny seats.
function PartyRing({ parties, total }) {
  const R = 62;
  const C = 2 * Math.PI * R;
  const [hover, setHover] = useState(null);
  const top = parties.slice(0, 7);
  const rest = parties.slice(7).reduce((n, p) => n + p.count, 0);
  const list = rest ? [...top, { name: "Other parties", count: rest, color: COLORS.inkSoft }] : top;
  // Where each segment starts around the ring.
  const starts = list.map((_, i) => list.slice(0, i).reduce((n, p) => n + (p.count / total) * C, 0));
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center", justifyContent: "center" }}>
      <svg viewBox="0 0 160 160" width="150" height="150" role="img" aria-label="Share of committee places by party" style={{ flex: "0 0 auto", maxWidth: "100%" }}>
        <circle cx="80" cy="80" r={R} fill="none" stroke={COLORS.hairline} strokeWidth="24" opacity="0.5" />
        <g transform="rotate(-90 80 80)">
          {list.map((p, i) => {
            const len = (p.count / total) * C;
            return (
              <circle
                key={p.name} className="cm-seg" cx="80" cy="80" r={R} fill="none" stroke={p.color} strokeWidth="24"
                style={{ "--C": C, "--len": Math.max(0, len - 1.5), "--rest": C - Math.max(0, len - 1.5), "--i": i, strokeDashoffset: -starts[i], opacity: hover && hover !== p.name ? 0.25 : 1, transition: "opacity 0.15s" }}
              />
            );
          })}
        </g>
        <text x="80" y="78" textAnchor="middle" fontFamily={FONT_DISPLAY} fontSize="26" fontWeight="700" fill={COLORS.ink}>{total}</text>
        <text x="80" y="96" textAnchor="middle" fontFamily={FONT_BODY} fontSize="10.5" fill={COLORS.inkSoft}>places</text>
      </svg>
      <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 2, flex: "1 1 190px", minWidth: 0 }}>
        {list.map((p) => (
          <li key={p.name}
            onPointerEnter={(e) => { if (e.pointerType !== "touch" && !isScrolling()) setHover(p.name); }} onPointerLeave={() => setHover(null)}
            style={{ display: "flex", alignItems: "center", gap: 8, fontFamily: FONT_BODY, fontSize: 12.5, color: COLORS.ink, padding: "3px 0", opacity: hover && hover !== p.name ? 0.45 : 1 }}>
            <span style={{ width: 10, height: 10, borderRadius: "50%", background: p.color, flexShrink: 0 }} />
            <span style={{ flex: 1, minWidth: 0 }}>{p.name}</span>
            <strong style={{ fontVariantNumeric: "tabular-nums" }}>{p.count}</strong>
            <span style={{ color: COLORS.inkSoft, width: 34, textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{Math.round((p.count / total) * 100)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// Horizontal bars that grow in when the page loads. Pressing one searches for that committee.
function BarList({ items, color, unit, onPick }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 7 }}>
      {items.map((it, i) => (
        <li key={it.id}>
          <button type="button" onClick={() => onPick(it.name)} style={{ display: "block", width: "100%", textAlign: "left", background: "none", border: "none", padding: 0, cursor: "pointer", font: "inherit" }}>
            <span style={{ display: "flex", justifyContent: "space-between", gap: 8, fontFamily: FONT_BODY, fontSize: 12.5, color: COLORS.ink, marginBottom: 3 }}>
              <span style={{ minWidth: 0, overflowWrap: "anywhere", fontWeight: 800 }}>{it.name}</span>
              <strong style={{ flexShrink: 0, fontVariantNumeric: "tabular-nums" }}>{it.value} <span style={{ fontWeight: 400, color: COLORS.inkSoft }}>{unit}</span></strong>
            </span>
            <span aria-hidden="true" style={{ display: "block", height: 9, borderRadius: 5, background: `${color}1c`, overflow: "hidden" }}>
              <span className="cm-bar" style={{ "--i": i, display: "block", height: "100%", width: `${(it.value / max) * 100}%`, borderRadius: 5, background: `color-mix(in srgb, ${color} 7%, ${color})` }} />
            </span>
          </button>
        </li>
      ))}
    </ol>
  );
}

function Panel({ title, note, children }) {
  return (
    <section style={{ background: COLORS.paperCard, border: `1px solid ${COLORS.hairline}`, borderRadius: 16, padding: "16px 18px", minWidth: 0 }}>
      <h2 style={{ fontFamily: FONT_DISPLAY, fontSize: 17, color: COLORS.ink, margin: 0 }}>{title}</h2>
      {note && <p style={{ fontFamily: FONT_BODY, fontSize: 12, color: COLORS.inkSoft, margin: "3px 0 12px" }}>{note}</p>}
      {!note && <div style={{ height: 12 }} />}
      {children}
    </section>
  );
}

// The details of the open committee: members and open inquiries. They open as a panel under the row the card is in, growing downward, so no card moves
// sideways or changes size. The panel is drawn closed, opens on the next frame, and is taken away again once it has closed.
function CommitteeDetails({ committee, open, onGone }) {
  const colour = committeeColour(committee.name);
  // Parliament's own description often ends with its social media links and newsletter, which are not about the committee.
  const purpose = stripHtml(committee.purpose)?.split(/\s*(?:Follow (?:us|the Committee) on|Follow @|You can follow|Subscribe to the)\b/i)[0].trim();
  const n = committee.members?.length ?? 0;
  const q = committee.inquiries?.length ?? 0;
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => requestAnimationFrame(() => setMounted(true)));
    return () => cancelAnimationFrame(frame);
  }, []);
  useEffect(() => {
    if (open) return undefined;
    const timer = setTimeout(onGone, 360);
    return () => clearTimeout(timer);
  }, [open, onGone]);
  const shown = open && mounted;
  const mpIds = useMpIds();
  return (
    <div id={`cm-detail-${committee.id}`} className="cm-detail" data-open={shown ? "true" : "false"} inert={!shown} role="region" aria-label={`${committee.name}: members and inquiries`}>
      <div className="cm-detail-in">
        <div style={{ border: `1px solid ${colour}`, borderRadius: 16, background: `color-mix(in srgb, ${colour} 5%, ${COLORS.paperCard})`, boxShadow: `var(--shadow-1), inset 0 4px 0 ${colour}`, padding: "20px 20px 18px" }}>
          <div style={{ fontFamily: FONT_DISPLAY, fontSize: 17, fontWeight: 800, color: COLORS.ink, marginBottom: 14, lineHeight: 1.25 }}>{committee.name}</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 340px), 1fr))", gap: "16px 28px" }}>
          <div style={{ minWidth: 0 }}>
            {purpose && <div style={{ fontFamily: FONT_BODY, fontSize: 13.5, color: COLORS.ink, lineHeight: 1.6, marginBottom: 14 }}>{purpose}</div>}
            <div style={{ fontFamily: FONT_BODY, fontWeight: 700, fontSize: 13.5, color: COLORS.ink, marginBottom: 8 }}>Members ({n})</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {(committee.members ?? []).map((m, i) => <MemberChip key={i} member={m} showHouse={committee.house === "Joint"} mpIds={mpIds} />)}
            </div>
          </div>
          {q > 0 && (
            <div style={{ minWidth: 0 }}>
              <div style={{ fontFamily: FONT_BODY, fontWeight: 700, fontSize: 13.5, color: COLORS.ink, marginBottom: 4 }}>Open inquiries</div>
              {committee.inquiries.map((inq, i) => <InquiryRow key={i} inquiry={inq} />)}
            </div>
          )}
        </div>
        </div>
      </div>
    </div>
  );
}

function CommitteeCard({ committee, open, onToggle, index = 0 }) {
  const chair = committee.members?.find((m) => m.is_chair);
  const houseColor = HOUSE_COLOR[committee.house] ?? COLORS.inkSoft;
  const n = committee.members?.length ?? 0;
  const q = committee.inquiries?.length ?? 0;
  const pmid = chair?.parliament_member_id;

  return (
    <div className="cm-card" data-open={open ? "1" : "0"} style={{ "--i": index, "--hc": committeeColour(committee.name), "--house": solid(houseColor) }}>
      <button onClick={(e) => { holdPlace(e.currentTarget); onToggle(); }} aria-expanded={open} aria-controls={`cm-detail-${committee.id}`} className="cm-card-btn">
        <span className="cm-head">
          <span className="cm-ico" aria-hidden="true"><CommitteeIcon name={committee.name} size={28} /></span>
          <span className="cm-title">
            <span className="cm-name">{committee.name}</span>
            <span className="cm-house"><i aria-hidden="true" />{committee.house}</span>
          </span>
        </span>
        <span className="cm-chair">
          {committee.chair_name ? (
            <>
              <Portrait name={committee.chair_name} photo={pmid ? `https://members-api.parliament.uk/api/Members/${pmid}/Thumbnail` : null} colour={partyColour(committee.chair_party_colour, COLORS.inkSoft)} size={38} className="cm-face" />
              <span className="cm-chair-text"><small>Chair</small><strong>{committee.chair_name}</strong></span>
            </>
          ) : <span className="cm-chair-text"><small>Chair</small><strong>Not currently listed</strong></span>}
        </span>
        <PartyBar members={committee.members} />
        <span className="cm-foot">
          <span>{n > 0 ? counted(n, "member") : "No members listed"}</span>
          {q > 0 && <span className="cm-inq">{q} open {q === 1 ? "inquiry" : "inquiries"}</span>}
          <svg className="cm-chev" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
        </span>
      </button>
    </div>
  );
}

const SORTS = [
  { id: "subject", label: "Subject", fn: (a, b) => a.name.localeCompare(b.name) },
  { id: "name", label: "A to Z", fn: (a, b) => a.name.localeCompare(b.name) },
  { id: "members", label: "Most members", fn: (a, b) => (b.members?.length ?? 0) - (a.members?.length ?? 0) || a.name.localeCompare(b.name) },
  { id: "inquiries", label: "Most open inquiries", fn: (a, b) => (b.inquiries?.length ?? 0) - (a.inquiries?.length ?? 0) || a.name.localeCompare(b.name) },
];

export default function Committees() {
  const phone = usePhone();
  const [committees, setCommittees] = useState(null);
  const [failed, setFailed] = useState(false);
  const [houseFilter, setHouseFilter] = useState("All");
  const [sortId, setSortId] = useState("subject");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState(null);
  // The committees whose details panel is on the page: the open one, and one that is still closing.
  const [panelIds, setPanelIds] = useState([]);
  const gridRef = useRef(null);
  const listRef = useRef(null);
  const [columns, setColumns] = useState(1);
  useEffect(() => {
    const grid = listRef.current?.querySelector(".cm-grid");
    gridRef.current = grid;
    if (!grid || typeof ResizeObserver === "undefined") return undefined;
    const measure = () => setColumns(Math.max(1, getComputedStyle(grid).gridTemplateColumns.split(" ").filter(Boolean).length));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(grid);
    return () => ro.disconnect();
  }, [committees, sortId, houseFilter, query]);
  const toggleCommittee = (id) => {
    if (openId === id) { setOpenId(null); return; }
    setPanelIds((ids) => (ids.includes(id) ? ids : [...ids, id]));
    setOpenId(id);
  };
  const dropPanel = useCallback((id) => setPanelIds((ids) => ids.filter((x) => x !== id)), []);

  useEffect(() => {
    supabase.from("committees").select("*").order("name", { ascending: true }).then(({ data, error }) => {
      setFailed(Boolean(error));
      setCommittees(data ?? []);
    });
  }, []);

  const counts = useMemo(() => {
    const out = { All: committees?.length ?? 0, inquiries: 0 };
    for (const c of committees ?? []) {
      out[c.house] = (out[c.house] ?? 0) + 1;
      out.inquiries += c.inquiries?.length ?? 0;
    }
    return out;
  }, [committees]);

  // Whole-page figures for the diagrams: every committee place by party, and the busiest committees.
  const overall = useMemo(() => {
    const byParty = new Map();
    let total = 0;
    for (const c of committees ?? []) {
      for (const m of c.members ?? []) {
        const name = m.party || "Other";
        if (!byParty.has(name)) byParty.set(name, { name, count: 0, color: partyColour(m.party_colour, COLORS.inkSoft) });
        byParty.get(name).count += 1;
        total += 1;
      }
    }
    const top = (key) => [...(committees ?? [])].map((c) => ({ id: c.id, name: c.name, value: key(c) })).filter((x) => x.value > 0).sort((a, b) => b.value - a.value).slice(0, 7);
    return { parties: [...byParty.values()].sort((a, b) => b.count - a.count), total, inquiries: top((c) => c.inquiries?.length ?? 0), biggest: top((c) => c.members?.length ?? 0) };
  }, [committees]);

  const q = query.trim().toLowerCase();
  const filtered = useMemo(() => {
    if (!committees) return [];
    return committees
      .filter((c) => houseFilter === "All" || c.house === houseFilter)
      .filter((c) => !q || c.name.toLowerCase().includes(q) || String(c.chair_name ?? "").toLowerCase().includes(q))
      .sort(SORTS.find((x) => x.id === sortId).fn);
  }, [committees, houseFilter, q, sortId]);

  return (
    <div style={{ maxWidth: 1240, margin: "0 auto", padding: PAGE_PADDING }}>
      <PageHeader
        icon={IconCommittee}
        kicker="Select Committees"
        title="Who's scrutinising the government"
        maxWidth={900}
        subtitle={
          <>
            <GlossaryTerm term="Select Committee">Select committees</GlossaryTerm> are cross-party groups of MPs and
            peers who question ministers, gather evidence and publish reports on how well government departments are
            doing. Their work is separate from, and often more detailed than, what is debated on the floor of the
            Commons or Lords.
          </>
        }
      />

      {committees === null && (
        <Loading />
      )}

      {committees !== null && failed && (
        <div style={{ marginTop: 24 }}>
          <LoadFailedNote item="the committee list" />
        </div>
      )}

      {committees !== null && !failed && committees.length === 0 && (
        <div style={{ fontFamily: FONT_BODY, fontSize: 13.5, color: COLORS.inkSoft, marginTop: 24 }}>
          No committee data available yet.
        </div>
      )}

      {committees !== null && committees.length > 0 && (
        <>
          <Ledger items={[
            { value: counts.All, label: "committees watching the government", color: COLORS.accent, icon: <IconCommittee size={20} /> },
            { value: counts.inquiries, label: "open inquiries right now", color: "#E07A1F", icon: <IconSearch /> },
            { value: `${counts.Commons ?? 0} / ${counts.Lords ?? 0}`, label: "Commons and Lords committees", color: HOUSE_COLOR.Lords, icon: <IconSplitHouses />, splitLabel: `${counts.Commons ?? 0} Commons, ${counts.Lords ?? 0} Lords, ${counts.Joint ?? 0} joint`,
              split: [{ label: "Commons", value: counts.Commons ?? 0, color: HOUSE_COLOR.Commons }, { label: "Lords", value: counts.Lords ?? 0, color: HOUSE_COLOR.Lords }, { label: "Joint", value: counts.Joint ?? 0, color: COLORS.inkSoft }].filter((p) => p.value > 0) },
          ]} />

          <div className="box-row" style={{ "--n": 3, "--min": "300px", "--gap": "14px", marginTop: 14 }}>
            <Panel title="Who holds the seats" note="Every committee place, by party">
              <PartyRing parties={overall.parties} total={overall.total} />
            </Panel>
            <Panel title="Busiest committees" note="Most open inquiries. Press one to find it.">
              <BarList items={overall.inquiries} color="#E07A1F" unit="inquiries" onPick={(name) => { setQuery(name); setOpenId(null); }} />
            </Panel>
            <Panel title="Biggest committees" note="Most members. Press one to find it.">
              <BarList items={overall.biggest} color={HOUSE_COLOR.Commons} unit="members" onPick={(name) => { setQuery(name); setOpenId(null); }} />
            </Panel>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "10px 16px", marginTop: 22, marginBottom: 18 }}>
            <div role="radiogroup" aria-label="House" style={{ display: "inline-flex", flexWrap: "wrap", gap: 8 }}>
              {HOUSE_FILTERS.map((h) => {
                const c = HOUSE_COLOR[h] ?? COLORS.accent;
                const active = houseFilter === h;
                return (
                  <button
                    key={h} role="radio" aria-checked={active} onClick={() => setHouseFilter(h)}
                    style={{ fontFamily: FONT_BODY, fontSize: 12.5, fontWeight: 600, padding: "7px 14px", borderRadius: 999, minHeight: 36, border: `1px solid ${active ? c : COLORS.hairline}`, background: active ? solid(c) : "transparent", color: active ? "#fff" : COLORS.inkSoft, cursor: "pointer" }}
                  >
                    {h} <span style={{ opacity: 0.9 }}>{counts[h] ?? 0}</span>
                  </button>
                );
              })}
            </div>
            <input
              type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by committee or chair" aria-label="Search committees"
              style={{ flex: "1 1 220px", maxWidth: 360, boxSizing: "border-box", padding: "9px 14px", fontFamily: FONT_BODY, fontSize: 14, border: `1px solid ${COLORS.hairline}`, borderRadius: 10, background: COLORS.paperCard, color: COLORS.ink }}
            />
            <label style={{ display: "inline-flex", alignItems: "center", gap: 8, fontFamily: FONT_BODY, fontSize: 12.5, color: COLORS.inkSoft }}>
              Sort
              <select value={sortId} onChange={(e) => setSortId(e.target.value)} style={{ fontFamily: FONT_BODY, fontSize: 14, padding: "8px 10px", borderRadius: 10, border: `1px solid ${COLORS.hairline}`, background: COLORS.paperCard, color: COLORS.ink }}>
                {SORTS.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}
              </select>
            </label>
          </div>

          {filtered.length === 0 && <div style={{ fontFamily: FONT_BODY, fontSize: 13.5, color: COLORS.inkSoft }}>No committee matches that.</div>}
          <div ref={listRef} className="cm-list">
            {(sortId === "subject" ? committeesBySubject(filtered) : [{ key: "all", items: filtered }]).map((group) => (
              <section key={group.key} style={{ "--hc": group.colour }}>
                {group.label && <h2 className="cm-group"><i aria-hidden="true" />{group.label}<span>{counted(group.items.length, "committee")}</span></h2>}
                <div data-no-balance="" className="cm-grid">
                  {group.items.flatMap((c, i) => {
                    const out = [<CommitteeCard key={c.id} index={i} committee={c} open={openId === c.id} onToggle={() => toggleCommittee(c.id)} />];
                    // A committee's details sit under the last card of the row it is in.
                    const rowEnd = (at) => Math.min(group.items.length - 1, (Math.floor(at / columns) + 1) * columns - 1);
                    group.items.forEach((d, at) => {
                      if (rowEnd(at) === i && at <= i && panelIds.includes(d.id)) out.push(<CommitteeDetails key={`detail-${d.id}`} committee={d} open={openId === d.id} onGone={() => dropPanel(d.id)} />);
                    });
                    return out;
                  })}
                </div>
              </section>
            ))}
          </div>
          <p style={{ fontFamily: FONT_BODY, fontSize: 12, color: COLORS.inkSoft, marginTop: 18, lineHeight: 1.55 }}>
            The coloured bar on each committee shows which parties hold its places. {phone ? "Open a committee to see who is on it." : "Press a committee to see who is on it."}
          </p>
        </>
      )}
    </div>
  );
}
