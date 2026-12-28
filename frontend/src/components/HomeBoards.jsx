/** @jsxImportSource react */
// The front page's three boards, side by side: the latest declared interests, what has changed (or what happened on this day), and the bills going through
// Parliament. Each reads its own records, so one that cannot be read does not take the others with it.
import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";
import { formatDate, partyColour, shortCategory } from "../lib/format";
import { categoriseBill } from "../lib/bills";
import { stageText, stillListed } from "../lib/billStatus";
import { billTrack } from "../lib/billTrack";
import { IconCoin, IconBills, IconInfluence, IconPetition } from "./icons";
import { LoadFailedNote } from "./LoadFailedNote";
import Portrait from "./Portrait";
import "./homeboards.css";

// Loaded with the first request for money entries rather than with the page, to keep the first visit small.
const moneyRules = () => Promise.all([import("../lib/registerRows"), import("../lib/moneyKinds")]).then(([rows, kinds]) => ({ uniqueEntries: rows.uniqueEntries, FUNDING_CATEGORIES: kinds.FUNDING_CATEGORIES }));

const money = (n) => Number(n).toLocaleString("en-GB", { minimumFractionDigits: Number.isInteger(Number(n)) ? 0 : 2, maximumFractionDigits: 2 });

function yearsAgo(year) {
  const n = new Date().getFullYear() - year;
  return n === 1 ? "1 year ago" : `${n} years ago`;
}

const CHANGE_TYPES = {
  donation: { icon: IconCoin, color: "#D9531C", label: "Declared interest" },
  bill: { icon: IconBills, color: "#8A3DD1", label: "Bill update" },
  gift: { icon: IconInfluence, color: "#96690B", label: "Ministerial gift" },
  petition: { icon: IconPetition, color: "#117A58", label: "Petition response" },
};

async function readInterests() {
  const { uniqueEntries, FUNDING_CATEGORIES } = await moneyRules();
  const [donations, roles] = await Promise.all([
    supabase.from("financial_interests").select("id, summary, value_amount, date_registered, donor_name, category, source_url, politicians(id, name, party, party_colour, thumbnail_url)")
      .not("value_amount", "is", null).in("category", FUNDING_CATEGORIES).order("date_registered", { ascending: false }).order("id", { ascending: false }).limit(12),
    supabase.from("financial_interests").select("id, summary, date_registered, category, politicians(id, name, party, party_colour, thumbnail_url)")
      .eq("category", "Employment and earnings").not("date_registered", "is", null).order("date_registered", { ascending: false }).order("id", { ascending: false }).limit(7),
  ]);
  if (donations.error || roles.error) throw donations.error ?? roles.error;
  return { donations: uniqueEntries(donations.data).slice(0, 7), roles: roles.data ?? [] };
}

async function readChanges() {
  const { uniqueEntries, FUNDING_CATEGORIES } = await moneyRules();
  const [donations, bills, gifts, petitions] = await Promise.all([
    supabase.from("financial_interests").select("id, summary, value_amount, date_registered, donor_name, source_url, politicians(id, name)")
      .not("value_amount", "is", null).in("category", FUNDING_CATEGORIES).order("date_registered", { ascending: false }).order("id", { ascending: false }).limit(8),
    supabase.from("bills").select("bill_id, short_title, current_stage, last_updated, sponsoring_department").not("last_updated", "is", null).order("last_updated", { ascending: false }).limit(4),
    supabase.from("ministerial_gifts").select("id, department, kind, date_or_period, description, politicians(id, name)").order("date_or_period", { ascending: false }).limit(3),
    supabase.from("petitions").select("id, action, government_responded_at, signature_count").not("government_responded_at", "is", null).order("government_responded_at", { ascending: false }).limit(3),
  ]);
  const all = [
    ...uniqueEntries(donations.data).slice(0, 4).map((d) => ({ type: "donation", date: d.date_registered, title: d.politicians?.name ?? "Unknown MP", detail: `${d.donor_name ?? d.summary}${d.value_amount ? ` · £${money(d.value_amount)}` : ""}`, politicianId: d.politicians?.id ?? null })),
    ...stillListed(bills.data).map((b) => ({ type: "bill", date: b.last_updated, title: b.short_title, detail: `${stageText(b) ?? "Stage update"}${b.sponsoring_department ? ` · ${b.sponsoring_department}` : ""}`, billId: b.bill_id })),
    ...(gifts.data ?? []).map((g) => ({ type: "gift", date: g.date_or_period, title: g.politicians?.name ?? "Minister", detail: `${g.description ?? g.kind}${g.department ? ` · ${g.department}` : ""}`, politicianId: g.politicians?.id ?? null })),
    ...(petitions.data ?? []).map((p) => ({ type: "petition", date: p.government_responded_at, title: p.action, detail: `Government responded · ${p.signature_count?.toLocaleString() ?? "?"} signatures` })),
  ];
  if (!all.length && (donations.error || bills.error)) throw donations.error ?? bills.error;
  return all.filter((i) => i.date).sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 6);
}

async function readBills() {
  const { data, error } = await supabase.from("bills").select("*").gte("next_sitting_date", new Date().toISOString().slice(0, 10)).order("next_sitting_date", { ascending: true }).limit(7);
  if (error) throw error;
  return stillListed(data);
}

const readDays = async () => {
  const { data, error } = await supabase.from("on_this_day").select("*").order("year", { ascending: false });
  if (error) throw error;
  return data ?? [];
};

// what was read: null while loading, false where it could not be
function useRead(read) {
  const [value, setValue] = useState(null);
  useEffect(() => {
    let alive = true;
    read().then((v) => { if (alive) setValue(v); }, () => { if (alive) setValue(false); });
    return () => { alive = false; };
  }, [read]);
  return value;
}

const Waiting = () => Array.from({ length: 5 }, (_, i) => <li key={i} className="hb-wait" aria-hidden="true"><i /><i /><i /></li>);

function Switch({ options, value, onChange }) {
  return (
    <div className="hb-switch" role="group" aria-label="Choose a list">
      {options.map(([key, label]) => <button key={key} type="button" className="hit-tab" aria-pressed={value === key} onClick={() => onChange(key)}>{label}</button>)}
    </div>
  );
}

// a row that opens something, or just sits there where there is nowhere to go
function Row({ onOpen, href, children }) {
  if (href) return <a className="hb-row" href={href} target="_blank" rel="noreferrer">{children}</a>;
  if (onOpen) return <button type="button" className="hb-row" onClick={onOpen}>{children}</button>;
  return <div className="hb-row">{children}</div>;
}

function Board({ tone, id, title, controls, note, items, empty, failed, more, listClass, children }) {
  return (
    <section className="hb-board" data-tone={tone} aria-labelledby={id}>
      <header>
        <h2 id={id}>{title}</h2>
        {controls}
      </header>
      <p className="hb-note">{note}</p>
      <ul className={listClass}>
        {items === null && <Waiting />}
        {items === false && <li className="hb-none"><LoadFailedNote item={failed} /></li>}
        {items && !items.length && <li className="hb-none">{empty}</li>}
        {items && items.map(children)}
      </ul>
      <a className="hb-more" href={more[0]}>{more[1]}</a>
    </section>
  );
}

function Interests({ onOpenPerson }) {
  const read = useRead(readInterests);
  const [tab, setTab] = useState("donations");
  const donations = tab === "donations";
  const items = read ? read[tab] : read;
  const total = read ? read.donations.reduce((sum, d) => sum + (d.value_amount ?? 0), 0) : 0;
  const most = read ? Math.max(1, ...read.donations.map((d) => d.value_amount ?? 0)) : 1;
  const note = donations
    ? (read && read.donations.length ? <><b className="hb-total">£{Math.round(total).toLocaleString("en-GB")}</b> declared across these {read.donations.length} entries</> : "Gifts, donations and visits MPs have declared")
    : "Paid jobs and other work MPs have declared";
  return (
    <Board tone="interest" id="h-interests" title="Latest declared interests" controls={<Switch options={[["donations", "Gifts and donations"], ["roles", "Roles"]]} value={tab} onChange={setTab} />} note={note} items={items} empty="No entries found." failed="recent declared interests" more={["#/list", "See every MP’s declared interests"]}>
      {(item) => {
        const p = item.politicians;
        return (
          <li key={`${tab}-${item.id}`}>
            <Row onOpen={p?.id ? () => onOpenPerson(p.id) : undefined}>
              <Portrait name={p?.name ?? "An MP"} photo={p?.thumbnail_url} colour={partyColour(p?.party_colour, "#667085")} size={46} />
              <span className="hb-text">
                <b className="hb-title">{p?.name ?? "Unknown MP"}</b>
                <span className="hb-line">{donations ? `from ${item.donor_name ?? item.summary}` : item.summary}</span>
                <small>{p?.party}{donations && item.category && ` · ${shortCategory(item.category)}`}</small>
                <small>{formatDate(item.date_registered)}</small>
              </span>
              {donations && item.value_amount != null && <b className="hb-sum">£{money(item.value_amount)}</b>}
              {/* how this sum compares with the largest of those shown */}
              {donations && item.value_amount != null && <span className="hb-bar" aria-hidden="true"><i style={{ width: `${Math.max(3, (item.value_amount / most) * 100)}%` }} /></span>}
            </Row>
          </li>
        );
      }}
    </Board>
  );
}

function Changes({ onOpenPerson, onNavigate }) {
  const changes = useRead(readChanges);
  const days = useRead(readDays);
  const [tab, setTab] = useState("changes");
  const past = tab === "history";
  const open = (item) => {
    if (item.type === "bill") return () => onNavigate?.("voting", item.billId ? { bill_id: item.billId } : undefined);
    if (item.type === "petition") return () => onNavigate?.("petitions");
    return item.politicianId != null ? () => onOpenPerson(item.politicianId) : undefined;
  };
  return (
    <Board tone="change" id="h-changes" title={past ? "On this day" : "What's changed"} controls={<Switch options={[["changes", "What's changed"], ["history", "On this day"]]} value={tab} onChange={setTab} />}
      note={past ? "Debates the Commons held on today’s date in past years, from the official Hansard record." : "The latest declared interests, bill updates, ministerial gifts and petition responses on this site."}
      items={past ? days : changes} empty={past ? "Nothing notable turned up in Hansard for today’s date. Check back tomorrow." : "Nothing to show yet."} failed={past ? "this day in history" : "recent changes"} more={["#/thisWeek", "Everything that changed"]} listClass="hb-timeline">
      {(item, i) => {
        if (past) {
          return (
            <li key={`${item.year}-${item.title}`}>
              <Row href={item.source_url}>
                <span className="hb-year">{item.year}</span>
                <span className="hb-text">
                  <b className="hb-title">{item.title}</b>
                  <small>{yearsAgo(item.year)} · Hansard record<span className="sr-only"> (opens in a new tab)</span> ↗</small>
                </span>
              </Row>
            </li>
          );
        }
        const meta = CHANGE_TYPES[item.type];
        return (
          <li key={`${item.type}-${i}`} style={{ "--c": meta.color }}>
            <Row onOpen={open(item)}>
              <span className="hb-node" aria-hidden="true"><meta.icon size={17} /></span>
              <span className="hb-text">
                <small className="hb-kind">{meta.label} · {formatDate(item.date)}</small>
                <b className="hb-title">{item.title}</b>
                <span className="hb-line">{item.detail}</span>
              </span>
            </Row>
          </li>
        );
      }}
    </Board>
  );
}

function Track({ bill }) {
  const { first, second, step } = billTrack(bill);
  if (step === null) return null;
  const run = (from, house) => (
    <span className="hb-house">
      <span>{Array.from({ length: 5 }, (_, i) => <i key={i} data-done={step > from + i ? "1" : undefined} data-now={step === from + i ? "1" : undefined} />)}</span>
      <em data-here={step >= from && step < from + 5 ? "1" : undefined}>{house}</em>
    </span>
  );
  return (
    <span className="hb-track">
      <span className="sr-only">Step {step + 1} of 12 on the way to becoming law.</span>
      <span aria-hidden="true">
        {run(0, first)}
        {run(5, second)}
        <span className="hb-house" data-end="1">
          <span>{[10, 11].map((n) => <i key={n} data-done={step > n ? "1" : undefined} data-now={step === n ? "1" : undefined} />)}</span>
          <em data-here={step >= 10 ? "1" : undefined}>Law</em>
        </span>
      </span>
    </span>
  );
}

function Bills({ onNavigate }) {
  const bills = useRead(readBills);
  return (
    <Board tone="bill" id="h-bills" title="Bills going through Parliament" note="A bill passes five stages in each House, then gets Royal Assent. The bar shows how far each has got." items={bills} empty="No bills have a sitting date yet." failed="bills" more={["#/voting", "View all"]}>
      {(bill) => {
        const category = categoriseBill(bill);
        return (
          <li key={bill.bill_id} style={{ "--c": category.color }}>
            <Row onOpen={onNavigate ? () => onNavigate("voting", bill) : undefined}>
              <span className="hb-text">
                <small className="hb-kind">{category.label}</small>
                <b className="hb-title">{bill.short_title}</b>
                <span className="hb-line">{bill.current_stage ?? "Unknown stage"} · Next sitting {formatDate(bill.next_sitting_date)}</span>
                <Track bill={bill} />
              </span>
            </Row>
          </li>
        );
      }}
    </Board>
  );
}

export default function HomeBoards({ onOpenPerson, onNavigate }) {
  return (
    <div className="hb">
      <Interests onOpenPerson={onOpenPerson} />
      <Changes onOpenPerson={onOpenPerson} onNavigate={onNavigate} />
      <Bills onNavigate={onNavigate} />
    </div>
  );
}
