import FaceImg from "./FaceImg";
import PartyChangeNote from "./PartyChangeNote";
import { usePartyChange } from "../lib/usePartyChange";
import { useState, useEffect, useMemo, useRef, lazy, Suspense } from "react";
import PageGuide from "./PageGuide";
import { DeclaredMeaning } from "./MpMeaning";
import ShareButton from "./ShareButton";
import { mpReportSpec } from "../lib/shareSpecs";
import { loadCareerDetail, peekCareerDetail } from "../lib/careerDetail";
import { loadManifestoData, peekManifestoData } from "../lib/manifestoData";
import { preloadable } from "../lib/preloadable";
import { mpSpeaking } from "../lib/dataFiles";
import { m as motion } from "motion/react";
import { supabase } from "../supabaseClient";
import { COLORS, FONT_DISPLAY, FONT_BODY, PAGE_PADDING, readable } from "../theme";
import { HeroBand } from "./shared";
import { partyColour, timeInOffice, shortCategory, formatDate, initials, ONGOING_ROLE_CATEGORIES, stripTrailingAmount, exactPounds } from "../lib/format";
import { isWatched, toggleWatch } from "../lib/watchlist";
import { withScrollPreserved } from "../lib/preserveScroll";

// The Career tab pulls in a chart and a chunk of career data, so it loads
// only when someone opens it.
const [CareerTab, loadCareerTab] = preloadable(() => import("./CareerTab"));
const MinisterTripsBox = lazy(() => import("./MinisterTripsBox"));
import MpSummary from "./MpSummary";
import MpMoneyProfile from "./MpMoneyProfile";
import { topSources } from "../lib/mpMoney";
import { uniqueEntries, rate, caveats } from "../lib/registerRows";
import { markEntries, endedNote, currentFirst, stillCurrent } from "../lib/registerDetails";
import { totalOf } from "../lib/moneyKinds";
import DownloadCsvButton from "./DownloadCsvButton";
import { fetchAllRows } from "../lib/supabasePagination";
import { interestColumns, voteColumns } from "../lib/exportColumns";
import { IconStar, IconPinHome, IconCoin, IconMeeting, IconGlobe, IconHome, IconEconomy, IconBriefcase, IconQuestion, IconGroup } from "./icons";
import { SectionDivider } from "./shared";
import ProfileGrid from "./ProfileGrid";
import { BiographyBox, ContactBox, CabinetRoleBox, VotingSummaryBox, RebellionRateBox, RecentActivityBox, StandardsBox, NewsBox, LoadFailedNote } from "./MpCards";
import { FundingBySectorBox, MoneyAndVotesBox, CommitteeConflictsBox, CrossRegisterBox, CurrentRolesBox } from "./MpFundingBoxes";
import { ClaimsTabContent, GiftsTabContent } from "./MpRegisterTabs";
import { MpSharesBox } from "./HoldingsBox";
import MinisterBox from "./MinisterBox";
import RegisterLines from "./RegisterLines";
import FoldList from "./FoldList";
import { ManifestoTabContent } from "./MpManifestoTab";
import { navigate } from "../lib/route";
import MpWaiting from "./MpWaiting";
import { useReadyOnce } from "../lib/useReadyOnce";
import { useBenchmarks } from "../lib/useBenchmarks";
import SeatMap from "./SeatMap";
import "../mppage.css";

const DETAIL_TABS = [
  { key: "all", label: "All" },
  { key: "donations", label: "Money" },
  { key: "claims", label: "Claims" },
  { key: "gifts", label: "Gifts" },
  { key: "roles", label: "Roles" },
  { key: "family", label: "Family & property" },
  { key: "manifesto", label: "Manifesto" },
  { key: "career", label: "Career" },
];

// The entries about relatives (employed by the MP, or lobbying) and about property.
const FAMILY_AND_PROPERTY = /^(Family members|Land and property)/;

// Every entry in the register reads as the same flat sentence right now
// regardless of whether it's a £700k ongoing directorship or a £50 bottle
// of wine — this gives each register category its own colour and icon (the
// colours reuse hues already meaningful elsewhere on this site: the same
// orange as "Current Outside Roles", the same teal as Foreign Affairs
// bills, and so on) so a long list of interests reads as distinct kinds of
// thing at a glance, not one undifferentiated column of grey cards.
const DEFAULT_CATEGORY_META = { color: readable("#6B7280"), Icon: IconQuestion };
const CATEGORY_META = {
  "Donations and other support (including loans) for activities as an MP": { color: COLORS.accentText, Icon: IconCoin },
  "Gifts, benefits and hospitality from UK sources": { color: readable("#B0508A"), Icon: IconMeeting },
  "Gifts and benefits from sources outside the UK": { color: readable("#2E6F6F"), Icon: IconGlobe },
  "Visits outside the UK": { color: readable("#2E6F6F"), Icon: IconGlobe },
  "Land and property (within or outside the UK)": { color: readable("#A0522D"), Icon: IconHome },
  Shareholdings: { color: readable("#8A7A3D"), Icon: IconEconomy },
  "Employment and earnings": { color: readable("#F2622A"), Icon: IconBriefcase },
  "Employment and earnings - Ongoing paid employment": { color: readable("#F2622A"), Icon: IconBriefcase },
  "Employment and earnings - Ad hoc payments": { color: readable("#D9A62A"), Icon: IconCoin },
  Miscellaneous: DEFAULT_CATEGORY_META,
  "Family members employed": { color: readable("#6B5B95"), Icon: IconGroup },
  "Family members engaged in third-party lobbying": { color: readable("#7A4B4B"), Icon: IconGroup },
};

function categoryMeta(category) {
  return CATEGORY_META[category] ?? DEFAULT_CATEGORY_META;
}

export default function PoliticianDetail({ politician, onBack, onNavigate }) {
  const [interests, setInterests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [interestsFailed, setInterestsFailed] = useState(false);
  const [gifts, setGifts] = useState(null);
  const [giftsFailed, setGiftsFailed] = useState(false);
  // The pill moves the moment a tab is pressed (activeTab); what is under it changes when it is ready to be drawn whole (shownTab).
  const [activeTab, setActiveTab] = useState("all");
  const [shownTab, setShownTab] = useState("all");
  const [swapped, setSwapped] = useState(false);
  const pressed = useRef("all");
  const [avatarErrored, setAvatarErrored] = useState(false);
  const [avatarLoaded, setAvatarLoaded] = useState(false);
  const [watched, setWatched] = useState(() => isWatched(politician.id));
  const [committeeRows, setCommittees] = useState(null);
  const [summaryReady, setSummaryReady] = useState(false);
  const benchmarks = useBenchmarks();

  useEffect(() => {
    supabase.from("committees").select("id, name, members").then(({ data }) => setCommittees(data ?? []));
  }, []);

  const myCommittees = useMemo(
    () => (committeeRows ?? []).filter((c) => (c.members ?? []).some((m) => m.parliament_member_id === politician.parliament_member_id)),
    [committeeRows, politician.parliament_member_id]
  );

  useEffect(() => {
    async function load() {
      const { data, error } = await supabase
        .from("financial_interests")
        .select("*")
        .eq("politician_id", politician.id)
        .order("date_registered", { ascending: false });
      setInterestsFailed(Boolean(error));
      setInterests(await markEntries(uniqueEntries(data), { memberId: politician.parliament_member_id }));
      setLoading(false);
    }
    load();
  }, [politician.id, politician.parliament_member_id]);

  useEffect(() => {
    async function load() {
      const { data, error } = await supabase
        .from("ministerial_gifts")
        .select("kind, department, date_or_period, description, given_or_received, counterparty, value_amount, outcome, source_url")
        .eq("politician_id", politician.id)
        .order("date_or_period", { ascending: false });
      setGiftsFailed(Boolean(error));
      setGifts(data ?? []);
    }
    load();
  }, [politician.id]);

  // Everything on the first screen is waited for, so the profile appears once and complete instead of filling in and pushing itself down.
  const photoIn = !politician.thumbnail_url || avatarLoaded || avatarErrored;
  const ready = useReadyOnce(!loading && gifts !== null && committeeRows !== null && summaryReady && Boolean(benchmarks) && photoIn);

  // Career and Manifesto read things of their own. They are fetched once the profile has settled (the second not on a connection set to save data), and again on the first
  // sign of a press, so that either tab can be drawn whole.
  const memberId = politician.parliament_member_id;
  const needs = {
    career: { have: () => loadCareerTab.done() && peekCareerDetail(memberId) !== undefined, fetch: () => Promise.all([loadCareerTab(), loadCareerDetail(memberId)]) },
    manifesto: { have: () => Boolean(peekManifestoData(politician.id)), fetch: () => loadManifestoData(politician.id) },
  };
  const prepare = (key) => { needs[key]?.fetch().catch(() => {}); };
  useEffect(() => {
    if (!ready) return undefined;
    const timer = window.setTimeout(() => {
      Promise.all([loadCareerTab(), loadCareerDetail(memberId)]).catch(() => {});
      if (!navigator.connection?.saveData) loadManifestoData(politician.id).catch(() => {});
    }, 1200);
    return () => window.clearTimeout(timer);
  }, [ready, memberId, politician.id]);

  // What is wanted is usually here, and the pill and the view change in one step. If it is still on its way the old view stays for up to 0.7 seconds rather than
  // giving way to a "Loading" line and jumping again.
  const pickTab = (key) => {
    pressed.current = key;
    const show = () => {
      if (pressed.current !== key) return;
      withScrollPreserved(() => { setActiveTab(key); setShownTab(key); setSwapped(true); });
    };
    if (!needs[key] || needs[key].have()) {
      show();
      return;
    }
    setActiveTab(key);
    Promise.race([needs[key].fetch(), new Promise((done) => window.setTimeout(done, 700))]).then(show, show);
  };

  const claims = politician.ipsa_expenses?.claims ?? [];

  const filteredInterests = useMemo(() => {
    if (shownTab === "donations") return interests.filter((item) => item.value_amount != null);
    if (shownTab === "roles") return stillCurrent(interests).filter((item) => ONGOING_ROLE_CATEGORIES.includes(item.category));
    if (shownTab === "family") return currentFirst(interests.filter((item) => FAMILY_AND_PROPERTY.test(item.category ?? "")));
    return currentFirst(interests);
  }, [interests, shownTab]);

  const totalDeclaredValue = useMemo(() => totalOf(interests), [interests]);

  const office = timeInOffice(politician.membership_start_date);
  const color = partyColour(politician.party_colour, COLORS.inkSoft);
  const partyChangeNote = usePartyChange(politician);

  return (
    <>
    {!ready && <MpWaiting />}
    <motion.div
      key={politician.id}
      className="mp-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: ready ? 1 : 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      // Laid out, so its photo and figures load, but taking no room and not seen until it is complete.
      style={ready ? { padding: PAGE_PADDING } : { height: 0, overflow: "hidden", visibility: "hidden" }}
    >
      <HeroBand crumbs={[<button key="b" type="button" className="crumb-btn" onClick={onBack}>All MPs</button>, <span key="n" className="mp-crumb" title={politician.name}>{politician.name}</span>]} accent={color} wide maxWidth={1200}>
        <div className="mp-band">
          {politician.thumbnail_url && !avatarErrored ? (
            <div className="mp-band-photo" style={{ boxShadow: `0 0 0 3px ${color}` }}>
              <FaceImg loading="eager" src={politician.thumbnail_url} size={140} onError={() => setAvatarErrored(true)} onLoad={() => setAvatarLoaded(true)} style={{ opacity: avatarLoaded ? 1 : 0, transition: "opacity 0.25s ease" }} />
            </div>
          ) : (
            <div className="mp-band-photo" style={{ boxShadow: `0 0 0 3px ${color}`, fontFamily: FONT_DISPLAY, fontSize: 32, fontWeight: 700, color: "#fff", background: color === "#FFFFFF" ? "#444" : "rgba(255,255,255,0.12)" }}>
              {initials(politician.name)}
            </div>
          )}
          <div className="mp-band-text">
            <h1 className="page-hero-title mp-band-title">{politician.name}</h1>
            <ul className="mp-band-meta">
              <li className="mp-pill">
                <i aria-hidden="true" style={{ background: color }} />
                {politician.party}
              </li>
              <li>
                <button
                  type="button"
                  className="mp-pill mp-pill-link"
                  onClick={() => { navigate(`#/constituency/${encodeURIComponent(politician.constituency)}`); }}
                  title="See how this constituency voted and what people there are petitioning for"
                >
                  <IconPinHome size={15} />
                  {politician.constituency}
                </button>
              </li>
            </ul>
            {(office || totalDeclaredValue > 0) && (
              <p className="mp-facts">
                {office && <span>MP for <b>{office}</b></span>}
                {totalDeclaredValue > 0 && <span><b>£{Math.round(totalDeclaredValue).toLocaleString("en-GB")}</b> declared money</span>}
              </p>
            )}
            <div className="mp-band-actions">
              <ShareButton
                filename={`${politician.name}-report-card`}
                label="Share report card"
                size={[1200, 1300]}
                getSpec={async () => {
                  const [careers, rows, questions, money, detail, result, speaking] = await Promise.all([
                    import("../data/mpCareers.json").then((m) => m.default),
                    fetchAllRows(() => supabase.from("voting_records").select("title, date, voted_with_party_majority").eq("politician_id", politician.id).order("date", { ascending: false })).catch(() => []),
                    supabase.from("written_questions").select("*", { count: "exact", head: true }).eq("politician_id", politician.id).then((r) => r.count ?? 0).catch(() => 0),
                    topSources(interests, 4),
                    loadCareerDetail(politician.parliament_member_id).catch(() => null),
                    import("../data/constituencies.json").then((m) => Object.values(m.default.constituencies).find((c) => c.mp?.memberId === politician.parliament_member_id) ?? null).catch(() => null),
                    mpSpeaking().then((m) => m.default.members?.[politician.parliament_member_id] ?? null).catch(() => null),
                  ]);
                  const counted = rows.filter((r) => r.voted_with_party_majority !== null && r.voted_with_party_majority !== undefined);
                  const votes = counted.length ? { cast: counted.length, withParty: counted.filter((r) => r.voted_with_party_majority).length, against: counted.filter((r) => !r.voted_with_party_majority).map((r) => ({ title: r.title, date: r.date })), hasParty: !/^(independent|speaker)/i.test(politician.party ?? "") } : null;
                  return mpReportSpec({ politician, career: careers.mps[politician.parliament_member_id], detail, result, speaking, votes, interests, expenses: politician.ipsa_expenses ?? null, committees: myCommittees.map((c) => c.name), questions, topSources: money, link: window.location.href });
                }}
                style={{ color: "#fff", background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.45)", borderRadius: 999, minHeight: 44, padding: "0 17px", fontSize: 14 }}
              />
              <button
                type="button"
                className="mp-band-star"
                onClick={() => setWatched(toggleWatch(politician))}
                aria-pressed={watched}
                title={watched ? "Remove from your watchlist" : "Add to your watchlist"}
                aria-label={watched ? "Remove from your watchlist" : "Add to your watchlist"}
              >
                <IconStar size={17} filled={watched} />
                {watched ? "Watching" : "Watch this MP"}
              </button>
            </div>
          </div>
          <SeatMap constituency={politician.constituency} colour={color} />
        </div>
      </HeroBand>

      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <div style={{ paddingBottom: 18, borderBottom: `1px solid ${COLORS.hairline}`, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: 10 }}>
          <PartyChangeNote change={partyChangeNote} style={{ margin: "0 auto", maxWidth: 560 }} />
          <DeclaredMeaning politician={politician} total={totalDeclaredValue} />
          <SectionDivider />
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "6px 22px", paddingTop: 14 }}>
          {interests.length > 0 && (
            <DownloadCsvButton
              label="Download their declared interests (CSV)"
              slug={`${politician.name}-declared-interests`}
              columns={interestColumns(() => politician)}
              rows={interests}
            />
          )}
          <DownloadCsvButton
            label="Download their voting record (CSV)"
            slug={`${politician.name}-votes`}
            columns={voteColumns(politician)}
            loadRows={() => fetchAllRows(() => supabase.from("voting_records").select("*").eq("politician_id", politician.id).order("date", { ascending: false }))}
          />
        </div>

        <MpSummary
          politician={politician}
          interests={interests}
          interestsLoading={loading}
          interestsFailed={interestsFailed}
          gifts={gifts}
          committees={myCommittees}
          onReady={setSummaryReady}
        />

        <PageGuide viewKey="mp" style={{ marginTop: 20 }} />

        <ProfileGrid
          leftFull={shownTab === "career"}
          view={shownTab}
          alignTo="FundingBySectorBox"
          left={(
            <>
            <div
              className="mp-bill-track mp-filters"
              style={{ position: "relative", display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 2, paddingBottom: 12, overflowX: "auto" }}
            >
              {DETAIL_TABS.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => pickTab(tab.key)}
                  onPointerEnter={() => prepare(tab.key)}
                  onFocus={() => prepare(tab.key)}
                  style={{
                    position: "relative",
                    flexShrink: 0,
                    fontFamily: FONT_BODY,
                    fontSize: 13.5,
                    fontWeight: 600,
                    padding: "8px 10px",
                    borderRadius: 999,
                    border: "none",
                    cursor: "pointer",
                    background: "transparent",
                    color: activeTab === tab.key ? "#fff" : COLORS.inkSoft,
                    zIndex: 1,
                  }}
                >
                  {activeTab === tab.key && (
                    <motion.span
                      layoutId="detail-tab-pill"
                      transition={{ type: "spring", stiffness: 500, damping: 45 }}
                      style={{ position: "absolute", inset: 0, background: COLORS.accent, borderRadius: 999, zIndex: -1 }}
                    />
                  )}
                  {tab.label}
                </button>
              ))}
            </div>

            <div key={shownTab} className="mp-panel" data-swap={swapped ? "1" : undefined}>
              {shownTab === "claims" ? (
                <ClaimsTabContent politician={politician} claims={claims} />
              ) : shownTab === "gifts" ? (
                <GiftsTabContent gifts={gifts} failed={giftsFailed} />
              ) : shownTab === "manifesto" ? (
                <ManifestoTabContent politician={politician} />
              ) : shownTab === "career" ? (
                <Suspense fallback={<div style={{ fontFamily: FONT_BODY, color: COLORS.inkSoft, padding: "20px 0" }}>Loading career…</div>}>
                  <CareerTab politician={politician} />
                </Suspense>
              ) : (
                <>
                  {loading && <div style={{ fontFamily: FONT_BODY, color: COLORS.inkSoft }}>Loading declared interests…</div>}

                  {!loading && interestsFailed && <LoadFailedNote item="declared financial interests" />}

                  {!loading && !interestsFailed && filteredInterests.length === 0 && (
                    <div style={{ fontFamily: FONT_BODY, fontSize: 13.5, color: COLORS.inkSoft, textAlign: "center", padding: "20px 0" }}>
                      {interests.length === 0
                        ? "No declared financial interests found for this MP."
                        : `No entries in "${DETAIL_TABS.find((t) => t.key === shownTab)?.label}" for this MP.`}
                    </div>
                  )}

                      <FoldList style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                      {filteredInterests.map((item) => {
                        const meta = categoryMeta(item.category);
                        return (
                          <div
                            key={item.id}
                            className="contrib glow"
                            style={{ "--k": meta.color }}
                          >
                            <span aria-hidden="true" className="contrib-bar" />
                            <div className="contrib-icon" style={{ color: readable(meta.color) }}>
                              <meta.Icon size={20} />
                            </div>
                            <div className="contrib-main">
                              <div style={{ fontFamily: FONT_BODY, fontWeight: 700, fontSize: 13, color: readable(meta.color), marginBottom: 5 }}>
                                {shortCategory(item.category)}
                              </div>
                              <div style={{ fontFamily: FONT_BODY, fontSize: 17, fontWeight: 500, color: COLORS.ink, lineHeight: 1.4 }}>
                                {stripTrailingAmount(item.summary)}
                              </div>
                              {item.ended && <div style={{ marginTop: 6, fontSize: 13.5, fontWeight: 700, color: COLORS.inkSoft, fontFamily: FONT_BODY }}>{endedNote(item, formatDate)}</div>}
                              <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 8, marginTop: 8, fontSize: 13.5, color: COLORS.inkSoft }}>
                                {item.date_registered && <span style={{ fontFamily: FONT_BODY }}>Registered {formatDate(item.date_registered)}</span>}
                                {caveats(item).map((c) => <span key={c} style={{ fontFamily: FONT_BODY }}>({c})</span>)}
                                {item.source_url && (
                                  <a href={item.source_url} target="_blank" rel="noreferrer" style={{ color: COLORS.inkSoft, fontFamily: FONT_BODY, textDecoration: "underline", textUnderlineOffset: 3 }}>
                                    source ↗<span className="sr-only"> (opens in a new tab)</span>
                                  </a>
                                )}
                              </div>
                            </div>
                            {item.value_amount && (
                              <div className="contrib-amount" style={{ color: readable(meta.color) }}>
                                {exactPounds(item.value_amount)}{rate(item)}
                              </div>
                            )}
                            {/* below the heading row and the full width of the card, so labelled rows have room */}
                            {item.detail && <RegisterLines lines={item.detail} />}
                          </div>
                        );
                      })}
                      </FoldList>
                </>
              )}
            </div>
            </>
          )}
          cards={[
            <MpMoneyProfile key="MpMoneyProfile" interests={interests} loading={loading} />,
            <MinisterBox key="MinisterBox" memberId={politician.parliament_member_id} />,
            <MpSharesBox key="MpSharesBox" politician={politician} />,
            <BiographyBox key="BiographyBox" politician={politician} />,
            <CurrentRolesBox key="CurrentRolesBox" interests={interests} />,
            <FundingBySectorBox key="FundingBySectorBox" interests={interests} />,
            <MoneyAndVotesBox key="MoneyAndVotesBox" politician={politician} interests={interests} />,
            <CommitteeConflictsBox key="CommitteeConflictsBox" interests={interests} myCommittees={myCommittees} />,
            <CrossRegisterBox key="CrossRegisterBox" interests={interests} gifts={gifts} />,
            <CabinetRoleBox key="CabinetRoleBox" politician={politician} />,
            <VotingSummaryBox key="VotingSummaryBox" politician={politician} onNavigate={onNavigate} />,
            <RebellionRateBox key="RebellionRateBox" politician={politician} />,
            <RecentActivityBox key="RecentActivityBox" politician={politician} onNavigate={onNavigate} />,
            <StandardsBox key="StandardsBox" politician={politician} />,
            <NewsBox key="NewsBox" politician={politician} />,
            // Last but one: it appears only once its data has arrived and so pushes down whatever follows it, which here is only the contact card.
            <Suspense key="MinisterTripsBox" fallback={null}><MinisterTripsBox name={politician.name} /></Suspense>,
            <ContactBox key="ContactBox" politician={politician} />,
          ]}
        />
      </div>
    </motion.div>
    </>
  );
}
