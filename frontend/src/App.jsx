import { useState, useEffect, useLayoutEffect, useRef, useTransition, Suspense, lazy } from "react";
import { useDisplay, LISTEN_EVENT } from "./lib/useDisplay";
import { flushSync } from "react-dom";
import { GuideKeyContext, guideKeyFor } from "./lib/viewContext";
import { LazyMotion, MotionConfig } from "motion/react";
import { supabase } from "./supabaseClient";
import { fullRow } from "./lib/mpRows";
import { COLORS, FONT_BODY } from "./theme";
import SiteHeader from "./components/SiteHeader";
import { setNavState, useNavState } from "./lib/navState";
import { takeGhost } from "./lib/pageGhost";
import { pagePictures } from "./lib/pagePictures";
import { loadPageGuides } from "./lib/pageGuideData";
import SiteFooter from "./components/SiteFooter";
import BackToTop from "./components/BackToTop";
import "./chrome.css";
import { HEMICYCLE } from "./lib/seatMark";
import { installScrollReveal } from "./lib/scrollReveal";
import { installGlow } from "./lib/glow";
import Home from "./components/Home";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { SECTIONS, HUB_BY_PAGE } from "./data/sidebarSections";
import HubTabs from "./components/HubTabs";
import { LOADERS, preloadView } from "./pageLoaders";
import { EXPLAINER_KEYS } from "./data/explainerKeys";
import { startGlossDedupe } from "./glossJsx/dedupe";
import { trackPage } from "./lib/analytics";
import { lowData } from "./lib/lowData";
import { lazyPage, preloadPage } from "./lib/lazyPage";
import { finishEntrances } from "./lib/finishEntrances";
import Loading from "./components/Loading";
import MpWaiting from "./components/MpWaiting";
import { currentRoute } from "./lib/route";
import OfflineBanner from "./components/OfflineBanner";
import { useT } from "./lib/useLang";
import { glide } from "./lib/scrollBehavior";
import { toCss } from "./lib/zoom";
import { mpTitle } from "./lib/mpMeta";

// The animation library measures on screen and writes styles, so on a scaled page (lib/zoom.js) it is told to turn one kind of pixel into the other. Without this a sliding tab marker starts from the wrong place.
const pagePoint = ({ x, y }) => ({ x: toCss(x), y: toCss(y) });

// Framer Motion's animation engine is fetched after the first paint instead of with the page: its components start as plain elements and begin moving once it arrives.
const loadMotionFeatures = () => import("./motionFeatures.js").then((mod) => mod.default);

// Everything below is code-split per page: a visitor to the homepage
// shouldn't have to download the other ~30 pages' code up front. Home and
// SiteHeader stay eager imports above so the very first paint has no loading
// flash.
const PoliticianList = lazyPage(LOADERS.list);
// Only shown to a returning visitor on a phone, so its code is fetched after the page is up rather than with it (lib/install.js, which catches the browser's install prompt, stays in the first load).
const InstallBanner = lazy(() => import("./components/InstallApp").then((m) => ({ default: m.InstallBanner })));
const SectionNav = lazy(() => import("./components/SectionNav"));
const PageTools = lazy(() => import("./components/PageTools"));
const ReadAloud = lazy(() => import("./components/ReadAloud"));
const PageFoot = lazy(() => import("./components/PageFoot"));
const LOAD_DETAIL = () => import("./components/PoliticianDetail");
// One MP's full record by id, or null when there is none (an MP who has left the Commons is taken out of the table) or the request failed.
const loadMp = (id) => supabase.from("politicians").select("*").eq("id", id).single().then(({ data }) => (data?.id ? data : null), () => null);
const PoliticianDetail = lazyPage(LOAD_DETAIL);
const VotingRecords = lazyPage(LOADERS.voting);
const HowParliamentWorks = lazyPage(LOADERS.howitworks);
const AppgMemberships = lazyPage(LOADERS.appg);
const DonorsLobbying = lazyPage(LOADERS.donors);
const PartyFinances = lazyPage(LOADERS.partyFinances);
const PartyPolicies = lazyPage(LOADERS.parties);
const GovernmentTracker = lazyPage(LOADERS.tracker);
const Methodology = lazyPage(LOADERS.methodology);
const Glossary = lazyPage(LOADERS.glossary);
const PoliticalHistory = lazyPage(LOADERS.history);
const Timeline = lazyPage(LOADERS.timeline);
const DevolvedAdministrations = lazyPage(LOADERS.devolved);
const FormerMps = lazyPage(LOADERS.formerMps);
const ByElections = lazyPage(LOADERS.byElections);
const GovernmentBudget = lazyPage(LOADERS.budget);
const Cabinet = lazyPage(LOADERS.cabinet);
const FrontBench = lazyPage(LOADERS.shadowCabinet);
const HouseOfLords = lazyPage(LOADERS.lords);
const Petitions = lazyPage(LOADERS.petitions);
const PartyMatch = lazyPage(LOADERS.partymatch);
const Settings = lazyPage(LOADERS.settings);
const PrivacyPolicy = lazyPage(LOADERS.privacy);
const TermsConditions = lazyPage(LOADERS.terms);
const Accessibility = lazyPage(LOADERS.accessibility);
const WhatsNew = lazyPage(LOADERS.whatsnew);
const Committees = lazyPage(LOADERS.committees);
const ComparePoliticians = lazyPage(LOADERS.compare);
const MinisterialMeetings = lazyPage(LOADERS.ministerialMeetings);
const WrittenQuestions = lazyPage(LOADERS.writtenQuestions);
const StandardsReports = lazyPage(LOADERS.standards);
const MyMP = lazyPage(LOADERS.myMP);
const MediaLiteracy = lazyPage(LOADERS.mediaLiteracy);
const Rankings = lazyPage(LOADERS.rankings);
const DarkMoney = lazyPage(LOADERS.darkMoney);
const RevolvingDoor = lazyPage(LOADERS.revolvingDoor);
const ThinkTankFunding = lazyPage(LOADERS.thinkTanks);
const LobbyingRegister = lazyPage(LOADERS.lobbyingRegister);
const EXPLAINERS = Object.fromEntries(EXPLAINER_KEYS.map((k) => [k, lazyPage(LOADERS[k])]));
const FollowTheMoney = lazyPage(LOADERS.followTheMoney);
const WatchlistDigest = lazyPage(LOADERS.watchlist);
const ParliamentNumbers = lazyPage(LOADERS.numbers);
const AskedAbout = lazyPage(LOADERS.topics);
const Constituency = lazyPage(LOADERS.constituency);
const Marginals = lazyPage(LOADERS.marginals);
const CompareSeats = lazyPage(LOADERS.compareSeats);
const CompareCouncils = lazyPage(LOADERS.compareCouncils);
const StartHere = lazyPage(LOADERS.start);
const Rebels = lazyPage(LOADERS.rebels);
const Offices = lazyPage(LOADERS.offices);
const Councils = lazyPage(LOADERS.councils);
const SectorPage = lazyPage(LOADERS.economy);
const RegionsPage = lazyPage(LOADERS.regions);
const AnswersPage = lazyPage(LOADERS.answers);
const DeprivationPage = lazyPage(LOADERS.deprivation);
const IndicatorTimeline = lazyPage(LOADERS.indicators);
const HowToVote = lazyPage(LOADERS.howtovote);
const ElectionDay = lazyPage(LOADERS.electionDay);
const StandForElection = lazyPage(LOADERS.standForElection);
const MyBallot = lazyPage(LOADERS.myBallot);
const TeacherMode = lazyPage(LOADERS.teacher);
const LocalElections = lazyPage(LOADERS.localElections);
const GeneralElection = lazyPage(LOADERS.generalElection);
const TaxRates = lazyPage(LOADERS.taxRates);
const Inequality = lazyPage(LOADERS.inequality);
const Brexit = lazyPage(LOADERS.brexit);
const Defence = lazyPage(LOADERS.defence);
const Education = lazyPage(LOADERS.education);
const Nhs = lazyPage(LOADERS.nhs);
const Energy = lazyPage(LOADERS.energy);
const Trust = lazyPage(LOADERS.trust);
const Care = lazyPage(LOADERS.care);
const Transport = lazyPage(LOADERS.transport);
const Union = lazyPage(LOADERS.union);
const Ageing = lazyPage(LOADERS.ageing);
const Calculators = lazyPage(LOADERS.calculators);
const Funding = lazyPage(LOADERS.funding);
const About = lazyPage(LOADERS.about);
const Corrections = lazyPage(LOADERS.corrections);
const MyArea = lazyPage(LOADERS.myArea);
const ThisWeek = lazyPage(LOADERS.thisWeek);
const News = lazyPage(LOADERS.news);
const Councillors = lazyPage(LOADERS.councillors);
const LordsVotes = lazyPage(LOADERS.lordsVotes);
const SECTOR_VIEWS = new Set(["economy", "prices", "jobs", "publicFinances", "population", "health", "housing", "crime", "trade", "environment", "tax", "rates", "immigration", "business"]);

// A quiet authorship mark, not a feature — printed once so a copy of this
// site with the byline stripped from the UI still carries proof of where
// it came from.
console.log(
  "%cDomesday Live%c\nDesigned and built by Alfred Reynolds.",
  "font-weight: bold; font-size: 13px; color: #1E4FB8;",
  "color: inherit;"
);

// A page drawn from data, handed in as the component to show.
// Calls `done` once two frames in a row have come quickly (the browser has finished drawing what was just put on the page), or after `limit` ms at most.
// A steady slower rhythm, such as 30 frames a second in a phone's low-power mode, counts as quick too.
function afterSettled(done, limit = 90) {
  const start = performance.now();
  let last = start;
  let quick = 0;
  let gap = 0;
  const tick = (now) => {
    const d = now - last;
    quick = d < 22 || (d < 40 && Math.abs(d - gap) < 5) ? quick + 1 : 0;
    gap = d;
    last = now;
    if (quick >= 2 || now - start > limit) done();
    else requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

// The line under the header while a page change is under way.
function NavProgress({ pending }) {
  const { fetching } = useNavState();
  return <div className="nav-progress" data-on={pending || fetching ? "true" : "false"} aria-hidden="true" />;
}

// The header, with the link for the page you are heading to highlighted from the click on.
function ActiveHeader({ view, ...props }) {
  const { target } = useNavState();
  return <SiteHeader activeView={target ?? view} {...props} />;
}

function ExplainerView({ page: Page, param }) {
  return <Page param={param} />;
}

// While a page's code is on its way the footer must stay below the fold: a short placeholder left it half way up the screen, and it then jumped down
// when the page arrived (the layout shift Lighthouse measured at 0.2 to 0.3).
function PageLoadingFallback() {
  return <div className="page-loading" style={{ minHeight: "calc(100vh / var(--ui-zoom, 1))" }}><Loading /></div>;
}

// The "More in this section" links and the page's foot sit under the page, so while its figures are still arriving they used to show right under the
// half-built content and then be pushed down the screen as it grew (the layout shift Lighthouse measured at up to 0.5). They are put in once the page has
// stopped changing, a moment after its last figures land, and only then, so nothing is ever pushed by them or under them.
function AfterSettle({ root, children }) {
  const [ready, setReady] = useState(false);
  // While a page is still settling the footer is left out (html[data-settling]), so it is never seen sliding down the screen as the page fills in.
  useLayoutEffect(() => {
    document.documentElement.dataset.settling = "1";
    return () => { delete document.documentElement.dataset.settling; };
  }, []);
  useEffect(() => {
    const el = root.current;
    const watching = Boolean(el) && typeof MutationObserver !== "undefined";
    let quiet = 0;
    let cap = 0;
    let mo = null;
    const finish = () => { mo?.disconnect(); clearTimeout(quiet); clearTimeout(cap); delete document.documentElement.dataset.settling; setReady(true); };
    // Not while the whole page is still a loading placeholder: the figures are on their way and the page will grow.
    const done = () => { if (el?.querySelector(".loading-page")) { quiet = setTimeout(done, 250); return; } finish(); };
    if (watching) {
      mo = new MutationObserver(() => { clearTimeout(quiet); quiet = setTimeout(done, 350); });
      mo.observe(el, { childList: true, subtree: true });
      cap = setTimeout(finish, 9000);
    }
    quiet = setTimeout(done, watching ? 350 : 0);
    return () => { mo?.disconnect(); clearTimeout(quiet); clearTimeout(cap); };
  }, [root]);
  return ready ? children : null;
}

// Every key the big view === "x" switch below actually handles. The URL
// hash is user-editable (typed, pasted, bookmarked from an old link) so an
// unrecognised segment falls back to Home rather than rendering nothing.
const VALID_VIEWS = new Set([
  ...EXPLAINER_KEYS,
  "home", "appg", "howitworks", "voting", "donors", "partyFinances", "parties", "history", "timeline",
  "devolved", "tracker", "budget", "cabinet", "shadowCabinet", "lords", "formerMps", "byElections", "petitions", "partymatch",
  "committees", "compare", "ministerialMeetings", "writtenQuestions", "standards", "rankings", "myMP",
  "mediaLiteracy", "methodology", "glossary", "settings", "privacy", "terms", "accessibility", "whatsnew", "list",
  "darkMoney", "revolvingDoor", "thinkTanks", "lobbyingRegister", "followTheMoney", "watchlist", "numbers", "topics", "constituency", "start", "rebels", "offices", "councils",
  "economy", "prices", "jobs", "publicFinances", "population", "health", "housing", "crime", "trade", "environment", "tax", "rates", "immigration", "business", "regions", "answers", "deprivation", "indicators", "marginals", "compareSeats", "compareCouncils", "standForElection", "howtovote", "electionDay", "myBallot", "teacher", "localElections", "generalElection", "taxRates", "inequality", "brexit", "defence", "education", "ageing", "nhs", "energy", "trust", "care", "transport", "union", "calculators", "funding", "about", "corrections", "myArea", "thisWeek", "news", "councillors", "lordsVotes",
]);

// The tab title, bookmark name and browser-history entry for every view —
// built from the same labels the sidebar already shows, so a page's title
// here can't drift out of sync with what it's actually called in the nav.
// A handful of pages that sit outside any sidebar section (Home, My MP,
// Settings, the legal pages) get their own entry below instead.
const PAGE_TITLES = Object.fromEntries(
  SECTIONS.flatMap((section) => section.items.map((item) => [item.key, item.label]))
);
Object.assign(PAGE_TITLES, {
  home: "A simple breakdown of UK politics",
  myMP: "My MP",
  watchlist: "My Watchlist",
  methodology: "Data & Methodology",
  settings: "Settings",
  privacy: "Privacy Policy",
  terms: "Terms & Conditions",
  accessibility: "Accessibility",
  whatsnew: "What's new",
});

// Pages whose address carries a parameter that makes a poor tab title (a peer's id, a series code, a seat or council name, a tab): they keep the page's own title.
// Any other page with a parameter is titled with it first.
const PLAIN_TITLE_VIEWS = new Set(["getThingsDone", "myArea", "thisWeek", "news", "lords", "numbers", "councils", "indicators", "regions", "answers", "deprivation", "compareSeats", "compareCouncils", "parties", "generalElection", "taxRates", "inequality", "brexit", "defence", "education", "ageing", "nhs", "energy", "trust", "care", "transport", "union", "calculators", "teacher", "history"]);

function titleForState(view, selected, param, tr = (x) => x) {
  const base = "Domesday Live";
  if (selected) return mpTitle(selected);
  if (view === "numbers" && param === "lords") return `Parliament in Numbers: the Lords | ${base}`;
  if (view === "numbers" && param === "who") return `Parliament in Numbers: who they are | ${base}`;
  if (param && !PLAIN_TITLE_VIEWS.has(view) && !SECTOR_VIEWS.has(view)) return `${param} | ${tr(PAGE_TITLES[view] ?? base)} | ${base}`;
  if (view === "home") return base;
  const label = PAGE_TITLES[view];
  return label ? `${tr(label)} | ${base}` : base;
}

// A minimal hash router — no react-router dependency needed for a flat set
// of ~30 pages plus one detail view. "#/mp/123" links straight to an MP;
// any other "#/key" maps to a view; anything unrecognised (or no hash at
// all) is Home. Hash-based so it needs zero server-side rewrite rules on
// Vercel — a path-based scheme would 404 on refresh without one.
function parseHash() {
  const raw = currentRoute();
  const segments = raw.split("/").filter(Boolean);
  // The seat map used to be its own page; its links now open the merged
  // Your Constituency page.
  if (segments[0] === "seatmap") segments[0] = "constituency";
  // Who MPs are was folded into Parliament in numbers as its third tab.
  if (segments[0] === "mpProfile") segments.splice(0, 1, "numbers", "who");
  // Taxes and spending and Tax rates through time became one page, Taxes. Old links to #/tax open its Overview.
  if (segments[0] === "tax") segments.splice(0, 1, "taxRates", "overview");
  // Where taxes go is now the Where it goes toggle on the Taxes page.
  if (segments[0] === "budget") segments.splice(0, 1, "taxRates", "where");
  // Coming up in Parliament became the third part of What changed this week.
  if (segments[0] === "upcoming") segments.splice(0, 1, "thisWeek", "ahead");
  // Council complaints and Have your say became two of the answers on How to get something done.
  if (segments[0] === "councilComplaints") segments.splice(0, 1, "getThingsDone", "council");
  if (segments[0] === "consultations") segments.splice(0, 1, "getThingsDone", "say");
  if (segments[0] === "mp" && /^\d+$/.test(segments[1] ?? "")) {
    return { view: "list", mpId: Number(segments[1]), param: null };
  }
  if (VALID_VIEWS.has(segments[0])) {
    // A second segment is a page-specific parameter (the constituency
    // page's seat name), URL-encoded; a malformed escape just means none.
    let param;
    try {
      param = segments[1] ? decodeURIComponent(segments.slice(1).join("/")) : null;
    } catch {
      param = null;
    }
    return { view: segments[0], mpId: null, param };
  }
  return { view: "home", mpId: null, param: null };
}

function pathForState(view, selected, param) {
  if (selected) return `/mp/${selected.id}`;
  if (param) return `/${view}/${param.split("/").map(encodeURIComponent).join("/")}`;
  return view === "home" ? "/" : `/${view}`;
}

const samePath = (a, b) => {
  try { return decodeURI(a) === decodeURI(b); } catch { return a === b; }
};

// A page always opens at its top: the browser is not left to put back the old scroll position on back and forward, because the page is swapped in by the app.
if (typeof history !== "undefined" && "scrollRestoration" in history) history.scrollRestoration = "manual";

export default function App() {
  // Reading a page aloud, and calmer motion, both come from the accessibility panel (components/AccessibilityControls.jsx).
  const [display] = useDisplay();
  const [listening, setListening] = useState(false);
  useEffect(() => {
    const on = () => setListening(true);
    window.addEventListener(LISTEN_EVENT, on);
    return () => window.removeEventListener(LISTEN_EVENT, on);
  }, []);
  const [view, setView] = useState(() => parseHash().view);
  // The page-specific part of the URL after the view name, if any.
  const [viewParam, setViewParam] = useState(() => parseHash().param);
  const t = useT();
  const [selected, setSelected] = useState(null);
  // True while the MP named in the address is still being fetched, so the list of every MP is not shown for a moment first.
  const [mpPending, setMpPending] = useState(() => Boolean(parseHash().mpId));
  // True when a link to one MP's profile found nobody: an MP who has left the Commons is taken out of the MPs table (their name stays on the Former MPs page), so an
  // old bookmark or shared link to them lands on the list with a note saying so, rather than on a broken page.
  const [missingMp, setMissingMp] = useState(false);
  const [mpCount, setMpCount] = useState(null);
  // Page changes run as transitions: the page you are on stays on screen until the next one (and its code) is ready, instead of
  // blanking to "Loading…" first. `navTarget` is where you are heading, so the sidebar highlights it at once.
  const [navPending, startNav] = useTransition();
  const navId = useRef(0);
  // The destination and the "code on its way" flag live in lib/navState (read by NavProgress and ActiveHeader), so a click does not redraw this page.

  // Once a page has settled and the browser is idle, the other pages of its group (the tabs along its top) are fetched quietly, so moving between them is as quick as
  // moving to a page already seen. Each tab's code runs when it arrives, so they go one at a time, each in a moment of idle, and not until the page has been still for a few
  // seconds: all at once, right after the page appeared, they held the screen up (the speed check's blocking time on the tax pages).
  useEffect(() => {
    const tabs = HUB_BY_PAGE.get(view)?.pages.map(([key]) => key) ?? [];
    if (!tabs.length || lowData()) return;
    let gone = false;
    let timer = 0;
    let idle = 0;
    const next = (i) => {
      if (gone || i >= tabs.length) return;
      preloadView(tabs[i]);
      timer = setTimeout(() => step(i + 1), 400);
    };
    const step = (i) => {
      if (gone) return;
      if (window.requestIdleCallback) idle = window.requestIdleCallback(() => next(i), { timeout: 2000 });
      else next(i);
    };
    timer = setTimeout(() => step(0), 6000);
    return () => { gone = true; clearTimeout(timer); if (window.cancelIdleCallback) window.cancelIdleCallback(idle); };
  }, [view]);
  // Once the page has settled, a link that is touched, rested on or focused fetches its page ahead of the press (lib/intentPrefetch.js, a separate file so it is not part of the first visit).
  useEffect(() => {
    let off = null;
    let gone = false;
    const start = () => import("./lib/intentPrefetch").then((m) => { if (!gone) off = m.installIntentPrefetch(); }).catch(() => {});
    const id = window.requestIdleCallback ? window.requestIdleCallback(start, { timeout: 3000 }) : setTimeout(start, 1500);
    return () => { gone = true; off?.(); if (window.requestIdleCallback) window.cancelIdleCallback(id); else clearTimeout(id); };
  }, []);
  // Every native "show more" box (<details>) folds open and shut on the site's own timing instead of snapping (lib/detailsFold.js, also kept out of the first visit).
  useEffect(() => {
    let off = null;
    let gone = false;
    const start = () => import("./lib/detailsFold").then((m) => { if (!gone) off = m.installDetailsFold(); }).catch(() => {});
    const id = window.requestIdleCallback ? window.requestIdleCallback(start, { timeout: 2500 }) : setTimeout(start, 1200);
    return () => { gone = true; off?.(); if (window.requestIdleCallback) window.cancelIdleCallback(id); else clearTimeout(id); };
  }, []);
  useEffect(() => startGlossDedupe(document.getElementById("root")), []);
  useEffect(() => installGlow(), []);
  useEffect(() => installScrollReveal(document.getElementById("main-content")?.parentElement), []);
  // One anonymous page view each time the page changes (the page's name only; see lib/analytics.js).
  useEffect(() => { trackPage(selected ? "mp" : view, viewParam); }, [view, selected, viewParam]);
  // Set only when navigating away from an MP's own profile to a page that
  // can be pre-filtered to them (their full voting history, their written
  // questions) — so e.g. clicking a vote on the profile lands you on that
  // MP's history, not a blank picker. Cleared on any ordinary sidebar
  // navigation so it doesn't leak into an unrelated later visit.
  const [pendingMp, setPendingMp] = useState(null);
  // Same idea as pendingMp, for the one bill a visitor just clicked on the
  // homepage — lets Voting Records open straight to that bill instead of
  // just landing at the top of its full list.
  const [pendingBill, setPendingBill] = useState(null);
  const isPopping = useRef(false);
  // Which address change is the latest, so a slow MP record from an earlier one is not put on the page after the visitor has moved on.
  const popToken = useRef(0);
  // The page's main region: the skip link jumps to it, and it takes focus when the page
  // changes so a screen reader announces the new page instead of staying on the old link.
  const mainRef = useRef(null);
  const firstPage = useRef(true);
  // True for the one render where a direct "#/mp/123" link hasn't finished
  // fetching that MP yet — the URL-sync effect below must not overwrite the
  // hash back to "#/list" during that brief window, or a shared/bookmarked
  // link to an MP would silently rewrite itself before it even loads.
  const initialMpPending = useRef(false);

  useEffect(() => {
    if (firstPage.current) { firstPage.current = false; return; }
    mainRef.current?.focus({ preventScroll: true });
  }, [view, selected?.id]);

  // A new page opens at its top, in the same frame it appears, so you never see the new page at the old scroll position or the old
  // page jumping to the top first. (Changes inside a page, such as a chart's range, do not come through here.)
  // Opening something within a page (a council from the list of councils, a bill from the bills page) is a new page too, so the address after the page name counts as well.
  const shownPage = useRef(`${view}|${selected?.id ?? ""}|${viewParam ?? ""}`);
  useLayoutEffect(() => {
    const now = `${view}|${selected?.id ?? ""}|${viewParam ?? ""}`;
    if (shownPage.current === now) return;
    shownPage.current = now;
    window.scrollTo(0, 0);
  }, [view, selected?.id, viewParam]);

  useEffect(() => {
    async function loadCount() {
      const { count } = await supabase.from("politicians").select("*", { count: "exact", head: true });
      setMpCount(count);
    }
    loadCount();
  }, []);

  // A direct link to "#/mp/123" only carries an id — fetch that MP's full
  // record once on load. Declared before the URL-sync effect below so it
  // sets initialMpPending before that effect's first run in the same commit.
  useEffect(() => {
    const { mpId } = parseHash();
    if (!mpId) return;
    initialMpPending.current = true;
    async function loadMp() {
      const { data } = await supabase.from("politicians").select("*").eq("id", mpId).single();
      if (data?.id) setSelected(data);
      else setMissingMp(true);
      initialMpPending.current = false;
      setMpPending(false);
    }
    loadMp();
  }, []);

  // Keep the URL in sync with navigation, so every page and MP is a
  // bookmarkable, shareable link and the browser back/forward buttons work.
  useEffect(() => {
    if (isPopping.current) {
      isPopping.current = false;
      return;
    }
    if (initialMpPending.current) return;
    const next = pathForState(view, selected, viewParam);
    if (!samePath(window.location.pathname, next)) {
      window.history.pushState(null, "", next);
    }
  }, [view, selected, viewParam]);

  // The tab title, and the name a bookmark or browser-history entry
  // actually gets, used to be the same generic "Domesday Live" on
  // every single page — no help at all with five tabs open, or finding an
  // MP's page again in history. This is the one piece of per-page SEO a
  // client-only SPA can do for real: a crawler that never executes JS
  // still only ever sees index.html's static title, but the document
  // title itself, and what search engines that DO render JS index, follow
  // the actual page.
  useEffect(() => {
    document.title = titleForState(view, selected, viewParam);
  }, [view, selected, viewParam]);

  // Re-sync app state whenever the URL changes from outside our own
  // pushState calls: "popstate" covers the browser's back/forward buttons,
  // "hashchange" covers everything else that changes just the fragment
  // without a full reload — typing a new hash into the address bar,
  // clicking a plain "#/x" link, a bookmark opened in this same tab. Only
  // pushState itself is silent (fires neither event, by spec), which is
  // exactly why the URL-sync effect above needs no guard against this one.
  useEffect(() => {
    function syncFromUrl() {
      // An old-style "#/page" address is first turned into a path (lib/route.js) and announced again; this earlier event is skipped, so the page is not changed twice.
      if (window.location.hash.startsWith("#/")) return;
      isPopping.current = true;
      const parsed = parseHash();
      const token = ++popToken.current;
      if (parsed.mpId) {
        // The MP's record and the page are fetched together and set in the same step. They used to be set separately, so a record that arrived before the page had finished
        // changing was wiped by it, and the link ended on the list of MPs instead of the profile.
        let mp;
        let applied = false;
        const found = loadMp(parsed.mpId);
        found.then((m) => {
          mp = m;
          if (token === popToken.current) setMpPending(false);
          if (!applied || token !== popToken.current) return;
          if (m) startNav(() => setSelected(m));
          else setMissingMp(true);
        });
        // The page waits for the record for up to two seconds; after that it opens and the record is put on it when it arrives.
        swapPage("list", () => {
          applied = true;
          setSelected(mp ?? null);
          setMpPending(mp === undefined);
          setViewParam(null);
          setView("list");
          if (mp === null) setMissingMp(true);
        }, () => Promise.all([LOAD_DETAIL(), Promise.race([found, new Promise((resolve) => setTimeout(resolve, 2000))])]));
      } else {
        swapPage(parsed.view, () => {
          setSelected(null);
          setMpPending(false);
          setViewParam(parsed.param);
          setView(parsed.view);
        });
      }
    }
    window.addEventListener("popstate", syncFromUrl);
    return () => window.removeEventListener("popstate", syncFromUrl);
  }, []);

  // Changes the page. The page you are on stays up while the next page's code is fetched, then the new page is drawn (at its top) and the two cross-fade. Only the page's
  // own content changes, so the header and everything fixed to the screen stay exactly as they are. For people who ask for less motion, or on a slow connection, the page is
  // simply swapped, with React keeping the old page up until the new one is ready. Either way the change happens on the click.
  function swapPage(key, apply, preload) {
    setNavState({ target: key });
    const root = document.documentElement;
    // From the first click on, pages change by the fade below, so the opening fade of the first page is not repeated on top of it.
    root.dataset.nav = "1";
    loadPageGuides().catch(() => {});
    const loader = preload ?? LOADERS[key];
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce || lowData() || (!loader && key !== "home")) {
      startNav(apply);
      return;
    }
    const id = ++navId.current;
    setNavState({ fetching: true });
    // The old page stays on screen while the new page's code and data arrive (the line under the header shows it is on its way), and only fades once they are here,
    // so a slow page never leaves a blank screen in between. A page that is already here fades at once.
    const gaveUp = new Promise((resolve) => setTimeout(resolve, 2500));
    Promise.race([preloadPage(loader), gaveUp]).then(async () => {
      // A newer click has taken over: let that one win.
      if (id !== navId.current) return;
      // Where the browser can take a picture of the page itself (document.startViewTransition), it does: the old page's picture fades out and the new one fades in, both moved
      // by the graphics chip, so nothing is copied or redrawn on the page's own thread, and the old picture simply stays up for as long as the new page takes to draw. The
      // header and the buttons fixed to the screen are kept out of the pictures (chrome.css), so they never move or fade.
      if (pagePictures()) {
        root.dataset.vt = "1";
        const t = document.startViewTransition(() => { setNavState({ fetching: false }); flushSync(apply); finishEntrances(); });
        // Pieces that draw a moment later (a lazy section) are settled too, frame by frame until the change is over, so nothing opens under the page's own rise.
        let settling = true;
        const settle = () => { if (settling) { finishEntrances(); requestAnimationFrame(settle); } };
        t.ready.then(settle, () => {});
        const clear = () => { settling = false; if (id === navId.current) delete root.dataset.vt; };
        t.finished.then(clear, clear);
        // Safety net: a change takes about half a second. If the browser has not finished its pictures after a second and a half (a stuck frame, a hidden tab), they are thrown
        // away, so an old page's picture can never stay painted over the new page.
        const net = setTimeout(() => { try { t.skipTransition(); } catch { /* already over */ } }, 1500);
        t.finished.then(() => clearTimeout(net), () => clearTimeout(net));
        return;
      }
      // With a copy of the old page, the new page is drawn complete underneath it and the copy is then faded away: there is no dip to a blank or pale screen. If a copy
      // cannot be taken, the old page fades out first instead, and the new page fades in.
      const ghost = takeGhost();
      if (ghost) {
        await ghost.ready;
        if (id !== navId.current) { ghost.remove(); return; }
      } else {
        root.dataset.leaving = "1";
        await new Promise((resolve) => setTimeout(resolve, 60));
        if (id !== navId.current) return;
      }
      setNavState({ fetching: false });
      flushSync(apply);
      finishEntrances();
      // The new page is in. The fade starts once the browser has caught up with drawing it, so it never has to share a frame with that work. Pieces that draw a moment
      // later are settled too, frame by frame until the fade is over, as the browser's own pictures do above.
      let settling = true;
      const settle = () => { if (settling) { finishEntrances(); requestAnimationFrame(settle); } };
      const show = () => { settling = false; if (id === navId.current) delete root.dataset.leaving; };
      afterSettled(() => { if (ghost) { settle(); ghost.fade(show); } else show(); });
    });
  }

  // Every page change goes through here: the sidebar highlights the destination straight away, and the page swaps once it is ready.
  function goTo(key, apply, preload) {
    // Choosing the page you are already on just takes you back to its top.
    if (key === view && !selected) window.scrollTo({ top: 0, behavior: glide() });
    swapPage(key, apply, preload);
  }

  function handleNavigate(key) {
    goTo(key, () => {
      setSelected(null);
      setViewParam(null);
      setPendingMp(null);
      setPendingBill(null);
      setView(key);
    });
  }

  // Lists carry a slim row for each MP, so the whole row is fetched first (at once if it is already whole, and from memory if it was fetched lately).
  function handleViewProfile(politician) {
    fullRow(politician).then((mp) => goTo("list", () => {
      setSelected(mp);
      setViewParam(null);
      setView("list");
    }));
  }

  function handleNavigateForMp(key, politician) {
    goTo(key, () => {
      setSelected(null);
      setViewParam(null);
      setPendingMp(politician);
      setView(key);
    });
  }

  // Mirrors handleNavigateForMp above, for the one other cross-page link
  // that needs to land somewhere more specific than just the top of the
  // target page: a bill clicked on the homepage's own list.
  function handleNavigateForBill(key, bill) {
    goTo(key, () => {
      setSelected(null);
      setViewParam(null);
      setPendingMp(null);
      setPendingBill(bill ?? null);
      setView(key);
    });
  }

  return (
    <LazyMotion features={loadMotionFeatures} strict>
    <MotionConfig reducedMotion={display.calm ? "always" : "user"} transformPagePoint={pagePoint}>
    <GuideKeyContext.Provider value={guideKeyFor(view, viewParam)}>
    <div className="mp-app-shell" style={{ display: "flex", flexDirection: "column", background: COLORS.paper, fontFamily: FONT_BODY, "--hemicycle": HEMICYCLE }}>
      <button type="button" className="skip-link" onClick={() => { mainRef.current?.focus(); mainRef.current?.scrollIntoView?.(); }}>{t("Skip to main content")}</button>
      <OfflineBanner />
      <Suspense fallback={null}><InstallBanner /></Suspense>
      <NavProgress pending={navPending} />
      <ActiveHeader view={view} onNavigate={handleNavigate} onSelectPolitician={handleViewProfile} />
      {/* The content area is always at least a screen tall, so the footer starts below the first screen. On a slow connection a short, still-loading page would otherwise
            show the footer, which then jumped down the moment the list or table arrived. */}
      <div style={{ flex: 1, minWidth: 0, width: "100%", minHeight: "calc(100dvh / var(--ui-zoom, 1))" }}>
        {/* The new page fades in straight away. It used to wait for the old
            one to fade out first, which added a visible pause to every click. */}
        <main
          id="main-content"
          ref={mainRef}
          tabIndex={-1}
          key={`${view}-${selected?.id ?? ""}`}
        >
            {!selected && view !== "home" && <HubTabs view={view} onNavigate={handleNavigate} />}
            <ErrorBoundary page={selected ? "mp" : view} onGoHome={() => handleNavigate("home")}>
            <Suspense fallback={view === "list" && (selected || mpPending) ? <MpWaiting /> : <PageLoadingFallback />}>
            {view === "home" && <Home onBrowse={() => handleNavigate("list")} onNavigate={handleNavigateForBill} onViewProfile={handleViewProfile} mpCount={mpCount} />}
            {view === "appg" && <AppgMemberships />}
            {view === "howitworks" && <HowParliamentWorks />}
            {view === "voting" && <VotingRecords initialMp={pendingMp} initialBill={pendingBill?.bill_id} initialCategory={viewParam} />}
            {view === "donors" && <DonorsLobbying />}
            {view === "partyFinances" && <PartyFinances />}
            {view === "parties" && <PartyPolicies param={viewParam} />}
            {view === "history" && <PoliticalHistory initialTab={viewParam} />}
            {view === "timeline" && <Timeline />}
            {view === "devolved" && <DevolvedAdministrations />}
            {view === "tracker" && <GovernmentTracker />}
            {view === "budget" && <GovernmentBudget />}
            {view === "cabinet" && <Cabinet onViewProfile={handleViewProfile} />}
            {view === "shadowCabinet" && <FrontBench />}
            {view === "lords" && <HouseOfLords peerId={viewParam} />}
            {view === "formerMps" && <FormerMps />}
            {view === "byElections" && <ByElections />}
            {view === "petitions" && <Petitions />}
            {view === "partymatch" && <PartyMatch />}
            {view === "committees" && <Committees />}
            {view === "compare" && <ComparePoliticians />}
            {view === "ministerialMeetings" && <MinisterialMeetings />}
            {view === "writtenQuestions" && <WrittenQuestions onSelectPolitician={handleViewProfile} initialQuery={pendingMp?.name} />}
            {view === "standards" && <StandardsReports onSelectPolitician={handleViewProfile} />}
            {view === "rankings" && <Rankings onSelectPolitician={handleViewProfile} onNavigate={handleNavigate} />}
            {view === "myMP" && <MyMP onViewProfile={handleViewProfile} />}
            {view === "mediaLiteracy" && <MediaLiteracy />}
            {view === "darkMoney" && <DarkMoney />}
            {view === "revolvingDoor" && <RevolvingDoor />}
            {view === "thinkTanks" && <ThinkTankFunding />}
            {EXPLAINERS[view] && <ExplainerView page={EXPLAINERS[view]} param={viewParam} />}
            {view === "lobbyingRegister" && <LobbyingRegister />}
            {view === "followTheMoney" && <FollowTheMoney key={viewParam ?? ""} initialQuery={viewParam} onSelectPolitician={handleViewProfile} />}
            {view === "watchlist" && <WatchlistDigest onSelectPolitician={handleViewProfile} onSelectBill={(bill) => handleNavigateForBill("voting", bill)} />}
            {view === "numbers" && <ParliamentNumbers house={viewParam} onNavigate={handleNavigate} />}
            {view === "topics" && <AskedAbout initialTopic={viewParam} onSelectPolitician={handleViewProfile} onNavigateForMp={handleNavigateForMp} />}
            {view === "rebels" && <Rebels onNavigate={handleNavigate} />}
            {view === "offices" && <Offices initialQuery={viewParam} />}
            {view === "councils" && <Councils param={viewParam} />}
            {view === "regions" && <RegionsPage param={viewParam} />}
            {view === "answers" && <AnswersPage param={viewParam} />}
            {view === "deprivation" && <DeprivationPage />}
            {view === "marginals" && <Marginals />}
            {view === "howtovote" && <HowToVote />}
            {view === "electionDay" && <ElectionDay />}
            {view === "standForElection" && <StandForElection />}
            {view === "myBallot" && <MyBallot />}
            {view === "teacher" && <TeacherMode param={viewParam} />}
            {view === "localElections" && <LocalElections />}
            {view === "generalElection" && <GeneralElection param={viewParam} />}
            {view === "taxRates" && <TaxRates param={viewParam} />}
            {view === "inequality" && <Inequality param={viewParam} />}
            {view === "brexit" && <Brexit param={viewParam} />}
            {view === "defence" && <Defence param={viewParam} />}
            {view === "education" && <Education param={viewParam} />}
            {view === "ageing" && <Ageing param={viewParam} />}
            {view === "nhs" && <Nhs param={viewParam} />}
            {view === "energy" && <Energy param={viewParam} />}
            {view === "trust" && <Trust param={viewParam} />}
            {view === "care" && <Care param={viewParam} />}
            {view === "transport" && <Transport param={viewParam} />}
            {view === "union" && <Union param={viewParam} />}
            {view === "calculators" && <Calculators param={viewParam} onNavigate={handleNavigate} />}
            {view === "compareSeats" && <CompareSeats param={viewParam} />}
            {view === "compareCouncils" && <CompareCouncils param={viewParam} />}
            {SECTOR_VIEWS.has(view) && <SectorPage key={view} sector={view} param={viewParam} />}
            {view === "indicators" && <IndicatorTimeline param={viewParam} />}
            {view === "start" && <StartHere onNavigate={handleNavigate} onNavigateForMp={handleNavigateForMp} onViewProfile={handleViewProfile} />}
            {view === "constituency" && <Constituency seat={viewParam} onSelectPolitician={handleViewProfile} />}
            {view === "methodology" && <Methodology onNavigate={handleNavigate} />}
            {view === "glossary" && <Glossary />}
            {view === "settings" && <Settings onNavigate={handleNavigate} />}
            {view === "privacy" && <PrivacyPolicy onNavigate={handleNavigate} />}
            {view === "terms" && <TermsConditions />}
            {view === "accessibility" && <Accessibility />}
            {view === "whatsnew" && <WhatsNew onNavigate={handleNavigate} />}
            {view === "funding" && <Funding onNavigate={handleNavigate} />}
            {view === "about" && <About onNavigate={handleNavigate} />}
            {view === "corrections" && <Corrections onNavigate={handleNavigate} />}
            {view === "myArea" && <MyArea param={viewParam} />}
            {view === "thisWeek" && <ThisWeek param={viewParam} />}
            {view === "news" && <News param={viewParam} />}
            {view === "councillors" && <Councillors param={viewParam} />}
            {view === "lordsVotes" && <LordsVotes />}
            {view === "list" && !selected && missingMp && (
              <p role="status" className="mp-gone" style={{ maxWidth: 760, margin: "20px auto 0", padding: "14px 18px", borderRadius: 14, border: `1px solid ${COLORS.hairline}`, background: COLORS.paperCard, fontFamily: FONT_BODY, fontSize: 15, lineHeight: 1.6, color: COLORS.ink }}>
                That MP is no longer sitting, so their profile has been taken down. Their name stays on the <a href="/formerMps" onClick={(e) => { e.preventDefault(); setMissingMp(false); handleNavigate("formerMps"); }}>Former MPs page</a>.
                {" "}<button type="button" onClick={() => setMissingMp(false)} style={{ background: "none", border: "none", padding: "0 0 0 4px", font: "inherit", fontWeight: 700, color: "inherit", textDecoration: "underline", cursor: "pointer" }}>Dismiss</button>
              </p>
            )}
            {view === "list" &&
              (selected ? (
                <PoliticianDetail
                  key={selected.id}
                  politician={selected}
                  onBack={() => swapPage("list", () => setSelected(null))}
                  onNavigate={handleNavigateForMp}
                />
              ) : mpPending ? (
                <MpWaiting />
              ) : (
                <PoliticianList initialCareer={viewParam} onSelect={(p) => fullRow(p).then((mp) => swapPage("list", () => setSelected(mp), LOAD_DETAIL))} />
              ))}
            </Suspense>
            </ErrorBoundary>
            <AfterSettle root={mainRef} key={`${view}-${selected?.id ?? ""}`}>
              {!selected && !mpPending && view !== "home" && view !== "teacher" && (
                <ErrorBoundary quiet><Suspense fallback={null}><SectionNav view={view} onNavigate={handleNavigate} /></Suspense></ErrorBoundary>
              )}
              {view !== "teacher" && <ErrorBoundary quiet><Suspense fallback={null}><PageFoot view={view} name={selected?.name} /></Suspense></ErrorBoundary>}
            </AfterSettle>
        </main>
      </div>
      <SiteFooter onNavigate={handleNavigate} />
      {listening && <ErrorBoundary quiet><Suspense fallback={null}><ReadAloud key={`${view}-${selected?.id ?? ""}`} onClose={() => setListening(false)} /></Suspense></ErrorBoundary>}
      <BackToTop />
      <ErrorBoundary quiet><Suspense fallback={null}><PageTools key={`${view}-${selected?.id ?? ""}`} view={view} selected={Boolean(selected)} /></Suspense></ErrorBoundary>
    </div>
    </GuideKeyContext.Provider>
    </MotionConfig>
    </LazyMotion>
  );
}
