import { useMemo } from "react";
import { useDataFile } from "../lib/useDataFile";
import { councilsIndex } from "../lib/dataFiles";
import { COLORS, FONT_BODY, PAGE_PADDING, TEXT_WIDTH } from "../theme";
import { PageHeader } from "./shared";
import { LoadFailedNote } from "./LoadFailedNote";
import CouncilFinder from "./CouncilFinder";
import { IconCalendar } from "./icons";
import { cardTitle } from "../lib/onsStyles";
import { longDate, controlColourOf } from "../lib/councils";
import { upcomingDates, biggestDate } from "../lib/localElections";
import CountUp from "./CountUp";
import "../localelections.css";
import { glide } from "../lib/scrollBehavior";

import Loading from "./Loading";
import { counted } from "../lib/format";
// Local elections: when your council next votes, what is up for grabs, and which councils vote on each date. Everything comes from
// councilsIndex.json (the same file as the Your council page), so it updates when that does.

const fmt = (n) => Math.round(n).toLocaleString("en-GB");
const para = { fontFamily: FONT_BODY, fontSize: 14.5, lineHeight: 1.65, color: COLORS.inkSoft, margin: "6px 0 0", maxWidth: TEXT_WIDTH };

const NATION_COLOUR = { England: "#D4432F", Scotland: "#2A6FDB", Wales: "#1E9E5F", "Northern Ireland": "#E08A00" };
const STRIPE = ["#1FA97C", "#2A6FDB", "#7A5AF0", "#E0367A", "#E08A00", "#0E9AA7"];

function DateCard({ group, first, big, index, mostSeats }) {
  const nations = Object.entries(group.nations).sort((a, b) => b[1] - a[1]);
  const stripe = STRIPE[index % STRIPE.length];
  return (
    <li id={`le-d-${group.date}`} className="le-date" data-first={first ? "1" : "0"} style={{ "--sc": stripe, "--i": Math.min(index, 8) }}>
      <div className="le-date-top">
        <div className="le-date-name">{longDate(group.date)}</div>
        <div className="le-date-days">{group.days === 0 ? "Today" : `${fmt(group.days)} ${group.days === 1 ? "day" : "days"} to go`}</div>
      </div>
      <div className="le-date-figs">
        <span><strong>{fmt(group.councils.length)}</strong> {group.councils.length === 1 ? "council" : "councils"}</span>
        <span><strong>{fmt(group.seats)}</strong> seats</span>
        {big && <span className="le-badge">Biggest day</span>}
      </div>
      <div className="le-meter" role="img" aria-label={`${counted(group.seats, "seat")}, ${Math.round((group.seats / mostSeats) * 100)}% of the biggest day`}><i style={{ "--w": Math.max(group.seats / mostSeats, 0.02) }} /></div>
      <div className="le-nations">
        {nations.map(([n, c]) => <span key={n}><i style={{ background: NATION_COLOUR[n] ?? COLORS.inkSoft }} />{n}: {c}</span>)}
      </div>
      <details className="le-more">
        <summary className="ons-tap">See which councils vote</summary>
        <ul>
          {group.councils.map((c) => (
            <li key={c.id}>
              <a href={`#/councils/${c.id}`}>
                <span aria-hidden="true" style={{ background: controlColourOf(c.controlKey) }} />
                {c.name}
              </a>
            </li>
          ))}
        </ul>
      </details>
    </li>
  );
}

// The next election days as columns: the taller the column, the more seats are up that day. Pressing one jumps to its card.
function Skyline({ dates }) {
  const shown = dates.slice(0, 8);
  const most = Math.max(...shown.map((g) => g.seats), 1);
  const go = (date) => document.getElementById(`le-d-${date}`)?.scrollIntoView({ behavior: glide(), block: "center" });
  return (
    <section aria-labelledby="h-sky" className="le-sky">
      <h2 id="h-sky" style={{ ...cardTitle, fontSize: 22 }}>Seats up for election, date by date</h2>
      <p style={para}>The taller the column, the more council seats are up on that day. Press one to see the details.</p>
      <ol className="le-cols">
        {shown.map((g, i) => (
          <li key={g.date} style={{ "--sc": STRIPE[i % STRIPE.length], "--i": i }}>
            <button type="button" onClick={() => go(g.date)} aria-label={`${longDate(g.date)}: ${counted(g.seats, "seat")} in ${counted(g.councils.length, "council")}`}>
              <span className="le-col-n">{fmt(g.seats)}</span>
              <span className="le-col-track"><i style={{ height: `${Math.max((g.seats / most) * 100, 4)}%` }} /></span>
              <span className="le-col-d">{new Date(`${g.date}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "2-digit", timeZone: "UTC" })}</span>
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default function LocalElections() {
  const { data: data, failed } = useDataFile(councilsIndex);
  const dates = useMemo(() => (data ? upcomingDates(data.index) : []), [data]);
  const big = useMemo(() => biggestDate(dates), [dates]);
  const soonest = dates[0];

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: PAGE_PADDING }}>
      <PageHeader icon={IconCalendar} kicker="Your say" title="Local elections" subtitle="When your council next votes, what is up for grabs, and how many councils vote on each date." />
      {failed && <LoadFailedNote item="the council data" />}
      {!failed && !data && <Loading compact />}
      {data && (
        <>
          {big && (
            <section aria-label="The next big election day" className="le-hero">
              <div className="le-hero-kicker">The next big election day</div>
              <div className="le-hero-count">
                <span className="le-hero-n"><CountUp value={big.days} format={(n) => fmt(n)} duration={1.4} /></span>
                <span className="le-hero-t">days to {longDate(big.date)}</span>
              </div>
              <div className="le-hero-stats">
                <span><strong>{fmt(big.councils.length)}</strong> councils vote</span>
                <span><strong>{fmt(big.seats)}</strong> seats up for election</span>
                <span><strong>{Object.keys(big.nations).length}</strong> {Object.keys(big.nations).length === 1 ? "nation" : "nations"}</span>
              </div>
              {soonest && soonest.date !== big.date && (
                <p className="le-hero-note">The very next vote is sooner: <strong>{longDate(soonest.date)}</strong>, with {fmt(soonest.councils.length)} {soonest.councils.length === 1 ? "council" : "councils"}.</p>
              )}
            </section>
          )}

          <CouncilFinder data={data} />

          {dates.length > 1 && <Skyline dates={dates} />}

          <section aria-labelledby="h-dates" style={{ marginTop: 26 }}>
            <h2 id="h-dates" style={{ ...cardTitle, fontSize: 24 }}>Every upcoming election date</h2>
            <p style={para}>Some councils elect everyone at once, every four years. Others elect a third or a half at a time, so they vote more often but change more slowly.</p>
            <ol style={{ listStyle: "none", margin: "16px 0 0", padding: 0, display: "grid", gap: 12 }}>
              {dates.map((g, i) => <DateCard key={g.date} group={g} first={i === 0} big={big && g.date === big.date} index={i} mostSeats={Math.max(...dates.map((d) => d.seats), 1)} />)}
            </ol>
          </section>

          <p style={{ fontFamily: FONT_BODY, fontSize: 12.5, lineHeight: 1.6, color: COLORS.inkSoft, marginTop: 24, maxWidth: TEXT_WIDTH }}>
            Dates come from Open Council Data UK (CC BY-SA 4.0), updated {data.generatedAt ? longDate(data.generatedAt.slice(0, 10)) : "regularly"}. Elections can be moved, for example while councils are being merged, so check with your council for the final date. To vote, you need to be registered: see <a href="#/howtovote" style={{ color: COLORS.inkSoft }}>How to vote</a>.
          </p>
        </>
      )}
    </div>
  );
}
