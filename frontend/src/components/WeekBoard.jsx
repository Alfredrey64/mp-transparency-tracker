/** @jsxImportSource react */
// The front page's "this week": the few votes, bills and declarations that matter, one plain line each. Votes are read live from Parliament (api/week.js);
// bills and declarations come from the daily records. Each part stands on its own, so one that cannot be read does not take the others with it.
import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";
import { commonsLine } from "../lib/voteLines";
import { billLine } from "../lib/billLine";
import { explainStage } from "../lib/billExplain";
import { pickVotes, pickBills, weekHeading } from "../lib/weekSummary";
import { sinceDate, billItems, moneyItems } from "../lib/thisWeek";
import { formatDate } from "../lib/format";
import { useEntryDialog } from "./story/useEntryDialog";
import Portrait from "./Portrait";
import "./weekboard.css";

const MONEY_DAYS = 21;
const ok = ({ data, error }) => { if (error) throw error; return data ?? []; };

async function readVotes() {
  const r = await fetch("/api/week", { signal: AbortSignal.timeout(12000) });
  const week = await r.json();
  if (!r.ok || !Array.isArray(week?.divisions)) throw new Error("not the votes");
  return week;
}

async function readBills(since) {
  return ok(await supabase.from("bills").select("*").gte("last_updated", since).order("last_updated", { ascending: false }).limit(200));
}

async function readMoney() {
  const since = sinceDate(MONEY_DAYS);
  const rows = ok(await supabase.from("financial_interests").select("id, politician_id, donor_name, value_amount, category, date_registered, source_url").gte("date_registered", since).order("value_amount", { ascending: false, nullsFirst: false }).limit(60));
  const picked = moneyItems(rows, [], since, 3).map((i) => ({ ...i, row: rows.find((r) => `money-${r.id}` === i.id) }));
  const ids = picked.map((i) => i.row?.politician_id).filter(Boolean);
  const people = ids.length ? ok(await supabase.from("politicians").select("id, name, party_colour, thumbnail_url").in("id", ids)) : [];
  return picked.map((i) => ({ ...i, person: people.find((p) => p.id === i.row?.politician_id) }));
}

const Rows = () => Array.from({ length: 3 }, (_, i) => <li key={i} className="wb-wait" aria-hidden="true"><i /><i /><i /></li>);

function Panel({ tone, title, note, items, empty, more, children }) {
  return (
    <section className="wb-panel" data-tone={tone} aria-label={title}>
      <header><h3>{title}</h3>{note && <p>{note}</p>}</header>
      <ul>
        {items === null && <Rows />}
        {items === false && <li className="wb-none">This could not be read just now.</li>}
        {items && !items.length && <li className="wb-none">{empty}</li>}
        {items && items.map(children)}
      </ul>
      <a className="wb-more" href={more.href}>{more.label}</a>
    </section>
  );
}

export default function WeekBoard() {
  const [week, setWeek] = useState(null);
  const [bills, setBills] = useState(null);
  const [money, setMoney] = useState(null);
  const [openEntry, entryDialog] = useEntryDialog();

  useEffect(() => {
    let alive = true;
    const put = (set) => (value) => { if (alive) set(value); };
    const failed = (set) => () => { if (alive) set(false); };
    readMoney().then(put(setMoney), failed(setMoney));
    // bills are those that moved in the week of the votes; without the votes, in the last fortnight
    readVotes().then((w) => { put(setWeek)(w); return w.from; }, () => { failed(setWeek)(); return null; })
      .then((from) => { const since = from ?? sinceDate(14); return readBills(since).then((rows) => put(setBills)(pickBills(rows, since)), failed(setBills)); });
    return () => { alive = false; };
  }, []);

  const heading = weekHeading(week || null);
  const votes = week ? pickVotes(week.divisions) : week;
  const openVote = (d, line, from) => openEntry({ id: `vote-${d.id}`, kind: "vote", date: d.date, divisionId: d.id, title: line, official: d.title, aye: d.aye, no: d.no, detail: `${d.aye} MPs voted for this and ${d.no} against.`, href: "#/voting", past: true }, from);
  return (
    <section className="wb-section" aria-labelledby="h-week">
      <h2 id="h-week" className="wb-title">{heading.title}</h2>
      <p className="wb-sub">{heading.sub}</p>
      <div className="wb">
        <Panel tone="vote" title="How MPs voted" note={week ? `${votes.length} of ${week.divisions.length} votes` : null} items={votes} empty="No votes to show." more={{ href: "#/voting", label: "Every vote, in plain English" }}>
          {(d) => {
            const line = commonsLine({ division_id: d.id, title: d.title }).line;
            const passed = d.aye > d.no;
            return (
              <li key={d.id}>
                <button type="button" aria-haspopup="dialog" onClick={(e) => openVote(d, line, e.currentTarget)}>
                  <span className="wb-line">{line}</span>
                  <span className="wb-bar" aria-hidden="true" style={{ "--aye": `${(d.aye / Math.max(1, d.aye + d.no)) * 100}%` }}><i /><i /></span>
                  <span className="wb-tally"><b>{d.aye} for</b><em data-passed={passed ? "1" : undefined}>{passed ? "Passed" : "Rejected"}</em><b>{d.no} against</b></span>
                </button>
              </li>
            );
          }}
        </Panel>
        <Panel tone="bill" title="Laws on the move" note="Bills that got furthest" items={bills} empty="No bills moved." more={{ href: "#/thisWeek", label: "Everything that changed" }}>
          {(b) => {
            const item = billItems([b], "0000")[0];
            const plain = billLine(b) ?? explainStage(b.current_stage, { isAct: b.is_act, isDefeated: b.is_defeated })?.means ?? item.detail;
            return (
              <li key={b.bill_id ?? b.short_title}>
                <button type="button" aria-haspopup="dialog" onClick={(e) => openEntry({ ...item, past: true }, e.currentTarget)}>
                  <b className="wb-name">{b.short_title}</b>
                  <span className="wb-line">{plain}</span>
                  <span className="wb-stage">{b.is_act ? "Now law" : `${b.current_stage ?? "Moved"}${b.current_house ? `, ${b.current_house}` : ""}`}</span>
                </button>
              </li>
            );
          }}
        </Panel>
        <Panel tone="money" title="Money declared" note="Largest in three weeks" items={money} empty="Nothing new declared." more={{ href: "#/followTheMoney", label: "Follow the money" }}>
          {(m) => (
            <li key={m.id}>
              <a href={m.person ? `#/mp/${m.person.id}` : m.href}>
                <Portrait name={m.person?.name ?? "An MP"} photo={m.person?.thumbnail_url} colour={m.person?.party_colour ? `#${String(m.person.party_colour).replace("#", "")}` : "#667085"} size={52} />
                <span>
                  <b className="wb-sum">{m.row?.value_amount != null ? `£${Math.round(m.row.value_amount).toLocaleString("en-GB")}` : ""}</b>
                  <span className="wb-line">{m.person?.name ?? "An MP"}, from {m.row?.donor_name}</span>
                  <small>Registered {formatDate(m.date)}</small>
                </span>
              </a>
            </li>
          )}
        </Panel>
      </div>
      {entryDialog}
    </section>
  );
}
