import { useState, useEffect, useMemo, useRef } from "react";
import { m as motion } from "motion/react";
import { supabase } from "../supabaseClient";
import { MP_LIST_COLUMNS } from "../lib/mpRows";
import { COLORS, FONT_DISPLAY, FONT_BODY, FONT_MONO, PAGE_PADDING, readable } from "../theme";
import { stripHtml, formatDate, partyColour } from "../lib/format";
import { categoriseBill } from "../lib/bills";
import { PageHeader } from "./shared";
import { LoadFailedNote } from "./LoadFailedNote";
import { GlossaryTerm } from "./GlossaryTerm";
import VoteHistory from "./VoteHistory";
import { commonsLine, kindNote, outcome } from "../lib/voteLines";
import { BillJourney } from "./BillJourney";

import { withScrollPreserved } from "../lib/preserveScroll";
import { IconVote, IconBills, IconHealth, IconDefence, IconCoin, IconTransport, IconBolt, IconGavel, IconLeaf, IconMortarboard, IconPension, IconHouse, IconGlobe, IconBroadcast, IconParliament } from "./icons";

// Each bill category has its own picture, so the list can be read at a glance as well as by colour.
const BILL_ICONS = {
  Health: IconHealth, Defence: IconDefence, "Economy & Finance": IconCoin, Transport: IconTransport, "Science & Tech": IconBolt,
  "Justice & Home Affairs": IconGavel, "Environment & Energy": IconLeaf, Education: IconMortarboard, "Work & Pensions": IconPension,
  "Housing & Communities": IconHouse, "Foreign Affairs": IconGlobe, "Culture & Media": IconBroadcast, "Politics & Government": IconParliament, General: IconBills,
};
function CategoryIcon({ label, size }) {
  const Icon = BILL_ICONS[label] ?? IconBills;
  return <Icon size={size} />;
}
import Loading from "./Loading";
import { plainPoints, plainSentence } from "../lib/billPlain";
import { explainStage, whoItAffects } from "../lib/billExplain";
import { billLine } from "../lib/billLine";
import VoteExplained from "./VoteExplained";
import ExpandGrid from "./ExpandGrid";
import BillStages from "./BillStages";
import ShareButton from "./ShareButton";
import FollowBillButton from "./FollowBillButton";
import DownloadCsvButton from "./DownloadCsvButton";
import { pageShareSpec } from "../lib/shareSpecs";
import { glide } from "../lib/scrollBehavior";
import { END_LABEL, END_SENTENCE, billEnd, stageText, stillListed } from "../lib/billStatus";
import AiNote from "./AiNote";
import { useDataFile } from "../lib/useDataFile";
import { shareholdings } from "../lib/dataFiles";
import { expand, holdingsOf } from "../lib/holdingsView";
import { memberAreas } from "../lib/interestFlags";
import { uniqueEntries } from "../lib/registerRows";
import { markEntries } from "../lib/registerDetails";
import FaceImg from "./FaceImg";

// A division (Commons vote) is stored per-MP with no bill_id — divisions and
// bills come from two separate parliamentary data sources with no shared
// key. The Commons naming convention usually puts a bill's short title at
// the start of any division on it ("Finance Bill: Third Reading", "Finance
// Bill: New Clause 4"), so a prefix match on the title is a reasonably
// reliable — if imperfect — way to find votes related to a bill. We say so
// explicitly in the UI rather than presenting it as guaranteed complete.
//
// The full per-MP breakdown for every matched division is fetched as soon as
// the bill card opens (in parallel, one query per division) rather than
// gated behind a second click — a bill with two or three divisions is a
// handful of queries, not hundreds.
function BillEntry({ bill, open, toggle, panelId }) {
  const end = billEnd(bill);
  const category = categoriseBill(bill);
  const hand = billLine(bill);
  const oneLine = hand ?? plainSentence(bill.long_title);

  return (
    <motion.div
      whileHover={{ borderColor: category.color }}
      transition={{ duration: 0.15 }}
      style={{
        minWidth: 0,
        // Cards in a row are the same height, with the text in each centred in it.
        display: "flex", flexDirection: "column",
        background: COLORS.paperCard,
        border: `1px solid ${open ? category.color : COLORS.hairline}`,
        boxShadow: open ? `0 0 0 3px ${category.color}33` : undefined,
        borderRadius: 14,
        overflow: "hidden",
      }}
    >
      <button onClick={toggle} aria-expanded={open} aria-controls={panelId} style={{ display: "flex", alignItems: "center", gap: 14, width: "100%", flex: "1 0 auto", background: "none", border: "none", padding: 16, cursor: "pointer", textAlign: "left" }}>
        <div
          style={{
            width: 40, height: 40, borderRadius: 10, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
            background: `linear-gradient(145deg, ${category.color}30, ${category.color}14)`, color: readable(category.color),
            boxShadow: `inset 0 0 0 1px ${category.color}30`,
          }}
        >
          <CategoryIcon label={category.label} size={21} />
        </div>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ fontFamily: FONT_BODY, fontSize: 15.5, fontWeight: 600, color: COLORS.ink, marginBottom: oneLine ? 3 : 5, lineHeight: 1.35 }}>{bill.short_title}</div>
          {oneLine && (
            <div style={{ fontFamily: FONT_BODY, fontSize: 13, color: COLORS.inkSoft, lineHeight: 1.45, marginBottom: 6, ...(hand ? null : { display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }) }}>{oneLine}</div>
          )}
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <CategoryPill label={category.label} color={category.color} />
            <span style={{ fontFamily: FONT_BODY, fontSize: 12, color: COLORS.inkSoft }}>{end === "withdrawn" || end === "fell" ? bill.current_house : `${bill.current_stage ?? "Unknown stage"} · ${bill.current_house}`}</span>
            {end && <StatusPill label={END_LABEL[end]} color={end === "act" ? "#2F6F4E" : end === "defeated" ? "#9C3B3B" : "#6B6558"} />}
            {bill.next_sitting_date && (
              <>
                <Dot />
                <span style={{ fontFamily: FONT_BODY, fontSize: 12, color: COLORS.inkSoft }}>Next sitting {formatDate(bill.next_sitting_date)}</span>
              </>
            )}
          </div>
        </div>
        <span style={{ flexShrink: 0, fontFamily: FONT_MONO, fontSize: 13, color: COLORS.inkSoft }}>{open ? "▾" : "▸"}</span>
      </button>
    </motion.div>
  );
}

// What opens under the row of bill cards when one is pressed: what the bill does in plain English, where it has got to, who sponsors it and the Commons votes matched to it.
function BillDetails({ bill, politicians, scrollIntoView }) {
  const [divisions, setDivisions] = useState(null);
  const category = categoriseBill(bill);
  const ref = useRef(null);
  const hand = billLine(bill);
  const stageNote = explainStage(bill.current_stage, { isAct: bill.is_act, isDefeated: bill.is_defeated });
  const plain = useMemo(() => plainPoints(bill.long_title), [bill.long_title]);

  async function loadDivisions() {
    const titleMatch = (bill.short_title ?? "").trim();
    if (!titleMatch) { setDivisions([]); return; }
    const { data } = await supabase
      .from("voting_records")
      .select("division_id, title, date, aye_count, no_count")
      .ilike("title", `${titleMatch}%`);
    const byDivision = new Map();
    for (const row of data ?? []) {
      if (!byDivision.has(row.division_id)) byDivision.set(row.division_id, row);
    }
    const list = [...byDivision.values()].sort((a, b) => new Date(b.date) - new Date(a.date));
    setDivisions(list);

    const breakdowns = await Promise.all(
      list.map(async (d) => {
        const { data: rows } = await supabase
          .from("voting_records")
          .select("politician_id, voted_aye, politicians(name, party, party_colour)")
          .eq("division_id", d.division_id);
        const votedIds = new Set((rows ?? []).map((r) => r.politician_id));
        const ayes = (rows ?? []).filter((r) => r.voted_aye).map((r) => r.politicians).filter(Boolean);
        const noes = (rows ?? []).filter((r) => !r.voted_aye).map((r) => r.politicians).filter(Boolean);
        const didNotVote = politicians.filter((p) => !votedIds.has(p.id));
        return [d.division_id, { ayes, noes, didNotVote }];
      })
    );
    setDivisions((current) =>
      (current ?? []).map((d) => ({ ...d, breakdown: Object.fromEntries(breakdowns)[d.division_id] }))
    );
  }

  useEffect(() => {
    // loadDivisions can set state synchronously on its very first line (the "no title to match on" guard), before any await. The microtask hop defers even that branch
    // to after this render has committed.
    Promise.resolve().then(loadDivisions);
    if (!scrollIntoView) return undefined;
    // Arriving from a bill clicked elsewhere (the homepage list): open straight to that bill and bring it into view.
    const timer = setTimeout(() => ref.current?.scrollIntoView({ behavior: glide(), block: "center" }), 400);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={ref} style={{ border: `1px solid ${category.color}`, borderRadius: 14, background: COLORS.paperCard, boxShadow: `inset 0 4px 0 ${category.color}`, scrollMarginTop: 20 }}>
      <h3 style={{ margin: 0, fontFamily: FONT_DISPLAY, fontSize: "clamp(21px, 2.6vw, 26px)", fontWeight: 700, color: COLORS.ink, padding: "24px 20px 0", lineHeight: 1.2, letterSpacing: "-0.01em", textWrap: "balance" }}>{bill.short_title}</h3>
    <div style={{ padding: "0 20px 20px 20px" }}>
      <div style={{ paddingTop: 16 }}>
        {(plain || bill.long_title) && (
          <div style={{ marginBottom: 12, padding: "12px 14px", borderRadius: 12, background: `${category.color}0d`, borderLeft: `4px solid ${category.color}` }}>
            <FieldLabel>What it does, in plain English</FieldLabel>
            {hand && <div style={{ fontFamily: FONT_BODY, fontSize: 14, color: COLORS.ink, lineHeight: 1.6 }}>{hand}</div>}
            {!hand && plain.length > 0 && (
              <ul style={{ margin: 0, paddingLeft: 18, display: "flex", flexDirection: "column", gap: 4 }}>
                {plain.slice(0, 6).map((pt, i) => (
                  <li key={i} style={{ fontFamily: FONT_BODY, fontSize: 14, color: COLORS.ink, lineHeight: 1.55 }}>{pt}</li>
                ))}
                {plain.length > 6 && <li style={{ fontFamily: FONT_BODY, fontSize: 13, color: COLORS.inkSoft, listStyle: "none", marginLeft: -18 }}>and {plain.length - 6} more points. See the official wording below.</li>}
              </ul>
            )}
            {!hand && plain.length === 0 && <div style={{ fontFamily: FONT_BODY, fontSize: 14, color: COLORS.ink, lineHeight: 1.6 }}>{bill.long_title}</div>}
            {bill.long_title && (
              <div style={{ fontFamily: FONT_BODY, fontSize: 11.5, color: COLORS.inkSoft, lineHeight: 1.5, marginTop: 8 }}>
                Official wording: {bill.long_title}
              </div>
            )}
          </div>
        )}
          <div style={{ marginBottom: 12, padding: "12px 14px", borderRadius: 12, background: COLORS.paper, border: `1px solid ${COLORS.hairline}` }}>
            <FieldLabel>Explain this: what happens next, and who it could affect</FieldLabel>
            <ul style={{ margin: 0, paddingLeft: 18, display: "flex", flexDirection: "column", gap: 5 }}>
              {stageNote && <li style={{ fontFamily: FONT_BODY, fontSize: 14, color: COLORS.ink, lineHeight: 1.55 }}><strong>Where it is:</strong> {stageNote.means}</li>}
              {stageNote && <li style={{ fontFamily: FONT_BODY, fontSize: 14, color: COLORS.ink, lineHeight: 1.55 }}><strong>What happens next:</strong> {stageNote.next}</li>}
              <li style={{ fontFamily: FONT_BODY, fontSize: 14, color: COLORS.ink, lineHeight: 1.55 }}><strong>Who it could affect:</strong> {whoItAffects(category.label)}</li>
              <li style={{ fontFamily: FONT_BODY, fontSize: 14, color: COLORS.ink, lineHeight: 1.55 }}><strong>Have your say:</strong> <a href="#/myMP" style={{ color: COLORS.ink, fontWeight: 700 }}>find your MP</a> and write to them, or see how it moves on <a href="#/thisWeek" style={{ color: COLORS.ink, fontWeight: 700 }}>what changed this week</a>.</li>
            </ul>
          </div>
        <BillStages bill={bill} />
        {bill.summary && (
          <div style={{ marginBottom: 12 }}>
            <FieldLabel>Summary</FieldLabel>
            <div style={{ fontFamily: FONT_BODY, fontSize: 13.5, color: COLORS.ink, lineHeight: 1.6 }}>{stripHtml(bill.summary)}</div>
          </div>
        )}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(160px, 100%), 1fr))", gap: 12, marginBottom: 18 }}>
          {bill.sponsor_name && (
            <div>
              <FieldLabel>Sponsor</FieldLabel>
              <div style={{ fontFamily: FONT_BODY, fontSize: 13, color: COLORS.ink }}>
                {bill.sponsor_name}{bill.sponsor_party ? ` (${bill.sponsor_party})` : ""}
              </div>
            </div>
          )}
          {bill.sponsoring_department && (
            <div>
              <FieldLabel>Department</FieldLabel>
              <div style={{ fontFamily: FONT_BODY, fontSize: 13, color: COLORS.ink }}>{bill.sponsoring_department}</div>
            </div>
          )}
          {bill.last_updated && (
            <div>
              <FieldLabel>Last updated</FieldLabel>
              <div style={{ fontFamily: FONT_BODY, fontSize: 13, color: COLORS.ink }}>{formatDate(bill.last_updated)}</div>
            </div>
          )}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
          <IconVote size={13} />
          <FieldLabel>Related Commons votes</FieldLabel>
        </div>
        <div style={{ fontFamily: FONT_BODY, fontSize: 11.5, color: COLORS.inkSoft, lineHeight: 1.5, marginBottom: 12 }}>
          Matched by title against official Commons divisions. This can miss votes, or occasionally pick up an
          unrelated one with a similar name.
        </div>
        {divisions === null && <div style={{ fontFamily: FONT_BODY, fontSize: 13, color: COLORS.inkSoft }}>Checking for matching votes…</div>}
        {divisions?.length === 0 && (
          <div style={{ fontFamily: FONT_BODY, fontSize: 13, color: COLORS.inkSoft }}>No Commons division found with a matching title in our tracked votes.</div>
        )}
        {divisions && divisions.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {divisions.map((d) => (
              <DivisionCard key={d.division_id} division={d} />
            ))}
          </div>
        )}

        <div style={{ marginTop: 16, display: "flex", flexWrap: "wrap", alignItems: "center", gap: "10px 18px" }}>
          <a href={bill.source_url} target="_blank" rel="noreferrer" style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 12.5, color: readable(category.color) }}>
            View this bill on bills.parliament.uk ↗
          </a>
          <FollowBillButton bill={bill} />
          <ShareButton
            filename={`bill-${String(bill.short_title ?? "bill").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`}
            getSpec={() => pageShareSpec({ kicker: "A bill in Parliament", title: bill.short_title, subtitle: billEnd(bill) ? END_SENTENCE[billEnd(bill)] : `Now at ${bill.current_stage ?? "an early stage"}${bill.current_house ? ` in the ${bill.current_house === "Commons" ? "House of Commons" : "House of Lords"}` : ""}. ${stageNote?.next ?? ""}`.trim(), accent: category.color, link: window.location.href })}
          />
        </div>
      </div>
    </div>

    </div>
  );
}

function Dot() {
  return <span style={{ width: 3, height: 3, borderRadius: "50%", background: COLORS.hairline, flexShrink: 0 }} />;
}

function StatusPill({ label, color }) {
  return (
    <span style={{ fontFamily: FONT_BODY, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.02em", color: readable(color), background: `${color}18`, padding: "3px 9px", borderRadius: 999 }}>
      {label}
    </span>
  );
}

function CategoryPill({ label, color }) {
  return (
    <span
      style={{
        display: "inline-flex", alignItems: "center", gap: 5,
        fontFamily: FONT_BODY, fontSize: 11.5, fontWeight: 700, color: readable(color), background: `${color}15`,
        border: `1px solid ${color}30`, padding: "3px 10px 3px 8px", borderRadius: 999, whiteSpace: "nowrap",
      }}
    >
      <CategoryIcon label={label} size={13} />
      {label}
    </span>
  );
}

function FieldLabel({ children }) {
  return (
    <div style={{ fontFamily: FONT_BODY, fontWeight: 700, fontSize: 11, color: COLORS.inkSoft, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 4 }}>
      {children}
    </div>
  );
}

function DivisionCard({ division }) {
  const total = (division.aye_count ?? 0) + (division.no_count ?? 0);
  const ayePct = total > 0 ? (division.aye_count / total) * 100 : 0;

  return (
    <div style={{ border: `1px solid ${COLORS.hairline}`, borderRadius: 12, padding: "14px 16px", background: COLORS.paper }}>
      <div style={{ fontFamily: FONT_BODY, fontSize: 15, fontWeight: 600, color: COLORS.ink, lineHeight: 1.4, marginBottom: 4 }}>{commonsLine(division).line}</div>
      <div style={{ fontFamily: FONT_BODY, fontSize: 12.5, color: COLORS.inkSoft, lineHeight: 1.55, marginBottom: 4 }}>{kindNote(division.title)}</div>
      <div style={{ color: COLORS.ink }}><VoteExplained house="Commons" id={division.division_id} /></div>
      <div style={{ fontFamily: FONT_BODY, fontSize: 11.5, color: COLORS.inkSoft, lineHeight: 1.5, marginBottom: 10 }}>
        {formatDate(division.date)}{outcome(division.aye_count, division.no_count) && `. ${outcome(division.aye_count, division.no_count)}`}. Official title: {division.title}
      </div>

      <div style={{ display: "flex", height: 9, borderRadius: 999, overflow: "hidden", marginBottom: 6 }}>
        <div style={{ width: `${ayePct}%`, background: "#2F6F4E" }} />
        <div style={{ width: `${100 - ayePct}%`, background: "#9C3B3B" }} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: FONT_BODY, fontSize: 11.5, fontWeight: 700, marginBottom: 12 }}>
        <span style={{ color: readable("#2F6F4E") }}>For {division.aye_count}</span>
        <span style={{ color: readable("#9C3B3B") }}>Against {division.no_count}</span>
      </div>

      {!division.breakdown ? (
        <div style={{ fontFamily: FONT_BODY, fontSize: 12, color: COLORS.inkSoft }}>Loading full member breakdown…</div>
      ) : (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: "easeOut" }}>
          <PartyBreakdownTable breakdown={division.breakdown} />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(190px, 100%), 1fr))", gap: 10 }}>
            <VoteGroup label="Voted for" color="#2F6F4E" members={division.breakdown.ayes} />
            <VoteGroup label="Voted against" color="#9C3B3B" members={division.breakdown.noes} />
            <VoteGroup label="Did not vote" color={COLORS.inkSoft} members={division.breakdown.didNotVote} note="Absent, paired or abstained (voting both ways is one way of abstaining). Commons records don't always say which." />
          </div>
        </motion.div>
      )}
    </div>
  );
}

// Aggregates the same per-MP breakdown by party, so you can see at a glance
// whether a party voted as a bloc or split — not just a wall of names. Rows
// use a fixed grid so the Aye/No/Absent columns line up like a real table
// instead of loose flex spacing.
// One shared CSS Grid for the header row AND every party row (rather than a
// separate grid per row) is what actually makes the Aye/No/Absent columns
// line up — independent per-row grids size their "auto" columns from that
// row's own content only, so they drift out of alignment as soon as one
// party's numbers are wider than another's.
function PartyBreakdownTable({ breakdown }) {
  const rows = useMemo(() => {
    const map = new Map();
    const bump = (list, key) => {
      for (const m of list) {
        const party = m.party ?? "Unknown";
        if (!map.has(party)) map.set(party, { party, color: partyColour(m.party_colour, COLORS.inkSoft), aye: 0, no: 0, didNotVote: 0 });
        map.get(party)[key] += 1;
      }
    };
    bump(breakdown.ayes, "aye");
    bump(breakdown.noes, "no");
    bump(breakdown.didNotVote, "didNotVote");
    return [...map.values()].sort((a, b) => (b.aye + b.no + b.didNotVote) - (a.aye + a.no + a.didNotVote));
  }, [breakdown]);

  return (
    <div className="vt-pt-box" style={{ marginBottom: 18, background: COLORS.paperCard, border: `1px solid ${COLORS.hairline}`, borderRadius: 10, padding: "12px 14px" }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 700, fontSize: 12, color: COLORS.ink, marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.04em" }}>
        By party
      </div>

      <div className="vt-pt">
        <span className="vt-pt-corner" style={{ fontFamily: FONT_BODY, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.03em", color: COLORS.inkSoft, paddingBottom: 6, borderBottom: `1px solid ${COLORS.hairline}` }}>
          Party
        </span>
        <span style={{ fontFamily: FONT_BODY, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.03em", color: readable("#2F6F4E"), textAlign: "center", paddingBottom: 6, borderBottom: `1px solid ${COLORS.hairline}` }}>
          For
        </span>
        <span style={{ fontFamily: FONT_BODY, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.03em", color: readable("#9C3B3B"), textAlign: "center", paddingBottom: 6, borderBottom: `1px solid ${COLORS.hairline}` }}>
          Against
        </span>
        <span style={{ fontFamily: FONT_BODY, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.03em", color: COLORS.inkSoft, textAlign: "center", paddingBottom: 6, borderBottom: `1px solid ${COLORS.hairline}` }}>
          Absent
        </span>

        {rows.map((r, i) => {
          const total = r.aye + r.no + r.didNotVote;
          const ayePct = total ? (r.aye / total) * 100 : 0;
          const noPct = total ? (r.no / total) * 100 : 0;
          const absentPct = total ? (r.didNotVote / total) * 100 : 0;
          const delay = Math.min(i, 12) * 0.03;
          return (
            <motion.div
              key={r.party}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.25, delay }}
              style={{ display: "grid", gridTemplateColumns: "subgrid", gridColumn: "1 / -1", alignItems: "center", paddingTop: 9 }}
            >
              <span className="vt-pt-name" style={{ display: "flex", alignItems: "center", gap: 6, overflow: "hidden", minWidth: 0 }}>
                <span style={{ width: 7, height: 7, borderRadius: "50%", background: r.color, flexShrink: 0 }} />
                <span style={{ fontFamily: FONT_BODY, fontSize: 12.5, color: COLORS.ink, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.party}</span>
              </span>
              <CountPill value={r.aye} color="#2F6F4E" />
              <CountPill value={r.no} color="#9C3B3B" />
              <span style={{ fontFamily: FONT_BODY, fontWeight: 700, fontSize: 12, color: COLORS.inkSoft, textAlign: "center" }}>{r.didNotVote}</span>

              <div style={{ gridColumn: "1 / -1", display: "flex", height: 4, borderRadius: 999, overflow: "hidden", background: COLORS.paper, marginTop: 6 }}>
                {ayePct > 0 && <div style={{ width: `${ayePct}%`, background: "#2F6F4E" }} />}
                {noPct > 0 && <div style={{ width: `${noPct}%`, background: "#9C3B3B" }} />}
                {absentPct > 0 && <div style={{ width: `${absentPct}%`, background: COLORS.hairline }} />}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

function CountPill({ value, color }) {
  return (
    <span
      style={{
        fontFamily: FONT_BODY, fontSize: 12, fontWeight: 700, color: readable(color), background: value > 0 ? `${color}18` : "transparent",
        borderRadius: 999, textAlign: "center", display: "block", width: "100%", padding: "2px 0",
      }}
    >
      {value}
    </span>
  );
}

function VoteGroup({ label, color, members, note }) {
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? members : members.slice(0, 6);
  return (
    <div style={{ background: COLORS.paperCard, border: `1px solid ${COLORS.hairline}`, borderRadius: 8, padding: 10 }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 700, fontSize: 12, color: readable(color), marginBottom: note ? 2 : 6 }}>
        {label} ({members.length})
      </div>
      {note && <div style={{ fontFamily: FONT_BODY, fontSize: 11, color: COLORS.inkSoft, marginBottom: 6, lineHeight: 1.4 }}>{note}</div>}
      <div style={{ display: "flex", flexDirection: "column", gap: 3, maxHeight: 160, overflowY: "auto" }}>
        {shown.map((m, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 5, fontFamily: FONT_BODY, fontSize: 11.5, color: COLORS.ink }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: partyColour(m.party_colour, COLORS.inkSoft), flexShrink: 0 }} />
            <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{m.name}</span>
          </div>
        ))}
      </div>
      {members.length > 6 && (
        <button onClick={() => setExpanded((v) => !v)} style={{ marginTop: 6, background: "none", border: "none", padding: 0, cursor: "pointer", fontFamily: FONT_BODY, fontSize: 11, fontWeight: 600, color: readable(color) }}>
          {expanded ? "Show fewer" : `Show all ${members.length}`}
        </button>
      )}
    </div>
  );
}

function MpVotingHistory({ politician, bills, onBack }) {
  const { data: holdingsFile } = useDataFile(shareholdings);
  const [interests, setInterests] = useState([]);
  const [votes, setVotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [avatarLoaded, setAvatarLoaded] = useState(false);

  useEffect(() => {
    async function load() {
      const { data, error } = await supabase
        .from("voting_records")
        .select("*")
        .eq("politician_id", politician.id)
        .order("date", { ascending: false });
      setFailed(Boolean(error));
      setVotes(data ?? []);
      setLoading(false);
    }
    load();
  }, [politician.id]);

  // What this MP declares (the Commons register's entries, and the shares from the shareholdings file), placed in the policy areas of bills it touches.
  useEffect(() => {
    let live = true;
    supabase.from("financial_interests").select("category, donor_name, summary, date_registered, source_url").eq("politician_id", politician.id).then(({ data }) => markEntries(uniqueEntries(data ?? []))).then((rows) => { if (live) setInterests(rows); });
    return () => { live = false; };
  }, [politician.id]);
  const areas = useMemo(() => {
    const holdings = holdingsFile ? holdingsOf(expand(holdingsFile), "C", politician.parliament_member_id) : [];
    const made = memberAreas({ holdings, interests });
    return made.size ? made : null;
  }, [holdingsFile, interests, politician.parliament_member_id]);

  const hasPartyMajorityConcept = !["independent", "speaker"].includes((politician.party ?? "").toLowerCase());
  const withPartyCount = votes.filter((v) => v.voted_with_party_majority === true).length;
  const againstPartyCount = votes.filter((v) => v.voted_with_party_majority === false).length;

  return (
    <div>
      <button
        onClick={onBack}
        style={{ background: "none", border: "none", cursor: "pointer", fontFamily: FONT_BODY, fontSize: 13.5, color: COLORS.inkSoft, padding: 0, marginBottom: 16 }}
      >
        ← Choose a different MP
      </button>

      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
        {politician.thumbnail_url && (
          <div style={{ width: 48, height: 48, borderRadius: "50%", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", background: COLORS.paperCard, border: `1px solid ${COLORS.hairline}` }}>
            <FaceImg size={34} loading="lazy"
              src={politician.thumbnail_url}
             
              onLoad={() => setAvatarLoaded(true)}
              style={{
                width: 34, height: 34, borderRadius: "50%", objectFit: "cover", objectPosition: "center",
                opacity: avatarLoaded ? 1 : 0, transition: "opacity 0.25s ease",
              }}
            />
          </div>
        )}
        <div>
          <div style={{ fontFamily: FONT_DISPLAY, fontSize: 20, color: COLORS.ink }}>{politician.name}</div>
          <div style={{ fontFamily: FONT_BODY, fontSize: 13, color: COLORS.inkSoft }}>{politician.party} · {politician.constituency}</div>
        </div>
      </div>

      {!loading && votes.length > 0 && hasPartyMajorityConcept && (
        <div style={{ fontFamily: FONT_BODY, fontSize: 13, color: COLORS.inkSoft, marginBottom: 16 }}>
          Voted with their own party's majority in <strong style={{ color: COLORS.ink }}>{withPartyCount}</strong> of the last{" "}
          {withPartyCount + againstPartyCount} recorded votes where a party majority existed.
        </div>
      )}

      {loading && <div style={{ fontFamily: FONT_BODY, color: COLORS.inkSoft }}>Loading voting history…</div>}
      {!loading && failed && <LoadFailedNote item="this MP's voting history" />}
      {!loading && !failed && votes.length === 0 && (
        <div style={{ fontFamily: FONT_BODY, fontSize: 13.5, color: COLORS.inkSoft }}>
          No recorded votes found for this MP in the tracked period.
        </div>
      )}

      {!loading && !failed && votes.length > 0 && <VoteHistory votes={votes} bills={bills} party={politician.party} areas={areas} />}
    </div>
  );
}

export default function VotingRecords({ initialMp = null, initialBill = null, initialCategory = null }) {
  const [bills, setBills] = useState([]);
  const [politicians, setPoliticians] = useState([]);
  const [loadingBills, setLoadingBills] = useState(true);
  const [billsFailed, setBillsFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedMp, setSelectedMp] = useState(initialMp);
  const [billCategory, setBillCategory] = useState(initialCategory ?? "All");

  useEffect(() => {
    async function load() {
      const [billsRes, politiciansRes] = await Promise.all([
        supabase.from("bills").select("*").order("last_updated", { ascending: false }),
        supabase.from("politicians").select(MP_LIST_COLUMNS).order("name"),
      ]);
      setBillsFailed(Boolean(billsRes.error));
      setBills(stillListed(billsRes.data));
      setPoliticians(politiciansRes.data ?? []);
      setLoadingBills(false);
    }
    load();
  }, []);

  // A category from a link (for example from a Britain in numbers page) that has no bills falls back to all of them.
  const categoryHasBills = useMemo(() => billCategory === "All" || bills.some((b) => categoriseBill(b).label === billCategory), [bills, billCategory]);
  const billsShown = useMemo(() => {
    if (billCategory === "All" || (bills.length && !categoryHasBills)) return bills;
    return bills.filter((b) => categoriseBill(b).label === billCategory);
  }, [bills, billCategory, categoryHasBills]);

  const billCategories = useMemo(() => {
    const set = new Map();
    for (const b of bills) {
      const cat = categoriseBill(b);
      if (!set.has(cat.label)) set.set(cat.label, cat);
    }
    return [...set.values()];
  }, [bills]);

  const filteredPoliticians = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return politicians.filter((p) => p.name?.toLowerCase().includes(q)).slice(0, 8);
  }, [politicians, query]);

  if (selectedMp) {
    return (
      <div style={{ padding: PAGE_PADDING, maxWidth: 800, margin: "0 auto" }}>
        <MpVotingHistory politician={selectedMp} bills={bills} onBack={() => setSelectedMp(null)} />
      </div>
    );
  }

  return (
    <div style={{ padding: PAGE_PADDING, maxWidth: 1240, margin: "0 auto" }}>
      <PageHeader
        icon={IconVote}
        title="How MPs voted"
        subtitle={
          <>
            Every <GlossaryTerm term="Bill">bill</GlossaryTerm> going through Parliament and every recorded Commons{" "}
            <GlossaryTerm term="Division">vote</GlossaryTerm>, in one place. Look up an MP's history, or a bill's
            detail and how MPs voted on it.
          </>
        }
      />

      <div
        style={{
          marginTop: 24, background: COLORS.paperCard, border: `1px solid ${COLORS.hairline}`, borderRadius: 14,
          padding: 18,
        }}
      >
        <div style={{ fontFamily: FONT_BODY, fontWeight: 700, fontSize: 13.5, color: COLORS.ink, marginBottom: 10 }}>
          Look up an MP's voting history
        </div>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by MP name"
          style={{
            width: "100%", maxWidth: 420, boxSizing: "border-box", padding: "12px 14px", fontFamily: FONT_BODY, fontSize: 15,
            border: `1px solid ${COLORS.hairline}`, borderRadius: 10, background: COLORS.paper, color: COLORS.ink,
          }}
        />
        {filteredPoliticians.length > 0 && (
          <div style={{ marginTop: 8, maxWidth: 420, background: COLORS.paper, border: `1px solid ${COLORS.hairline}`, borderRadius: 10, overflow: "hidden" }}>
            {filteredPoliticians.map((p) => (
              <button
                key={p.id}
                onClick={() => { setSelectedMp(p); setQuery(""); }}
                style={{
                  display: "block", width: "100%", textAlign: "left", padding: "10px 14px", border: "none",
                  background: "transparent", cursor: "pointer", fontFamily: FONT_BODY, fontSize: 14, color: COLORS.ink,
                  borderBottom: `1px solid ${COLORS.hairline}`,
                }}
              >
                {p.name} <span style={{ color: COLORS.inkSoft, fontSize: 12.5 }}>· {p.party}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {loadingBills && <div aria-hidden="true" className="bj-hold" />}
      {!loadingBills && bills.length > 0 && (
        <div style={{ marginTop: 32 }}>
          <BillJourney bills={bills} />
        </div>
      )}

      <div style={{ marginTop: 32 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, fontFamily: FONT_DISPLAY, fontSize: 20, fontWeight: 600, color: COLORS.ink }}>
          <IconBills size={18} />
          Bills in Parliament
        </div>
        <div style={{ fontFamily: FONT_BODY, fontSize: 13, color: COLORS.inkSoft, marginTop: 8, marginBottom: 16, lineHeight: 1.5 }}>
          Tap any bill for its full summary, sponsor, and how MPs and parties voted on it.
          <AiNote style={{ marginTop: 6 }} />
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 18 }}>
          <FilterPill active={billCategory === "All" || (bills.length > 0 && !categoryHasBills)} color={COLORS.ink} onClick={() => withScrollPreserved(() => setBillCategory("All"))}>
            All ({bills.length})
          </FilterPill>
          {billCategories.map((cat) => (
            <FilterPill key={cat.label} active={billCategory === cat.label} color={cat.color} onClick={() => withScrollPreserved(() => setBillCategory(cat.label))}>
              <CategoryIcon label={cat.label} size={14} />
              {cat.label}
            </FilterPill>
          ))}
        </div>

        {loadingBills && <Loading compact />}
        {!loadingBills && billsFailed && <LoadFailedNote item="the bills list" />}
        {!loadingBills && !billsFailed && billsShown.length === 0 && (
          <div style={{ fontFamily: FONT_BODY, fontSize: 13.5, color: COLORS.inkSoft }}>No bills found in this category right now.</div>
        )}
        <ExpandGrid
          items={billsShown}
          itemKey={(bill) => bill.bill_id}
          min={520}
          gap={12}
          initialKey={initialBill}
          label={(bill) => `${bill.short_title}: details`}
          card={(bill, { open, toggle, panelId }) => <BillEntry key={bill.bill_id} bill={bill} open={open} toggle={toggle} panelId={panelId} />}
          panel={(bill) => <BillDetails bill={bill} politicians={politicians} scrollIntoView={bill.bill_id === initialBill} />}
        />
        {billsShown.length > 0 && (
          <p style={{ margin: "18px 0 0" }}>
            <DownloadCsvButton
              label="Download these bills as a spreadsheet" slug="bills" rows={billsShown}
              columns={[
                { header: "Bill", key: "short_title" }, { header: "Stage", value: stageText }, { header: "House", key: "current_house" }, { header: "Department", key: "sponsoring_department" },
                { header: "Now law", value: (b) => (b.is_act ? "Yes" : "No") }, { header: "Defeated", value: (b) => (b.is_defeated ? "Yes" : "No") },
                { header: "Last updated", value: (b) => String(b.last_updated ?? "").slice(0, 10) }, { header: "Link", key: "source_url" },
              ]}
            />
          </p>
        )}
      </div>
    </div>
  );
}

function FilterPill({ active, onClick, color, children }) {
  return (
    <button
      onClick={onClick}
      style={{
        display: "inline-flex", alignItems: "center", gap: 6,
        fontFamily: FONT_BODY, fontSize: 12.5, fontWeight: 600, padding: "6px 13px", borderRadius: 999,
        border: `1px solid ${active ? color : `${color}40`}`, background: active ? `${color}20` : `${color}0d`,
        color: readable(color), cursor: "pointer", transition: "all 0.15s",
      }}
    >
      {children}
    </button>
  );
}
