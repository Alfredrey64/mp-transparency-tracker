/** @jsxImportSource react */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import CountUp from "../CountUp";
import FaceImg from "../FaceImg";
import { useGo } from "./useGo";
import { initials } from "../../lib/format";
import { navigate } from "../../lib/route";
import { layoutSeats, assignSeats, partyGroups } from "../../lib/moneySeats";
import "../../moneyart.css";

// The picture at the top of the What MPs cost and earn page. It is drawn from the same figures as the rest of the page and says nothing they do not:
//   - the 650 seats of the Commons as 650 dots, in a half-ring, each in its party's colour. They arrive sweeping left to right; then the seats whose MP declared outside pay in the
//     last 12 months stay bright and the others fade back. The bright seats are spread evenly through each party's dots, because the picture says how many, not which seats.
//   - the total of staff, office and salary costs, counting up in the middle of the ring.
//   - one seat's year as a single pay-slip bar (salary, then each kind of cost), which sweeps across when it scrolls into view.
// Each bright seat is a real MP, named by the party they belong to: hovering (or tapping, or arrowing to) one shows who they are and what they declared, and pressing it again opens their
// profile. Which dot is which MP inside a party's block is not their seat in the chamber; the picture shows party, not position.
// Pressing (or focusing) a party or a part of the pay slip picks it out. Everything is hidden from screen readers except the figures, which are also in the text of the page.

const DOT = 5.4;

const n = (v) => Math.round(v).toLocaleString("en-GB");
const money = (v) => `£${n(v)}`;
const k = (v) => `£${(v / 1000).toLocaleString("en-GB", { minimumFractionDigits: v < 10000 ? 1 : 0, maximumFractionDigits: v < 10000 ? 1 : 0 })}k`;

export default function MoneyArt({ mps, anyOutside, byParty, total, perSeat, members = [] }) {
  const [ref, go] = useGo(0.25);
  const calm = useReducedMotion();
  const [late, setLate] = useState(false);
  const [hl, setHl] = useState(null);
  const [seg, setSeg] = useState(null);
  const [tip, setTip] = useState(null); // { i: seat index, pinned } for the MP being shown
  const [rove, setRove] = useState(null); // the one bright seat that is a tab stop
  const svgRef = useRef(null);
  // Once the dots are in, the seats without outside pay fade back. For anyone who has asked for calmer motion that is already so.
  const sharp = Boolean(calm) || late;
  useEffect(() => {
    if (go !== "1" || calm) return undefined;
    const t = setTimeout(() => setLate(true), 2300);
    return () => clearTimeout(t);
  }, [go, calm]);

  const groups = useMemo(() => partyGroups(byParty, mps, anyOutside), [byParty, mps, anyOutside]);
  const seats = useMemo(() => assignSeats(layoutSeats(mps), groups, members), [mps, groups, members]);
  const named = useMemo(() => seats.map((s, i) => (s.member ? i : -1)).filter((i) => i >= 0), [seats]);
  const dots = useMemo(() => seats.map((s, i) => {
    const cls = ["mm-seat", s.lit ? "lit" : "", hl != null && hl !== s.g ? "off" : "", tip?.i === i ? "pick" : ""].filter(Boolean).join(" ");
    return <circle key={i} className={cls} cx={s.x.toFixed(1)} cy={s.y.toFixed(1)} r={DOT} fill={groups[s.g].colour} style={{ "--d": `${i * 2}ms` }} />;
  }), [seats, groups, hl, tip]);

  const open = useCallback((i) => { const m = seats[i]?.member; if (m) navigate(`/mp/${m.id}`); }, [seats]);
  const hop = (from, by) => {
    const at = named.indexOf(from);
    const to = named[(at + by + named.length) % named.length];
    setRove(to);
    setTip({ i: to, pinned: false });
    svgRef.current?.querySelector(`[data-i="${to}"]`)?.focus();
  };
  // A tooltip left open by a tap closes when anything else is pressed, or on Escape.
  useEffect(() => {
    if (!tip) return undefined;
    const away = (e) => { if (!e.target.closest?.(".mm-hit")) setTip(null); };
    const esc = (e) => { if (e.key === "Escape") setTip(null); };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", away); document.removeEventListener("keydown", esc); };
  }, [tip]);
  const tab = rove ?? named[0];
  const hits = useMemo(() => named.filter((i) => hl == null || hl === seats[i].g).map((i) => {
    const s = seats[i];
    const m = s.member;
    const label = `${m.name}, ${m.party ?? "no party"}${m.total > 0 ? `, ${money(m.total)} in one-off payments` : ""}${m.ongoing ? ", ongoing paid job" : ""}. Press Enter to open their profile.`;
    return (
      <circle
        key={i} className="mm-hit" data-i={i} cx={s.x.toFixed(1)} cy={s.y.toFixed(1)} r="10" role="link" aria-label={label} tabIndex={i === tab ? 0 : -1}
        onPointerEnter={(e) => e.pointerType === "mouse" && setTip({ i, pinned: false })}
        onPointerLeave={(e) => e.pointerType === "mouse" && setTip((t) => (t?.pinned ? t : null))}
        onFocus={(e) => { setRove(i); if (e.currentTarget.matches(":focus-visible")) setTip((t) => (t?.i === i ? t : { i, pinned: false })); }}
        onBlur={() => setTip((t) => (t?.pinned ? t : null))}
        onClick={() => (tip?.i === i ? open(i) : setTip({ i, pinned: true }))}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); hop(i, 1); }
          else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); hop(i, -1); }
          else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(i); }
        }}
      />
    );
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [named, seats, hl, tab, tip, open]);
  const seat = tip ? seats[tip.i] : null;
  const who = seat?.member;

  const slipTotal = perSeat.reduce((a, p) => a + p.value, 0);
  const alt = `${n(mps)} seats, one dot each, coloured by party. ${n(anyOutside)} of the MPs declared outside pay in the last 12 months.`;

  return (
    <figure ref={ref} className="mm-art" data-go={go} data-sharp={sharp ? "1" : "0"} data-seg={seg ?? undefined}>
      <figcaption>
        <b>A year of Parliament's {n(mps)} seats</b>
        <span>One dot for each seat. The bright ones are MPs who declared outside pay in the last 12 months. Hover over one, or tap it, to see who they are.</span>
      </figcaption>

      <div className="mm-stage">
        <div className="mm-hemi-wrap">
          <svg ref={svgRef} className="mm-hemi" viewBox="0 0 640 330" role="group" aria-label={alt}>{dots}{hits}</svg>
          {who && (
            <div className="mm-tip" data-below={seat.y < 200 ? "1" : "0"} style={{ "--x": `${(seat.x / 640) * 100}%`, "--y": `${(seat.y / 330) * 100}%`, "--pc": groups[seat.g].colour }} aria-hidden="true">
              {who.face ? <FaceImg key={who.id} src={`/portraits/${who.face}.webp`} size={46} className="mm-tip-face" /> : <span className="mm-tip-face mm-tip-initials" aria-hidden="true">{initials(who.name)}</span>}
              <b>{who.name}</b>
              <span>{[who.party, who.constituency].filter(Boolean).join(" · ")}</span>
              <strong>{who.total > 0 ? <>{money(who.total)}<small>in {who.payments} one-off {who.payments === 1 ? "payment" : "payments"}</small></> : <>Ongoing paid job</>}</strong>
              {who.total > 0 && who.ongoing && <em>and an ongoing paid job</em>}
              {who.total === 0 && <em>The register gives no amount for these.</em>}
              <small className="mm-tip-go">{tip.pinned ? "Tap again to open their profile" : "Click to open their profile"}</small>
            </div>
          )}
        </div>
        <p className="mm-total">
          <small>Staff, offices and salaries</small>
          <b><CountUp value={total / 1e6} format={(v) => `£${v.toLocaleString("en-GB", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}m`} duration={1.6} /></b>
          <small>a year for {n(mps)} MPs</small>
        </p>
      </div>

      <ul className="mm-parties" aria-label="Parties">
        {groups.map((g, i) => (
          <li key={g.full}>
            <button type="button" aria-pressed={hl === i} style={{ "--pc": g.colour }} onClick={() => setHl(hl === i ? null : i)} onPointerEnter={(e) => e.pointerType === "mouse" && setHl(i)} onPointerLeave={(e) => e.pointerType === "mouse" && setHl(null)} onFocus={() => setHl(i)} onBlur={() => setHl(null)}>
              <i aria-hidden="true" />{g.label} <b>{n(g.seats)}</b>{g.lit > 0 && <em>{n(g.lit)} with outside pay</em>}
            </button>
          </li>
        ))}
      </ul>

      <div className="mm-slip">
        <p className="mm-slip-t">One seat, one year: about <b>£{n(Math.round(slipTotal / 1000) * 1000)}</b></p>
        <div className="mm-bar" role="img" aria-label={`One seat costs about £${n(slipTotal)} a year: ${perSeat.map((p) => `${p.label} ${k(p.value)}`).join(", ")}.`}>
          {perSeat.map((p, i) => <i key={p.label} className={seg != null && seg !== i ? "off" : undefined} style={{ flexGrow: p.value, "--sc": p.colour }} />)}
        </div>
        <ul className="mm-key">
          {perSeat.map((p, i) => (
            <li key={p.label}>
              <button type="button" aria-pressed={seg === i} style={{ "--sc": p.colour }} onClick={() => setSeg(seg === i ? null : i)} onPointerEnter={(e) => e.pointerType === "mouse" && setSeg(i)} onPointerLeave={(e) => e.pointerType === "mouse" && setSeg(null)} onFocus={() => setSeg(i)} onBlur={() => setSeg(null)}>
                <i aria-hidden="true" /><span>{p.label}</span><b>{k(p.value)}</b>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </figure>
  );
}
