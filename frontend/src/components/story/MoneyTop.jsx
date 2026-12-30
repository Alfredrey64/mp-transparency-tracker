/** @jsxImportSource react */
import { useState } from "react";
import FaceImg from "../FaceImg";
import Unfold from "../Unfold";
import { useGo } from "./useGo";
import { payerLogo } from "../../lib/payerLogos";
import { donorInitials } from "../../lib/donorFaces";
import { partyColour, initials } from "../../lib/format";
import "../../moneytop.css";
import Glyph from "../Glyph";

// The largest one-off payments on the What MPs cost and earn page: a card for each MP with their sharp portrait, the total, a bar against the largest total and the pictures of who paid.
// Opening a card lists each payer: what they do and what the work was (both in the register's words), and every payment with its date and hours. The first three cards show; the rest
// open under them. The bars grow from the left when the list scrolls into view (transform only, so nothing on the page moves).

const FIRST = 3;
const PAYMENTS = 4; // shown for a payer before "Show all"

const money = (v) => (v >= 1e6 ? `£${(v / 1e6).toLocaleString("en-GB", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}m` : `£${Math.round(v).toLocaleString("en-GB")}`);
const day = (iso) => (iso ? new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : "Date not given");
const hoursText = (h) => (h ? `${h.toLocaleString("en-GB")} ${h === 1 ? "hour" : "hours"}` : "");
const plural = (n, word) => `${n} ${n === 1 ? word : `${word}s`}`;
const payerName = (p) => p.name ?? "Client not named";

function Face({ face, name, size }) {
  const [failed, setFailed] = useState(false);
  return failed || !face
    ? <span className="mt-face mt-initials" aria-hidden="true">{initials(name)}</span>
    : <FaceImg src={`/portraits/${face}.webp`} size={size} className="mt-face" width={size} height={size} loading="lazy" onError={() => setFailed(true)} />;
}

function Badge({ payer, className = "" }) {
  const [failed, setFailed] = useState(false);
  const logo = payer.name ? payerLogo(payer.name) : null;
  if (!payer.name) return <span className={`mt-badge mt-badge-hidden ${className}`} aria-hidden="true"><svg viewBox="0 0 24 24" width="55%" height="55%"><path d="M7 10V8a5 5 0 0 1 10 0v2h1a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zm2 0h6V8a3 3 0 0 0-6 0z" fill="currentColor" /></svg></span>;
  if (!logo || failed) return <span className={`mt-badge ${className}`} aria-hidden="true">{donorInitials(payer.name)}</span>;
  return <span className={`mt-badge mt-badge-img ${className}`} aria-hidden="true"><img src={logo.src} alt="" loading="lazy" decoding="async" onError={() => setFailed(true)} /></span>;
}

function Payer({ payer }) {
  const [all, setAll] = useState(false);
  const notes = [...new Set(payer.payments.map((p) => p.note))];
  const shared = payer.payments.length > 1 && notes.length === 1 ? notes[0] : null;
  const shown = all ? payer.payments : payer.payments.slice(0, PAYMENTS);
  return (
    <li className="mt-payer">
      <div className="mt-payer-top">
        <Badge payer={payer} />
        <div className="mt-payer-who">
          <strong>{payerName(payer)}</strong>
          {payer.via && <small>Paid through {payer.via}</small>}
          {!payer.name && <small>The register keeps this name confidential.</small>}
        </div>
        <div className="mt-payer-sum"><strong>{money(payer.total)}</strong><small>{plural(payer.payments.length, "payment")}</small></div>
      </div>
      <dl className="mt-facts">
        {payer.work && <><dt>The work</dt><dd>{payer.work}</dd></>}
        {payer.business && <><dt>What the payer does</dt><dd>{payer.business}</dd></>}
        {shared && <><dt>Note</dt><dd>{shared}</dd></>}
      </dl>
      <ul className="mt-pays">
        {shown.map((p, i) => (
          <li key={i}>
            <span className="mt-pay-day">{day(p.on)}</span>
            <span className="mt-pay-hours">{hoursText(p.hours)}</span>
            <span className="mt-pay-amt">{money(p.amount)}</span>
            {!shared && p.note && <span className="mt-pay-note">{p.note}</span>}
          </li>
        ))}
      </ul>
      {payer.payments.length > PAYMENTS && (
        <button type="button" className="mt-more" aria-expanded={all} onClick={() => setAll((v) => !v)}>{all ? "Show fewer" : `Show all ${payer.payments.length} payments`}</button>
      )}
    </li>
  );
}

function Row({ r, i, max }) {
  const [open, setOpen] = useState(false);
  const pc = partyColour(r.colour, "#7B5BD6");
  const payers = r.payers ?? [];
  const faces = payers.slice(0, 5);
  return (
    <li className="mt-row" data-open={open || undefined} style={{ "--pc": pc, "--w": Math.max(0.012, r.total / max), "--i": Math.min(i, 5) }}>
      <div className="mt-head">
        <span className="mt-ring"><Face face={r.face} name={r.name} size={72} /><b className="mt-rank" aria-hidden="true"><Glyph text={i + 1} /></b></span>
        <span className="mt-who">
          <a href={`#/mp/${r.id}`}>{r.name}</a>
          <span className="mt-sub"><i aria-hidden="true" />{r.party}{r.constituency ? `, ${r.constituency}` : ""}</span>
        </span>
        <span className="mt-amt">
          <strong>{money(r.total)}</strong>
          <small>{plural(r.payments, "payment")}</small>
        </span>
        <span className="mt-track" aria-hidden="true"><i /></span>
      </div>
      {payers.length > 0 && (
        <button type="button" className="mt-open" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
          <span className="mt-stack" aria-hidden="true">{faces.map((p, k) => <Badge key={k} payer={p} />)}</span>
          <span className="mt-open-text">
            <strong>{open ? "Hide the payments" : "Who paid, and what for"}</strong>
            <small>{payers[0].name ? `Largest: ${payers[0].name}` : "Largest: a client not named"}{payers.length > 1 ? `, and ${payers.length - 1} more` : ""}</small>
          </span>
          <svg className="mt-chev" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
      )}
      <Unfold open={open}>
        <div className="mt-detail">
          <ul className="mt-payers">{payers.map((p) => <Payer key={`${p.name}|${p.via}`} payer={p} />)}</ul>
          {r.face && <a className="mt-register" href={`https://members.parliament.uk/member/${r.face}/registeredinterests`} target="_blank" rel="noreferrer">{r.name}’s full entry in the register</a>}
        </div>
      </Unfold>
    </li>
  );
}

export default function MoneyTop({ rows }) {
  const [ref, go] = useGo(0.15);
  const [all, setAll] = useState(false);
  const max = rows[0]?.total || 1;
  const rest = rows.slice(FIRST);
  return (
    <div ref={ref} className="mt-wrap" data-go={go}>
      <ol className="mt-list">{rows.slice(0, FIRST).map((r, i) => <Row key={r.id} r={r} i={i} max={max} />)}</ol>
      <Unfold open={all} settle>
        <ol className="mt-list mt-rest" start={FIRST + 1}>{rest.map((r, i) => <Row key={r.id} r={r} i={i + FIRST} max={max} />)}</ol>
      </Unfold>
      {rest.length > 0 && (
        <button type="button" className="mt-all" aria-expanded={all} onClick={() => setAll((v) => !v)}>{all ? "Show the top three only" : `Show the other ${rest.length} MPs`}</button>
      )}
    </div>
  );
}
