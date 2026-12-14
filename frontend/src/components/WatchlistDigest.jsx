import { useState, useEffect, lazy, Suspense } from "react";
import { m as motion } from "motion/react";
import { supabase } from "../supabaseClient";
import { COLORS, FONT_DISPLAY, FONT_BODY, PAGE_PADDING, readable } from "../theme";
import { PageHeader } from "./shared";
import { partyColour, formatDate } from "../lib/format";
import { getWatchlist, getLastChecked, setLastChecked } from "../lib/watchlist";
import { getWatchedBills, removeWatchedBill, billChange, markBillsSeen } from "../lib/billWatch";
import { IconStar } from "./icons";
import { LoadFailedNote } from "./LoadFailedNote";
import { END_SENTENCE, billEnd, stillListed } from "../lib/billStatus";
import { uniqueEntries, rate } from "../lib/registerRows";

// Loaded when first shown: it brings the written line for every vote with it.
const VoteTitle = lazy(() => import("./VoteTitle"));

// First-ever visit has no "last checked" timestamp to compare against, so
// it falls back to a fixed lookback window rather than showing either
// nothing or an MP's entire history.
const DEFAULT_LOOKBACK_DAYS = 30;

function WatchlistEntryCard({ entry, onSelectPolitician }) {
  const { politician, interests, rebellions, news, changeCount } = entry;
  const color = partyColour(politician.party_colour, COLORS.inkSoft);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      style={{ background: COLORS.paperCard, border: `1px solid ${COLORS.hairline}`, boxShadow: `var(--shadow-1), inset 0 4px 0 ${color}`, borderRadius: 14, padding: 20 }}
    >
      <button
        onClick={() => onSelectPolitician?.(politician)}
        style={{ display: "flex", alignItems: "center", gap: 10, background: "none", border: "none", padding: 0, cursor: "pointer", marginBottom: changeCount > 0 ? 14 : 6 }}
      >
        <span style={{ width: 9, height: 9, borderRadius: "50%", background: color, flexShrink: 0 }} />
        <span style={{ fontFamily: FONT_DISPLAY, fontSize: 17, color: COLORS.ink }}>{politician.name}</span>
        <span style={{ fontFamily: FONT_BODY, fontSize: 12.5, color: COLORS.inkSoft }}>{politician.party}</span>
      </button>

      {changeCount === 0 ? (
        <div style={{ fontFamily: FONT_BODY, fontSize: 12.5, color: COLORS.inkSoft }}>Nothing new since your last visit.</div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {interests.length > 0 && (
            <div>
              <div style={{ fontFamily: FONT_BODY, fontWeight: 700, fontSize: 11, color: COLORS.accentText, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 6 }}>
                New declared interest{interests.length === 1 ? "" : "s"}
              </div>
              {interests.map((it, i) => (
                <div key={i} style={{ fontFamily: FONT_BODY, fontSize: 13, color: COLORS.ink, marginBottom: 4, lineHeight: 1.5 }}>
                  {it.donor_name}
                  {it.value_amount ? <>, £{Math.round(it.value_amount).toLocaleString()}{rate(it)}</> : ""}
                  <span style={{ color: COLORS.inkSoft, fontSize: 11.5 }}> · {formatDate(it.date_registered)}</span>
                </div>
              ))}
            </div>
          )}

          {rebellions.length > 0 && (
            <div>
              <div style={{ fontFamily: FONT_BODY, fontWeight: 700, fontSize: 11, color: readable("#9C3B3B"), textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 6 }}>
                Voted against their own party
              </div>
              {rebellions.map((v, i) => (
                <div key={i} style={{ fontFamily: FONT_BODY, fontSize: 13, color: COLORS.ink, marginBottom: 4, lineHeight: 1.5 }}>
                  Voted {v.voted_aye ? "for" : "against"}: <Suspense fallback={v.title}><VoteTitle vote={v} /></Suspense> <span style={{ color: COLORS.inkSoft, fontSize: 11.5 }}>· {formatDate(v.date)}</span>
                </div>
              ))}
            </div>
          )}

          {news.length > 0 && (
            <div>
              <div style={{ fontFamily: FONT_BODY, fontWeight: 700, fontSize: 11, color: COLORS.inkSoft, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 6 }}>
                In the news
              </div>
              {news.map((n, i) => (
                <a
                  key={i}
                  href={n.url}
                  target="_blank"
                  rel="noreferrer"
                  style={{ display: "block", fontFamily: FONT_BODY, fontSize: 13, color: COLORS.ink, marginBottom: 4, textDecoration: "none", lineHeight: 1.5 }}
                >
                  {n.headline} <span style={{ color: COLORS.accentText, fontSize: 11.5 }}>↗</span>
                </a>
              ))}
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
}

// What has happened to a bill someone follows since they last looked: a new stage, becoming law, or being defeated.
function BillWatchCard({ row, onSelectBill, onRemove }) {
  const { entry, current, change } = row;
  const title = current?.short_title ?? entry.title;
  return (
    <div style={{ background: COLORS.paperCard, border: `1px solid ${COLORS.hairline}`, boxShadow: `var(--shadow-1), inset 0 4px 0 ${change ? COLORS.accent : COLORS.hairline}`, borderRadius: 14, padding: 20 }}>
      <button onClick={() => onSelectBill?.(current ?? { bill_id: entry.bill_id })} style={{ display: "block", background: "none", border: "none", padding: 0, cursor: "pointer", textAlign: "left", marginBottom: 8 }}>
        <span style={{ fontFamily: FONT_DISPLAY, fontSize: 17, color: COLORS.ink }}>{title}</span>
      </button>
      <div style={{ fontFamily: FONT_BODY, fontSize: 13.5, color: change ? COLORS.ink : COLORS.inkSoft, lineHeight: 1.5 }}>
        {!current ? "This bill is no longer listed." : billEnd(current) ? END_SENTENCE[billEnd(current)] : change ? <>Moved from <b>{change.from ?? "an earlier stage"}</b> to <b>{change.to ?? "a new stage"}</b>{change.updated ? <> · {formatDate(change.updated)}</> : null}.</> : <>No change since you last looked. It is at <b>{current.current_stage ?? "an unknown stage"}</b>.</>}
      </div>
      <button onClick={() => onRemove(entry.bill_id)} style={{ marginTop: 10, background: "none", border: "none", padding: 0, cursor: "pointer", fontFamily: FONT_BODY, fontSize: 12.5, fontWeight: 700, color: readable("#9C3B3B") }}>Stop following</button>
    </div>
  );
}

export default function WatchlistDigest({ onSelectPolitician, onSelectBill }) {
  const [bills, setBills] = useState(() => getWatchedBills());
  const [billRows, setBillRows] = useState(() => (getWatchedBills().length === 0 ? [] : null));
  const [billsFailed, setBillsFailed] = useState(false);
  useEffect(() => {
    const watched = getWatchedBills();
    if (watched.length === 0) return;
    let cancelled = false;
    supabase.from("bills").select("bill_id, short_title, current_stage, is_act, is_defeated, last_updated").in("bill_id", watched.map((b) => b.bill_id))
      .then(({ data, error }) => {
        if (cancelled) return;
        // A failed request must not look like "nothing moved", and the baseline must not move, or what was missed would never be shown.
        if (error) { setBillsFailed(true); return; }
        const found = stillListed(data);
        const rows = watched.map((entry) => {
          const current = found.find((c) => c.bill_id === entry.bill_id) ?? null;
          return { entry, current, change: billChange(entry, current) };
        }).sort((a, b) => Number(!!b.change) - Number(!!a.change));
        setBillRows(rows);
        markBillsSeen(found);
      })
      .catch(() => { if (!cancelled) setBillsFailed(true); });
    return () => { cancelled = true; };
  }, []);
  const stopFollowing = (id) => { removeWatchedBill(id); setBills(getWatchedBills()); setBillRows((rows) => rows?.filter((r) => r.entry.bill_id !== id) ?? rows); };

  const [watchlist] = useState(() => getWatchlist());
  const [previousCheck] = useState(() => getLastChecked());
  const [entries, setEntries] = useState(() => (watchlist.length === 0 ? [] : null));
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (watchlist.length === 0) return;
    let cancelled = false;
    async function load() {
      const since = previousCheck ?? Date.now() - DEFAULT_LOOKBACK_DAYS * 24 * 60 * 60 * 1000;
      const sinceDate = new Date(since).toISOString().slice(0, 10);
      const ids = watchlist.map((p) => p.id);

      const [interestsRes, votesRes, newsRes] = await Promise.all([
        supabase
          .from("financial_interests")
          .select("politician_id, donor_name, value_amount, date_registered, category, source_url")
          .in("politician_id", ids)
          .not("value_amount", "is", null)
          .gte("date_registered", sinceDate),
        supabase
          .from("voting_records")
          .select("politician_id, division_id, title, date, voted_aye, voted_with_party_majority")
          .in("politician_id", ids)
          .eq("voted_with_party_majority", false)
          .gte("date", sinceDate),
        supabase
          .from("mp_news")
          .select("politician_id, headline, url, published_date")
          .in("politician_id", ids)
          .gte("published_date", sinceDate),
      ]);
      if (cancelled) return;
      // A failed request must not look like "nothing changed", and the last-checked time must not move, or what was missed would never be shown.
      if (interestsRes.error || votesRes.error || newsRes.error) { setFailed(true); return; }

      const byId = new Map(watchlist.map((p) => [p.id, { politician: p, interests: [], rebellions: [], news: [] }]));
      for (const r of uniqueEntries(interestsRes.data)) byId.get(r.politician_id)?.interests.push(r);
      for (const r of votesRes.data ?? []) byId.get(r.politician_id)?.rebellions.push(r);
      for (const r of newsRes.data ?? []) byId.get(r.politician_id)?.news.push(r);

      const list = [...byId.values()]
        .map((e) => ({ ...e, changeCount: e.interests.length + e.rebellions.length + e.news.length }))
        .sort((a, b) => b.changeCount - a.changeCount);

      setEntries(list);
      setLastChecked(Date.now());
    }
    load().catch(() => { if (!cancelled) setFailed(true); });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div style={{ padding: PAGE_PADDING, maxWidth: 900, margin: "0 auto" }}>
      <PageHeader
        icon={IconStar}
        kicker="Your Watchlist"
        title="What's changed for MPs and bills you follow"
        subtitle={
          watchlist.length === 0 && bills.length === 0
            ? "You're not following any MPs or bills yet. Tap the star on an MP's profile, or Follow this bill on a bill's card, to add them here."
            : watchlist.length === 0
            ? `Where each of the ${bills.length} bill${bills.length === 1 ? "" : "s"} you follow has got to since you last looked.`
            : `New declared interests, votes against their own party, and news mentions since ${
                previousCheck ? formatDate(new Date(previousCheck).toISOString()) : "you started following them"
              }, for the ${watchlist.length} MP${watchlist.length === 1 ? "" : "s"} you follow.`
        }
      />

      {watchlist.length === 0 && bills.length === 0 && (
        <div style={{ fontFamily: FONT_BODY, fontSize: 13.5, color: COLORS.inkSoft, marginTop: 20, lineHeight: 1.6, maxWidth: 560 }}>
          Nothing to show yet. Visit any MP's profile and tap the star next to their name to start following them, or open a bill on the voting page and press Follow this bill.
          Come back to this page any time to see what's changed since your last visit. This list lives only in this
          browser; there's no account, nothing is sent anywhere, and we can't email you.
        </div>
      )}

      {failed && <div style={{ marginTop: 20 }}><LoadFailedNote item="your watchlist updates" /></div>}

      {watchlist.length > 0 && entries === null && !failed && (
        <div style={{ fontFamily: FONT_BODY, fontSize: 13.5, color: COLORS.inkSoft, marginTop: 20 }}>Checking for updates…</div>
      )}

      {billsFailed && <div style={{ marginTop: 20 }}><LoadFailedNote item="the bills you follow" /></div>}
      {bills.length > 0 && billRows && billRows.length > 0 && (
        <>
          <h2 style={{ fontFamily: FONT_DISPLAY, fontSize: 22, color: COLORS.ink, margin: "28px 0 0" }}>Bills you follow</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 14 }}>
            {billRows.map((r) => <BillWatchCard key={r.entry.bill_id} row={r} onSelectBill={onSelectBill} onRemove={stopFollowing} />)}
          </div>
        </>
      )}
      {watchlist.length > 0 && entries && entries.length > 0 && bills.length > 0 && <h2 style={{ fontFamily: FONT_DISPLAY, fontSize: 22, color: COLORS.ink, margin: "28px 0 0" }}>MPs you follow</h2>}

      {entries && entries.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 20 }}>
          {entries.map((e) => (
            <WatchlistEntryCard key={e.politician.id} entry={e} onSelectPolitician={onSelectPolitician} />
          ))}
        </div>
      )}
    </div>
  );
}
