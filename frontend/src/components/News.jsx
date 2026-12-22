import { useEffect, useMemo, useState } from "react";
import { supabase } from "../supabaseClient";
import { PageHeader } from "./shared";
import Loading from "./Loading";
import { IconNews } from "./icons";
import SenatePlan from "./SenatePlan";
import { PAGE_PADDING } from "../theme";
import { SOURCES } from "../lib/newsFeeds";
import { sectorOf, sectorByKey, sectorsIn, NO_SECTOR } from "../lib/sectors";
import { progressOf } from "../lib/proposals";
import { isGovernmentBill } from "../lib/bills";
import { governmentOn } from "../data/governments";
import { PLAN, PROPOSALS, CHECKED } from "../data/proposals";
import consultationsData from "../data/consultations.json";
import "../news.css";

// "In the news": what the outlets are leading on, grouped by story, and what the government is proposing. The headlines come live from the publishers' own feeds (api/news.js);
// the proposals move on by themselves as bills and consultations appear in the records. Only headlines and links are shown, never the articles.

const NAMES = Object.fromEntries(SOURCES.map((s) => [s.key, s.name]));
const FRESH_FOR = 10 * 60e3;
let saved = null; // the last answer, so coming back to the page does not load it again

function useNews() {
  const [fresh] = useState(() => (saved && Date.now() - saved.got < FRESH_FOR ? saved.data : null));
  const [state, setState] = useState({ data: fresh, failed: false });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (attempt === 0 && fresh) return undefined;
    const stop = new AbortController();
    const timer = setTimeout(() => stop.abort(), 12000);
    let alive = true;
    fetch("/api/news", { signal: stop.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data) => {
        if (!Array.isArray(data?.stories)) throw new Error("not the headlines");
        saved = { data, got: Date.now() };
        if (alive) setState({ data, failed: false });
      })
      .catch(() => { if (alive) setState((s) => ({ data: s.data, failed: true })); })
      .finally(() => clearTimeout(timer));
    return () => { alive = false; clearTimeout(timer); stop.abort(); };
  }, [attempt]); // eslint-disable-line react-hooks/exhaustive-deps
  return { ...state, again: () => { setState({ data: null, failed: false }); setAttempt((n) => n + 1); } };
}

function ago(at, now = Date.now()) {
  const mins = Math.max(0, Math.round((now - at) / 60e3));
  if (mins < 60) return mins <= 1 ? "just now" : `${mins} minutes ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return hours === 1 ? "an hour ago" : `${hours} hours ago`;
  return "yesterday or earlier";
}

const Out = ({ href, children, ...rest }) => <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>{children}</a>;

// One square for every outlet read, filled for those running the story.
function Coverage({ count, total }) {
  return (
    <span className="nw-cover">
      <span aria-hidden="true">{Array.from({ length: total }, (_, i) => <i key={i} data-on={i < count ? "1" : undefined} />)}</span>
      <b>{count} of {total} outlets</b>
    </span>
  );
}

// A headline whose words name no subject is just general politics here: "Not sorted" suits a register, and reads as unfinished on a front page.
const named = (s) => (s.key === NO_SECTOR.key ? { ...s, label: "General politics" } : s);

function BigStory({ story, total, sector, lead }) {
  const [first, ...rest] = story.items;
  const [all, setAll] = useState(false);
  const shown = all ? rest : rest.slice(0, lead ? 4 : 2);
  return (
    <article className="nw-story" data-lead={lead ? "1" : undefined} style={{ "--sc": sector.colour }}>
      <p className="nw-meta"><span className="nw-tag">{sector.label}</span><span>{ago(story.at)}</span></p>
      <h3><Out href={first.link}>{first.title}</Out></h3>
      <p className="nw-by">{NAMES[first.source]}</p>
      <ul>
        {shown.map((i) => <li key={i.link}><b>{NAMES[i.source]}</b><Out href={i.link}>{i.title}</Out></li>)}
      </ul>
      {rest.length > shown.length && <button type="button" className="nw-more" onClick={() => setAll(true)}>Show {rest.length - shown.length} more</button>}
      <Coverage count={story.outlets} total={total} />
    </article>
  );
}

function Headlines({ news }) {
  const [subject, setSubject] = useState("all");
  const [count, setCount] = useState(20);
  const stories = useMemo(() => (news.data?.stories ?? []).map((s) => ({ ...s, sector: named(sectorOf({ title: s.items.map((i) => i.title).join(". ") })) })), [news.data]);
  const subjects = useMemo(() => sectorsIn(stories.map((s) => ({ title: s.items.map((i) => i.title).join(". ") }))).map(named), [stories]);

  if (!news.data && !news.failed) return <div className="nw-wait"><Loading compact /></div>;
  if (!news.data) {
    return (
      <div className="nw-empty">
        <h2>The headlines can’t be loaded just now</h2>
        <p>Try again in a minute, or go straight to the outlets:</p>
        <ul>{SOURCES.map((s) => <li key={s.key}><Out href={s.home}>{s.name}</Out></li>)}</ul>
        <button type="button" className="nw-btn" onClick={news.again}>Try again</button>
      </div>
    );
  }

  const total = news.data.answered.length;
  const shown = stories.filter((s) => subject === "all" || s.sector.key === subject);
  const big = shown.filter((s) => s.outlets > 1).slice(0, 3);
  const rest = shown.filter((s) => !big.includes(s)).sort((a, b) => b.at - a.at);
  return (
    <>
      <p className="nw-status">Read from {total} of {SOURCES.length} outlets {ago(news.data.at)}. <button type="button" className="nw-link" onClick={news.again}>Check again</button></p>
      <div className="nw-subjects" role="group" aria-label="Show headlines about">
        <button type="button" aria-pressed={subject === "all"} onClick={() => { setSubject("all"); setCount(20); }}>Everything <b>{stories.length}</b></button>
        {subjects.map((s) => <button key={s.key} type="button" aria-pressed={subject === s.key} style={{ "--sc": s.colour }} onClick={() => { setSubject(s.key); setCount(20); }}><i aria-hidden="true" />{s.label} <b>{s.n}</b></button>)}
      </div>

      {big.length > 0 && (
        <>
          <h2 className="nw-h">Running in the most places</h2>
          <div className="nw-big" data-n={big.length}>{big.map((s, i) => <BigStory key={s.items[0].link} story={s} total={total} sector={s.sector} lead={i === 0} />)}</div>
        </>
      )}

      <h2 className="nw-h">{big.length ? "Everything else, newest first" : "Newest first"}</h2>
      <ul className="nw-list">
        {rest.slice(0, count).map((s) => (
          <li key={s.items[0].link} style={{ "--sc": s.sector.colour }}>
            <span className="nw-when">{ago(s.at)}</span>
            <span className="nw-line"><Out href={s.items[0].link}>{s.items[0].title}</Out><small>{s.items.map((i) => NAMES[i.source]).join(", ")}</small></span>
          </li>
        ))}
      </ul>
      {rest.length > count && <button type="button" className="nw-btn" onClick={() => setCount((n) => n + 20)}>Show more headlines</button>}
      <p className="nw-note">Each headline is the outlet’s own wording, shown as published and not checked by this site. A story carried by more outlets is more widely covered, not more true or more important. Stories are matched by the words in their headlines, so two can occasionally be joined or kept apart by mistake.</p>
    </>
  );
}

function Track({ progress }) {
  return (
    <ol className="nw-track" aria-label="How far it has got">
      {progress.steps.map((s, i) => <li key={s} data-done={i <= progress.at ? "1" : undefined} aria-current={i === progress.at ? "step" : undefined}><i aria-hidden="true" /><span>{s}</span></li>)}
    </ol>
  );
}

function Proposals({ news }) {
  const [bills, setBills] = useState(null);
  useEffect(() => {
    let alive = true;
    supabase.from("bills").select("bill_id, short_title, current_stage, current_house, sponsoring_department, last_updated, is_act, is_defeated, source_url").order("last_updated", { ascending: false }).limit(1000)
      .then(({ data, error }) => { if (alive) setBills(error ? false : data ?? []); }, () => { if (alive) setBills(false); });
    return () => { alive = false; };
  }, []);

  if (bills === null) return <div className="nw-wait"><Loading compact /></div>;

  const today = new Date();
  const changed = governmentOn(today.toISOString().slice(0, 10))?.id !== PLAN.government;
  const context = { bills: bills || [], consultations: consultationsData.items, since: PLAN.announced, today };
  const rows = PROPOSALS.map((p) => ({ ...p, progress: progressOf(p, context), subject: sectorByKey(p.sector) }));
  const senate = rows.find((r) => r.id === "senate");
  const current = (bills || []).filter((b) => isGovernmentBill(b) && !b.is_act && !b.is_defeated).slice(0, 8);
  const open = consultationsData.items.filter((c) => c.closes >= today.toISOString().slice(0, 10)).length;
  const announced = news.data?.government ?? [];

  return (
    <>
      {changed && <p className="nw-warning" role="note">This plan was set out on {day(PLAN.announced)} by the previous government. A new government may have changed or dropped any of it.</p>}
      <SenatePlan progress={senate.progress} track={<Track progress={senate.progress} />} />

      <h2 className="nw-h">The rest of the ten-year plan</h2>
      <p className="nw-intro">These are promises and proposals from <Out href={PLAN.url}>“{PLAN.name}”</Out>, the government’s plan of {day(PLAN.announced)}. Each moves along when a government bill or consultation about it appears in the records.</p>
      {bills === false && <p className="nw-intro">Parliament’s list of bills can’t be reached just now, so bill stages are not shown.</p>}
      <div className="nw-plans">
        {rows.filter((r) => r.id !== "senate").map((r) => (
          <article key={r.id} className="nw-plan" style={{ "--sc": r.subject.colour }}>
            <p className="nw-meta"><span className="nw-tag">{r.subject.label}</span></p>
            <h3>{r.title}</h3>
            <p>{r.what}</p>
            <p className="nw-due">{r.progress.overdue ? `Was due: ${r.when}. Check whether it has happened.` : r.when}</p>
            <Track progress={r.progress} />
            {r.progress.link && <p className="nw-seen"><Out href={r.progress.link}>{r.progress.note}</Out></p>}
            <a className="nw-go" href={`#/${r.page}`}>{r.pageName}</a>
          </article>
        ))}
      </div>

      {current.length > 0 && (
        <>
          <h2 className="nw-h">Government bills that have moved most recently</h2>
          <ul className="nw-list nw-bills">
            {current.map((b) => {
              const s = named(sectorOf({ title: b.short_title, bill: b }));
              return (
                <li key={b.bill_id} style={{ "--sc": s.colour }}>
                  <span className="nw-when">{day(String(b.last_updated).slice(0, 10))}</span>
                  <span className="nw-line"><Out href={b.source_url}>{b.short_title}</Out><small>{b.current_stage}{b.current_house ? `, ${b.current_house}` : ""}</small></span>
                </li>
              );
            })}
          </ul>
          <p><a className="nw-go" href="#/howLawMade">How a bill becomes law</a></p>
        </>
      )}

      {announced.length > 0 && (
        <>
          <h2 className="nw-h">Just announced by the government</h2>
          <ul className="nw-list">
            {announced.slice(0, 10).map((a) => (
              <li key={a.link}>
                <span className="nw-when">{ago(a.at)}</span>
                <span className="nw-line"><Out href={a.link}>{a.title}</Out><small>{a.by}</small></span>
              </li>
            ))}
          </ul>
        </>
      )}

      <p className="nw-ask"><a className="nw-btn" href="#/consultations">{open} consultations are open for your view</a></p>
      <p className="nw-note">The plan’s wording was checked against GOV.UK on {CHECKED}. A proposal is not law until Parliament passes it, and plans can change or be dropped.</p>
    </>
  );
}

const day = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

const VIEWS = [
  { key: "headlines", title: "Headlines", sub: "What the outlets are reporting", colour: "#2F80ED" },
  { key: "proposals", title: "What’s being proposed", sub: "Plans, bills and announcements", colour: "#7A5AF0" },
];

export default function News({ param = null }) {
  const [view, setView] = useState(param === "proposals" ? "proposals" : "headlines");
  const [seen, setSeen] = useState(param);
  if (param !== seen) { setSeen(param); setView(param === "proposals" ? "proposals" : "headlines"); }
  const news = useNews();
  const pick = (key) => {
    setView(key);
    try { window.history.replaceState(null, "", key === "headlines" ? "/news" : `/news/${key}`); } catch { /* the address stays as it was */ }
  };
  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: PAGE_PADDING }}>
      <PageHeader icon={IconNews} title="In the news" subtitle="The day’s political headlines from across the press, side by side, and the proposals now on the way." />
      <div className="nw-views" role="group" aria-label="Choose what to see">
        {VIEWS.map((v) => <button key={v.key} type="button" aria-pressed={view === v.key} style={{ "--sc": v.colour }} onClick={() => pick(v.key)}><b>{v.title}</b><span>{v.sub}</span></button>)}
      </div>
      {view === "headlines" ? <Headlines news={news} /> : <Proposals news={news} />}
    </div>
  );
}
