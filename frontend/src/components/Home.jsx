import { useWatchlistChanges } from "../lib/useWatchlistChanges";
import { useState, useEffect, useMemo, lazy, Suspense } from "react";
import StartTiles from "./StartTiles";
import { m as motion } from "motion/react";
import { tween } from "../lib/tween";
import { supabase } from "../supabaseClient";
import { COLORS, FONT_DISPLAY, FONT_BODY, solid } from "../theme";
import { partyColour, timeAgo } from "../lib/format";
import { useReadyOnce } from "../lib/useReadyOnce";
import pipelineStatus from "../data/pipelineStatus.json";
import { getWatchlist, removeFromWatchlist } from "../lib/watchlist";
import { IconSearch, IconGroup, IconRoute, IconClassroom } from "./icons";
import { PartyHemicycle } from "./PartyHemicycle";
import CloseX from "./CloseX";
import { usePhone } from "../lib/usePhone";

// One orchestrated reveal for the masthead (headline + ticker rail together,
// staggered as a single moment) rather than every section fading in
// independently as it scrolls into view — the latter is the generic default
// this page used to lean on.

// The look shared by the headings further down the page.
const panelTitle = { fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 22, letterSpacing: "-0.01em", lineHeight: 1.25, color: COLORS.ink, margin: 0 };

// Its own file, so the front page's first load does not carry the list of changes.
const NextChanges = lazy(() => import("./NextChanges"));
const HomeBoards = lazy(() => import("./HomeBoards"));

// A quiet line for anyone following MPs: how many new things there are for
// them since the Watchlist was last opened. Shows nothing when there is
// nothing, or when this browser follows no one.
function WatchlistNote({ onNavigate }) {
  const watch = useWatchlistChanges();
  if (!watch || watch.changes === 0) return null;
  return (
    <div style={{ display: "flex", justifyContent: "center", marginTop: 14 }}>
      <button
        type="button"
        onClick={() => onNavigate?.("watchlist")}
        style={{ display: "flex", alignItems: "center", gap: 10, background: "#F2622A14", border: "1px solid #F2622A55", borderRadius: 999, padding: "9px 18px", cursor: "pointer", fontFamily: FONT_BODY, fontSize: 13.5, fontWeight: 600, color: COLORS.ink }}
      >
        <span style={{ minWidth: 22, height: 22, padding: "0 6px", boxSizing: "border-box", borderRadius: 999, background: solid("#F2622A"), color: "#fff", fontSize: 12, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>{watch.changes > 99 ? "99+" : watch.changes}</span>
        New since you last looked, for the {watch.following} MP{watch.following === 1 ? "" : "s"} you follow
      </button>
    </div>
  );
}

function CountUp({ value }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!value) return;
    const controls = tween(0, value, {
      duration: 1,
      ease: "easeOut",
      onUpdate: (v) => setDisplay(Math.round(v)),
    });
    return () => controls.stop();
  }, [value]);

  return <>{value ? display : "…"}</>;
}

// Kept between visits, so coming back to the home page shows the chart at once.
let lastPoliticians = [];

export default function Home({ onBrowse, onNavigate, onViewProfile, mpCount }) {
  const phone = usePhone();
  const [allPoliticians, setAllPoliticians] = useState(lastPoliticians);
  const [seatsFailed, setSeatsFailed] = useState(false);
  const heroReady = useReadyOnce(allPoliticians.length > 0 || seatsFailed, 2500);
  const [constituencyQuery, setConstituencyQuery] = useState("");
  const [watchlist, setWatchlist] = useState(() => getWatchlist());

  useEffect(() => {
    async function loadPoliticians() {
      const { data, error } = await supabase.from("politicians").select("id, name, party, party_colour, constituency, thumbnail_url");
      setSeatsFailed(Boolean(error));
      lastPoliticians = data ?? [];
      setAllPoliticians(lastPoliticians);
    }
    loadPoliticians();
  }, []);

  const politicianById = useMemo(() => {
    const map = new Map();
    for (const p of allPoliticians) map.set(p.id, p);
    return map;
  }, [allPoliticians]);

  const constituencyMatches = useMemo(() => {
    const q = constituencyQuery.trim().toLowerCase();
    if (q.length < 2) return [];
    return allPoliticians.filter((p) => p.constituency?.toLowerCase().includes(q)).slice(0, 6);
  }, [allPoliticians, constituencyQuery]);

  function handleSelectPolitician(p) {
    onViewProfile?.(p);
  }

  function handleSelectPoliticianById(id) {
    const p = politicianById.get(id);
    if (p) handleSelectPolitician(p);
  }

  function handleRemoveWatched(id) {
    removeFromWatchlist(id);
    setWatchlist(getWatchlist());
  }

  const statItems = [
    { value: <CountUp value={mpCount} />, label: "MPs tracked" },
    pipelineStatus.generatedAt
      ? { value: timeAgo(pipelineStatus.generatedAt), label: "last updated" }
      : { value: "Daily", label: "kept up to date" },
    { value: "Official", label: "source data only" },
  ];

  return (
    <>
      <section className="home-hero" aria-labelledby="home-title">
        {/* The whole top of the page arrives together, once the chart has its seats. Until then it is the same dark field the page was sent with. */}
        <motion.div className="home-hero-inner" initial={heroReady ? false : { opacity: 0 }} animate={{ opacity: heroReady ? 1 : 0 }} transition={{ duration: 0.45, ease: "easeOut" }}>
          <div className="home-hero-copy">
            <p className="home-pill"><span aria-hidden="true" />Independent and unofficial</p>
            <h1 id="home-title">A simple breakdown of UK politics.</h1>
            <p className="home-lede">
              Who your MP is, who funds them, how they vote and what the numbers say about the country. Everything comes from
              official sources and is explained in plain English, with no jargon and no spin.
            </p>
            <div className="home-cta">
              <button type="button" className="btn btn-lg btn-on-navy" onClick={onBrowse}><IconGroup size={18} />Browse MPs</button>
              <button type="button" className="tour-link" onClick={() => onNavigate?.("start")}>
                <span aria-hidden="true"><IconRoute size={20} /></span>
                <span><b>Never used this before?</b><small>Take the five-minute guided tour</small></span>
              </button>
              <button type="button" className="tour-link" style={{ "--ic": "#7A5AF0" }} onClick={() => onNavigate?.("teacher")}>
                <span aria-hidden="true"><IconClassroom size={20} /></span>
                <span><b>Teaching a class?</b><small>Open Teacher mode</small></span>
              </button>
            </div>
            <dl className="home-stats">
              {statItems.map((s) => (
                <div key={s.label}>
                  <dt>{s.label}</dt>
                  <dd>{s.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="home-hero-visual">
            {allPoliticians.length > 0 ? (
              <>
                <PartyHemicycle politicians={allPoliticians} onSelectParty={() => onNavigate?.("list")} legendCount={6} light />
                <p className="home-hero-caption"><b>The Commons, seat by seat.</b> Every current seat, coloured by party. {phone ? "Tap" : "Hover"} a party below to pick it out. Labour (Co-op) MPs are Labour MPs who also belong to the Co-operative Party.</p>
              </>
            ) : (
              <div className="home-hero-placeholder" aria-hidden="true" />
            )}
          </div>
        </motion.div>
      </section>

      <div style={{ maxWidth: 1180, margin: "0 auto", padding: "clamp(28px, 5vw, 48px) clamp(16px, 5vw, 24px) 24px", position: "relative" }}>
        <WatchlistNote onNavigate={onNavigate} />

        <section aria-labelledby="h-can-do" style={{ marginBottom: 48 }}>
          <h2 id="h-can-do" style={{ ...panelTitle, fontSize: "clamp(26px, 3.4vw, 34px)", textAlign: "center" }}>What you can do here</h2>
          <p style={{ fontFamily: FONT_BODY, fontSize: 16, color: COLORS.inkSoft, lineHeight: 1.6, margin: "8px 0 22px", textAlign: "center" }}>
            Pick a starting point. Every page explains itself as you go.
          </p>
          <StartTiles onNavigate={onNavigate} />
        </section>

        <section aria-labelledby="h-soon" style={{ marginBottom: 48 }}>
          <h2 id="h-soon" style={{ ...panelTitle, fontSize: "clamp(22px, 2.8vw, 28px)", marginBottom: 14, textAlign: "center" }}>Changing soon</h2>
          {/* the row keeps its height before it arrives, so nothing below moves */}
          <div style={{ containerType: "inline-size", containerName: "soonrow" }}>
            <Suspense fallback={<div aria-hidden="true" style={{ minHeight: phone ? 900 : 300 }} />}>
              <NextChanges />
            </Suspense>
          </div>
          <p style={{ margin: "12px 0 0", textAlign: "center" }}><a className="btn btn-secondary" href="#/thisWeek/changes" style={{ whiteSpace: "normal", textAlign: "center", lineHeight: 1.35, paddingBlock: 10 }}>See everything that changes, and when</a></p>
        </section>

        <div style={{ marginBottom: 20 }}>
          {/* its height is kept before it arrives, so nothing below moves */}
          <Suspense fallback={<div aria-hidden="true" style={{ minHeight: phone ? 2600 : 980 }} />}>
            <HomeBoards onOpenPerson={handleSelectPoliticianById} onNavigate={onNavigate} />
          </Suspense>
        </div>

          <section aria-labelledby="h-find" className="find-card">
            <div>
            <h2 id="h-find" style={{ ...panelTitle, color: "#fff" }}>Find your MP</h2>
            <p style={{ fontFamily: FONT_BODY, fontSize: 15, color: "var(--c-on-navy-soft)", lineHeight: 1.5, margin: "6px 0 16px" }}>
              Search by constituency to jump straight to their profile.
            </p>
            </div>
            <div>

            {watchlist.length > 0 && (
              <div style={{ marginBottom: 14, display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
                <span style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 14, color: "var(--c-on-navy-soft)" }}>Watching:</span>
                {watchlist.map((p) => (
                  <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 4, background: "#fff", borderRadius: 8, padding: "2px 4px 2px 10px" }}>
                    <button type="button" onClick={() => handleSelectPolitician(p)} style={{ display: "flex", alignItems: "center", gap: 7, background: "none", border: "none", padding: "8px 0", cursor: "pointer" }}>
                      <span style={{ width: 8, height: 8, borderRadius: "50%", background: partyColour(p.party_colour, "#5a6478"), flexShrink: 0 }} />
                      <span style={{ fontFamily: FONT_BODY, fontSize: 14, color: "#0A1424", whiteSpace: "nowrap" }}>{p.name}</span>
                    </button>
                    <button type="button" onClick={() => handleRemoveWatched(p.id)} aria-label={`Stop watching ${p.name}`} title="Remove from watchlist" style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 32, height: 32, background: "none", border: "none", color: "#3A465A", cursor: "pointer" }}><CloseX size={14} /></button>
                  </div>
                ))}
              </div>
            )}

            <div style={{ position: "relative" }}>
              <span style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "#3A465A", display: "flex" }}><IconSearch size={17} /></span>
              <input
                value={constituencyQuery}
                onChange={(e) => setConstituencyQuery(e.target.value)}
                aria-label="Search by constituency"
                placeholder="e.g. Holborn and St Pancras"
                style={{ width: "100%", boxSizing: "border-box", minHeight: 50, padding: "12px 14px 12px 42px", fontFamily: FONT_BODY, fontSize: 16, border: "1px solid transparent", borderRadius: 10, background: "#fff", color: "#0A1424" }}
              />
            </div>

            {constituencyQuery.trim().length >= 2 && (
              <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 2 }}>
                {constituencyMatches.length === 0 ? (
                  <div style={{ fontFamily: FONT_BODY, fontSize: 14, color: "var(--c-on-navy-soft)", padding: "8px 2px" }}>No constituency matches that search.</div>
                ) : (
                  constituencyMatches.map((p) => (
                    <button key={p.id} type="button" className="find-result" onClick={() => handleSelectPolitician(p)}>
                      <span style={{ width: 9, height: 9, borderRadius: "50%", background: partyColour(p.party_colour, "#B9C5DB"), flexShrink: 0, boxShadow: "0 0 0 2px rgba(255,255,255,0.7)" }} />
                      <span style={{ minWidth: 0 }}>
                        <span style={{ display: "block", fontSize: 15, fontWeight: 600, color: "#fff", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.constituency}</span>
                        <span style={{ display: "block", fontSize: 13.5, color: "var(--c-on-navy-soft)" }}>{p.name} · {p.party}</span>
                      </span>
                    </button>
                  ))
                )}
              </div>
            )}
            </div>
          </section>
      </div>
    </>
  );
}
