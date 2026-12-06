/** @jsxImportSource react */
import { useEffect, useMemo, useState } from "react";
import { useReducedMotion } from "motion/react";
import CountUp from "../CountUp";
import { useGo } from "./useGo";
import { layoutSeats, assignSeats, partyGroups } from "../../lib/moneySeats";
import "../../moneyart.css";

// The picture at the top of the What MPs cost and earn page. It is drawn from the same figures as the rest of the page and says nothing they do not:
//   - the 650 seats of the Commons as 650 dots, in a half-ring, each in its party's colour. They arrive sweeping left to right; then the seats whose MP declared outside pay in the
//     last 12 months stay bright and the others fade back. The bright seats are spread evenly through each party's dots, because the picture says how many, not which seats.
//   - the total of staff, office and salary costs, counting up in the middle of the ring.
//   - one seat's year as a single pay-slip bar (salary, then each kind of cost), which sweeps across when it scrolls into view.
// Pressing (or focusing) a party or a part of the pay slip picks it out. Everything is hidden from screen readers except the figures, which are also in the text of the page.

const DOT = 5.4;

const n = (v) => Math.round(v).toLocaleString("en-GB");
const k = (v) => `£${(v / 1000).toLocaleString("en-GB", { minimumFractionDigits: v < 10000 ? 1 : 0, maximumFractionDigits: v < 10000 ? 1 : 0 })}k`;

export default function MoneyArt({ mps, anyOutside, byParty, total, perSeat }) {
  const [ref, go] = useGo(0.25);
  const calm = useReducedMotion();
  const [late, setLate] = useState(false);
  const [hl, setHl] = useState(null);
  const [seg, setSeg] = useState(null);
  // Once the dots are in, the seats without outside pay fade back. For anyone who has asked for calmer motion that is already so.
  const sharp = Boolean(calm) || late;
  useEffect(() => {
    if (go !== "1" || calm) return undefined;
    const t = setTimeout(() => setLate(true), 2300);
    return () => clearTimeout(t);
  }, [go, calm]);

  const groups = useMemo(() => partyGroups(byParty, mps, anyOutside), [byParty, mps, anyOutside]);
  const seats = useMemo(() => assignSeats(layoutSeats(mps), groups), [mps, groups]);
  const dots = useMemo(() => seats.map((s, i) => {
    const cls = ["mm-seat", s.lit ? "lit" : "", hl != null && hl !== s.g ? "off" : ""].filter(Boolean).join(" ");
    return <circle key={i} className={cls} cx={s.x.toFixed(1)} cy={s.y.toFixed(1)} r={DOT} fill={groups[s.g].colour} style={{ "--d": `${i * 2}ms` }} />;
  }), [seats, groups, hl]);

  const slipTotal = perSeat.reduce((a, p) => a + p.value, 0);
  const alt = `${n(mps)} seats, one dot each, coloured by party. ${n(anyOutside)} of the MPs declared outside pay in the last 12 months.`;

  return (
    <figure ref={ref} className="mm-art" data-go={go} data-sharp={sharp ? "1" : "0"} data-seg={seg ?? undefined}>
      <figcaption>
        <b>A year of Parliament's {n(mps)} seats</b>
        <span>One dot for each seat. The bright ones are MPs who declared outside pay in the last 12 months; the rest fade back.</span>
      </figcaption>

      <div className="mm-stage">
        <svg className="mm-hemi" viewBox="0 0 640 330" role="img" aria-label={alt}>{dots}</svg>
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
