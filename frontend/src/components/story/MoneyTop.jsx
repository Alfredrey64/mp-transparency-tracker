/** @jsxImportSource react */
import { useState } from "react";
import FaceImg from "../FaceImg";
import { useGo } from "./useGo";
import { partyColour, initials } from "../../lib/format";
import "../../moneytop.css";

// The largest one-off payments on the What MPs cost and earn page: one card per MP with their sharp portrait, what they declared, and a bar for how it compares with the largest total.
// The bars grow from the left, one after another, when the list scrolls into view (clip-path and transform only, so nothing on the page moves).

const money = (v) => (v >= 1e6 ? `£${(v / 1e6).toLocaleString("en-GB", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}m` : `£${Math.round(v).toLocaleString("en-GB")}`);

function Face({ face, name, size }) {
  const [failed, setFailed] = useState(false);
  return failed || !face
    ? <span className="mt-face mt-initials" aria-hidden="true">{initials(name)}</span>
    : <FaceImg src={`/portraits/${face}.webp`} size={size} className="mt-face" width={size} height={size} loading="lazy" onError={() => setFailed(true)} />;
}

export default function MoneyTop({ rows }) {
  const [ref, go] = useGo(0.15);
  const max = rows[0]?.total || 1;
  return (
    <ol ref={ref} className="mt-list" data-go={go}>
      {rows.map((r, i) => {
        const pc = partyColour(r.colour, "#7B5BD6");
        return (
          <li key={r.id} className="mt-row" style={{ "--pc": pc, "--w": Math.max(0.012, r.total / max), "--i": i }}>
            <span className="mt-rank" aria-hidden="true">{i + 1}</span>
            <span className="mt-ring"><Face face={r.face} name={r.name} size={60} /></span>
            <span className="mt-who">
              <a href={`#/mp/${r.id}`}>{r.name}</a>
              <span className="mt-sub"><i aria-hidden="true" />{r.party}{r.constituency ? `, ${r.constituency}` : ""}</span>
            </span>
            <span className="mt-amt">
              <strong>{money(r.total)}</strong>
              <small>{r.payments} {r.payments === 1 ? "payment" : "payments"}</small>
            </span>
            <span className="mt-track" aria-hidden="true"><i /></span>
          </li>
        );
      })}
    </ol>
  );
}
