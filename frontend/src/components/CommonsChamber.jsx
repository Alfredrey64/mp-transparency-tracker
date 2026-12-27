import { useState, useEffect, useMemo } from "react";
import { m as motion } from "motion/react";
import { supabase } from "../supabaseClient";
import { COLORS, FONT_BODY } from "../theme";
import { partyColour } from "../lib/format";
import { CommonsBadge } from "./shared";
import { LoadFailedNote } from "./LoadFailedNote";
import Portrait from "./Portrait";
import { useGo } from "./story/useGo";
import { usePhone } from "../lib/usePhone";
import "../chamber.css";

const PER_ROW = 22;
const SPACING = 15;
const ROW_SPACING = 13;
const DOT_R = 4.5;
// The Government's benches start to the right of the centre line and the Opposition's to the left, leaving a floor between them wide enough for the table. The totals sit above the benches,
// so they can never land on a seat however many MPs a side has.
const AISLE = 400;
const GOV_X = 442;
const OPP_X = 358;
const Y0 = 96;

function packSeats(n, originX, originY, growLeft) {
  const seats = [];
  for (let i = 0; i < n; i++) {
    const row = Math.floor(i / PER_ROW);
    const col = i % PER_ROW;
    const x = growLeft ? originX - col * SPACING : originX + col * SPACING;
    const y = originY + row * ROW_SPACING;
    seats.push({ x, y });
  }
  return seats;
}

// On a phone the chamber is turned side-on: the Government's benches in a block at the top, the aisle across the middle and the Opposition's block under it, so the dots are big enough to see
// and each side's total sits above its own block instead of in a corner among the seats.
const P_W = 340;
const P_PER = 19;
const P_SP = 16.5;
const P_ROW = 14;
const P_X0 = (P_W - (P_PER - 1) * P_SP) / 2;

function phonePlan(layout) {
  const govRows = Math.max(1, Math.ceil(layout.govSeats.length / P_PER));
  const oppRows = Math.max(1, Math.ceil(layout.oppSeats.length / P_PER));
  const aisle = 127 + (govRows - 1) * P_ROW;
  const oppTop = aisle + 104;
  const gov = layout.govSeats.map((seat, i) => {
    const row = Math.floor(i / P_PER);
    return { ...seat, x: P_X0 + (i % P_PER) * P_SP, y: aisle - 27 - row * P_ROW, delay: +(row * 0.045 + (i % P_PER) * 0.01).toFixed(2) };
  });
  const opp = layout.oppSeats.map((seat, i) => {
    const row = Math.floor(i / P_PER);
    return { ...seat, x: P_X0 + (i % P_PER) * P_SP, y: oppTop + row * P_ROW, delay: +(row * 0.045 + (i % P_PER) * 0.01).toFixed(2) };
  });
  return { gov, opp, aisle, oppTop, govRows, oppRows, height: oppTop + oppRows * P_ROW + 12 };
}

// The table of the House with the two despatch boxes and the mace, as in the overhead plan on Watching Parliament. Drawn lying along the chamber; turned on a phone.
function TableOfTheHouse() {
  return (
    <g className="chm-table" aria-hidden="true">
      <rect className="chm-wood" x={-16} y={-70} width={32} height={140} rx={5} />
      <path className="chm-inlay" d="M-10-62V62M10-62V62" />
      {[-13, 5].map((x) => <rect key={x} className="chm-box" x={x} y={4} width={8} height={14} rx={1.5} />)}
      <path className="chm-mace" d="M-11 50H10" />
      <circle className="chm-mace-head" cx={11} cy={50} r={3.6} />
      <circle className="chm-mace-head" cx={-12} cy={50} r={2} />
    </g>
  );
}

const roleOf = (seat, layout) => (seat.mp.id === layout.pm?.id ? "Prime Minister" : seat.mp.id === layout.oppositionLeader?.id ? "Leader of the Opposition" : seat.speaker ? "Speaker of the House of Commons" : seat.mp.cabinet_role || null);

// The card for one dot: who sits there. It follows the pointer, and a press holds it open so the link in it can be used.
function SeatCard({ seat, layout, width, height, held, onClose }) {
  const x = (seat.x / width) * 100;
  const y = (seat.y / height) * 100;
  const role = roleOf(seat, layout);
  return (
    <div className="chm-card" data-held={held ? "1" : undefined} style={{ "--pc": seat.color, left: `clamp(0px, calc(${x}% - 125px), calc(100% - 250px))`, ...(y < 55 ? { top: `calc(${y}% + 14px)` } : { bottom: `calc(${100 - y}% + 14px)` }) }}>
      <Portrait key={seat.mp.id} name={seat.mp.name} photo={seat.mp.thumbnail_url} colour={seat.color} size={60} />
      <div className="chm-card-t">
        <b>{seat.mp.name}</b>
        {role && <em>{role}</em>}
        <span><i aria-hidden="true" />{seat.mp.party}</span>
        {seat.mp.constituency && <span>{seat.mp.constituency}</span>}
        {held && <a href={`#/mp/${seat.mp.id}`}>See their record</a>}
      </div>
      {held && <button type="button" className="chm-card-x" aria-label="Close" onClick={onClose}>×</button>}
    </div>
  );
}

export default function CommonsChamber() {
  const phone = usePhone();
  const [politicians, setPoliticians] = useState(null);
  const [failed, setFailed] = useState(false);
  const [hover, setHover] = useState(null);
  const [pinned, setPinned] = useState(null);
  const [over, setOver] = useState(null);
  const [held, setHeld] = useState(null);
  const [goRef, go] = useGo(0.3);

  useEffect(() => {
    if (!held) return undefined;
    const close = (e) => { if (e.key === "Escape") setHeld(null); };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [held]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const { data, error } = await supabase
        .from("politicians")
        .select("id, name, party, party_colour, constituency, cabinet_role, thumbnail_url")
        .order("party");
      if (!cancelled) {
        setFailed(Boolean(error));
        setPoliticians(data ?? []);
      }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  const layout = useMemo(() => {
    if (!politicians) return null;

    const speaker = politicians.find((p) => p.party === "Speaker");
    const rest = politicians.filter((p) => p.party !== "Speaker");

    // Labour (Co-op) MPs are Labour MPs (the Co-operative Party works with Labour), so they sit with Labour in the plan; otherwise 43 government MPs would be drawn on the opposition benches.
    const groupName = (party) => (party === "Labour (Co-op)" ? "Labour" : party);
    const byParty = new Map();
    for (const p of rest) {
      const key = groupName(p.party);
      if (!byParty.has(key)) byParty.set(key, []);
      byParty.get(key).push(p);
    }
    const partyGroups = [...byParty.entries()]
      .map(([name, members]) => ({ name, members, color: partyColour(members[0]?.party_colour, COLORS.inkSoft) }))
      .sort((a, b) => b.members.length - a.members.length);

    const government = partyGroups[0] ?? null;
    const opposition = partyGroups.slice(1);

    const pm = rest.find((p) => (p.cabinet_role ?? "").toLowerCase().includes("prime minister"));
    const oppositionLeader = rest.find((p) => (p.cabinet_role ?? "").toLowerCase().includes("leader of the opposition"));

    const govSeats = government
      ? packSeats(government.members.length, GOV_X, Y0, false).map((seat, i) => ({ ...seat, mp: government.members[i], color: government.color, g: 0 }))
      : [];

    let oppSeats = [];
    let cursor = 0;
    opposition.forEach((group, gi) => {
      const seats = group.members.map((mp, i) => {
        const idx = cursor + i;
        const row = Math.floor(idx / PER_ROW);
        const col = idx % PER_ROW;
        return { x: OPP_X - col * SPACING, y: Y0 + row * ROW_SPACING, mp, color: group.color, g: gi + 1 };
      });
      oppSeats = oppSeats.concat(seats);
      cursor += group.members.length;
    });

    // Each seat appears a moment after the one nearer the aisle, so the benches fill from the middle outwards.
    [...govSeats, ...oppSeats].forEach((seat) => {
      seat.delay = +((Math.abs(seat.x - AISLE) / AISLE) * 0.85 + ((seat.y - Y0) % 97) / 1400).toFixed(2);
    });

    const maxRow = Math.max(
      govSeats.length ? Math.ceil(govSeats.length / PER_ROW) : 0,
      oppSeats.length ? Math.ceil(oppSeats.length / PER_ROW) : 0
    );

    return { speaker, government, opposition, pm, oppositionLeader, govSeats, oppSeats, maxRow, partyGroups };
  }, [politicians]);

  if (!layout) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.25 }}
        style={{
          marginTop: 14,
          background: COLORS.paperCard,
          border: `1px solid ${COLORS.hairline}`,
          borderRadius: 16,
          padding: 14,
          fontFamily: FONT_BODY,
          fontSize: 13.5,
          color: COLORS.inkSoft,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <CommonsBadge size={30} />
          Loading the chamber…
        </div>
      </motion.div>
    );
  }

  // An empty chamber (every seat missing) reads as a genuine visual glitch
  // either way, but a failed fetch specifically deserves its own message —
  // an empty diagram with no explanation just looks broken, not "no MPs".
  if (failed) {
    return (
      <div style={{ marginTop: 14 }}>
        <LoadFailedNote item="the Commons seating data" />
      </div>
    );
  }

  const active = hover ?? pinned;
  // The Speaker does not vote, so a majority of the MPs who do: the seats drawn plus the Speaker, divided in half, plus one.
  const total = layout.govSeats.length + layout.oppSeats.length + (layout.speaker ? 1 : 0);
  const majority = Math.floor(total / 2) + 1;
  const govColour = layout.government?.color ?? COLORS.inkSoft;
  const pp = phone ? phonePlan(layout) : null;
  const width = phone ? P_W : 800;
  const height = phone ? pp.height : Y0 + layout.maxRow * ROW_SPACING + 12;
  const seats = phone ? [...pp.gov, ...pp.opp] : [...layout.govSeats, ...layout.oppSeats];
  const chair = phone ? { x: 73, y: pp.aisle } : { x: 400, y: 46 };
  const speaker = layout.speaker ? { ...chair, mp: layout.speaker, color: "#e0b45a", speaker: true } : null;
  const shown = held ?? over;
  // the seat the card is about, at where it is drawn now (the plan is laid out again if the window changes shape)
  const card = shown ? (shown.speaker ? speaker : seats.find((x) => x.mp.id === shown.mp.id)) : null;
  const marked = (seat) => seat.mp.id === (seat.g === 0 ? layout.pm : layout.oppositionLeader)?.id;
  const press = (seat) => setHeld((h) => (h?.mp.id === seat.mp.id ? null : seat));
  const point = (seat) => (e) => { if (e.pointerType === "mouse") setOver(seat); };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      style={{
        marginTop: 14,
        background: COLORS.paperCard,
        border: `1px solid ${COLORS.hairline}`,
        borderRadius: 16,
        padding: "18px clamp(12px, 3vw, 22px) 20px",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 2 }}>
        <CommonsBadge size={30} />
        <div style={{ fontFamily: FONT_BODY, fontWeight: 700, fontSize: 13, color: COLORS.ink }}>
          The Commons Chamber
        </div>
      </div>
      <div style={{ fontFamily: FONT_BODY, fontSize: 11.5, color: COLORS.inkSoft, marginBottom: 12, marginLeft: 40 }}>
        Seen from above, one dot for each MP. Hover over or tap a dot to see who it is.
      </div>

      <div ref={goRef} className="chm-plan" data-go={go} data-phone={phone ? "1" : undefined}>
        <div className="chm-board" onPointerLeave={() => setOver(null)}>
          <svg
            role="img"
            aria-label={`Seating plan of the House of Commons seen from above, one dot for each MP, grouped by party. The Government benches are ${phone ? "in the top block and the Opposition benches in the block below it" : "on the right and the Opposition benches on the left"}, with the table of the House between them.`}
            width="100%"
            viewBox={`0 0 ${width} ${height}`}
            style={{ display: "block" }}
          >
            {/* the floor of the chamber */}
            <rect className="chm-floor" x={2} y={2} width={width - 4} height={height - 4} rx={18} onClick={() => setHeld(null)} />

            {phone ? (
              <>
                <path className="chm-sword" d={`M96 ${pp.aisle - 18}H${P_W - 16}M96 ${pp.aisle + 18}H${P_W - 16}`} />
                <g transform={`translate(188 ${pp.aisle}) rotate(-90) scale(0.82 1.1)`}><TableOfTheHouse /></g>
                <rect className="chm-chair" x={14} y={pp.aisle - 15} width={70} height={30} rx={7} />
                <text className="chm-chair-t" x={40} y={pp.aisle + 3.5} textAnchor="middle" fontSize={9}>SPEAKER</text>
                <g className="chm-count" aria-hidden="true">
                  <text className="chm-side chm-side-gov" x={P_X0 - 6} y={28}>Government · {layout.government?.name}</text>
                  <text x={P_X0 - 6} y={64} className="chm-count-n">{layout.govSeats.length}</text>
                  <rect x={P_X0 - 6} y={70} width={58} height={4} rx={2} fill={govColour} />
                  <text x={P_X0 + 66} y={54} className="chm-count-l">{layout.government?.name} MPs, the</text>
                  <text x={P_X0 + 66} y={71} className="chm-count-l">Government side</text>
                  <text className="chm-side" x={P_X0 - 6} y={pp.aisle + 46}>Opposition benches</text>
                  <text x={P_X0 - 6} y={pp.aisle + 82} className="chm-count-n">{layout.oppSeats.length}</text>
                  <text x={P_X0 + 66} y={pp.aisle + 72} className="chm-count-l">MPs from every</text>
                  <text x={P_X0 + 66} y={pp.aisle + 89} className="chm-count-l">other party</text>
                </g>
              </>
            ) : (
              <>
                {Array.from({ length: layout.maxRow }, (_, r) => (
                  <g key={r} className="chm-bench" aria-hidden="true">
                    <rect x={GOV_X - 9} y={Y0 + r * ROW_SPACING - 5.5} width={(PER_ROW - 1) * SPACING + 18} height={11} rx={5.5} />
                    <rect x={OPP_X - (PER_ROW - 1) * SPACING - 9} y={Y0 + r * ROW_SPACING - 5.5} width={(PER_ROW - 1) * SPACING + 18} height={11} rx={5.5} />
                  </g>
                ))}
                <path className="chm-sword" d={`M372 76V${height - 14}M428 76V${height - 14}`} />
                <g transform="translate(400 150)"><TableOfTheHouse /></g>
                <rect className="chm-chair" x={376} y={16} width={48} height={42} rx={7} />
                <text className="chm-chair-t" x={400} y={29} textAnchor="middle" fontSize={8}>SPEAKER</text>
                <g className="chm-count" aria-hidden="true">
                  <text x={43} y={58} className="chm-count-n">{layout.oppSeats.length}</text>
                  <text x={116} y={40} className="chm-side">Opposition benches</text>
                  <text x={116} y={56} className="chm-count-l">MPs from every other party</text>
                  <text x={757} y={58} textAnchor="end" className="chm-count-n">{layout.govSeats.length}</text>
                  <rect x={696} y={65} width={61} height={4} rx={2} fill={govColour} />
                  <text x={684} y={40} textAnchor="end" className="chm-side chm-side-gov">Government · {layout.government?.name}</text>
                  <text x={684} y={56} textAnchor="end" className="chm-count-l">the Government side</text>
                </g>
              </>
            )}

            {/* Seats: one dot for each MP, on their party's benches, filling from the aisle outwards. */}
            {seats.map((seat) => (
              <circle
                key={seat.mp.id}
                className="chm-seat"
                data-on={card?.mp.id === seat.mp.id ? "1" : undefined}
                cx={seat.x}
                cy={seat.y}
                r={(phone ? 4.9 : DOT_R) + (marked(seat) ? 1.5 : 0)}
                fill={seat.color}
                stroke={marked(seat) ? "#f7d27a" : "#fff"}
                strokeWidth={marked(seat) ? 2 : 0.75}
                style={{ "--d": `${seat.delay}s`, "--sc": seat.color, opacity: active == null || active === seat.g ? 1 : 0.14 }}
              />
            ))}
            {speaker && <circle className="chm-speaker" data-on={card?.speaker ? "1" : undefined} cx={speaker.x} cy={speaker.y} r={phone ? 6.5 : 6} />}

            {/* a larger invisible target over each dot, so a finger or a pointer does not need to be exact */}
            <g aria-hidden="true">
              {[...seats, ...(speaker ? [speaker] : [])].map((seat) => (
                <circle key={seat.mp.id} className="chm-hit" cx={seat.x} cy={seat.y} r={seat.speaker ? 13 : phone ? 8 : 7.4} onPointerEnter={point(seat)} onClick={() => press(seat)} />
              ))}
            </g>
          </svg>
          {card && <SeatCard seat={card} layout={layout} width={width} height={height} held={held?.mp.id === card.mp.id} onClose={() => setHeld(null)} />}
        </div>
      </div>

      <div className="chm-maj" data-go={go}>
        <div className="chm-maj-bar" role="img" aria-label={`The Government side holds ${layout.govSeats.length} of the ${total} seats. ${majority} seats is a majority.`}>
          <span className="chm-maj-gov" style={{ width: `${(layout.govSeats.length / total) * 100}%`, "--pc": layout.government?.color ?? COLORS.inkSoft }} />
          <span className="chm-maj-mark" style={{ left: `${(majority / total) * 100}%` }} />
        </div>
        <p className="chm-maj-l"><b>{majority}</b> of {total} seats is a majority. {layout.govSeats.length >= majority ? `${layout.government?.name} holds ${layout.govSeats.length}, which is ${layout.govSeats.length - majority} more than a majority.` : `${layout.government?.name} holds ${layout.govSeats.length}, short of a majority.`}</p>
      </div>

      <div className="chm-chips chipgrid" onMouseLeave={() => setHover(null)}>
        {layout.partyGroups.map((g, gi) => (
          <button
            key={g.name}
            type="button"
            className="chm-chip"
            aria-pressed={pinned === gi}
            style={{ "--pc": g.color }}
            onMouseEnter={() => setHover(gi)}
            onFocus={() => setHover(gi)}
            onBlur={() => setHover(null)}
            onClick={() => setPinned((p) => (p === gi ? null : gi))}
          >
            <span className="chm-chip-dot" />
            <span className="chm-chip-name">{g.name}</span>
            <span className="chm-chip-n">{g.members.length}</span>
          </button>
        ))}
      </div>
      <div className="chm-hint">Hover or press a party to find its seats. Labour includes the Labour (Co-op) MPs.</div>

      <div style={{ fontFamily: FONT_BODY, fontSize: 11.5, color: COLORS.inkSoft, marginTop: 12, lineHeight: 1.5 }}>
        Seats are grouped by party, not individual real assignments. Parliament doesn't publish exactly who sits
        where. The Speaker, and the Prime Minister and Opposition Leader (outlined, where identifiable from the
        data) are placed for illustration.
      </div>
    </motion.div>
  );
}
