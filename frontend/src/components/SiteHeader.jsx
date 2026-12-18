import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { preloadView } from "../pageLoaders";
import { afterSwap } from "../lib/navState";
import { useWatchlistChanges } from "../lib/useWatchlistChanges";
import { useDialog } from "../lib/useDialog";
import { useExit } from "../lib/useExit";
import { useT } from "../lib/useLang";
import { solid } from "../theme";
import LogoMark from "./LogoMark";
import { IconSearch, IconStar, IconMethodology, IconSettings, IconShield, IconBook, IconHistory, IconClassroom, IconAccess } from "./icons";
import { MENU, DRAWER_FOOT, menuKeyFor, pathFor } from "../data/siteMenu";
import { centred } from "../lib/centreIcon";
import { filterMenu, bestMatch, termsOf, matches, wordsOf, pageCount } from "../lib/menuFilter";
import { hubLead, HUBS } from "../data/sidebarSections";

const HUB_PAGES = new Map(HUBS.map((h) => [h.key, h.pages]));
import { ErrorBoundary } from "./ErrorBoundary";
import { toCss } from "../lib/zoom";
import { lowData } from "../lib/lowData";

const loadAccessibility = () => import("./AccessibilityDialog");
const AccessibilityDialog = lazy(loadAccessibility);

// The search box's code is fetched once the page is quiet, or as soon as the reader reaches for the button, not with the first screen: most visits never search.
// It is held here rather than loaded with lazy(), so that when it is already in hand the box is there, and can take the typing, the moment search opens.
let SearchBox = null;
const loadSearch = () => import("./GlobalSearch").then((m) => (SearchBox = m.default));
const preloadSearch = () => { loadSearch().catch(() => {}); };

// The site's header: the name, five menus that open into a panel of pages, search, the watchlist and the one button most people want (finding their MP).
// On a phone or tablet the menus become a menu button that opens a full-height list with every page in it and a box that narrows the list as you type.
// Every page entry is a real link, so it opens in a new tab,
// shows its address on hover and works with a screen reader's list of links.

const Chevron = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
);

const ITEM_BY_KEY = new Map(MENU.flatMap((m) => m.groups.flatMap((g) => g.items.map((i) => [i.key, { ...i, accent: g.accent }]))));
const RECENT_KEY = "sp.recentPages";
const readRecent = () => {
  try { const v = JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]"); return Array.isArray(v) ? v.filter((k) => ITEM_BY_KEY.has(k)) : []; } catch { return []; }
};
const writeRecent = (view) => {
  if (!ITEM_BY_KEY.has(view)) return;
  try { localStorage.setItem(RECENT_KEY, JSON.stringify([view, ...readRecent().filter((k) => k !== view)].slice(0, 6))); } catch { /* storage blocked: the list just does not remember */ }
};

const FOOT_ICONS = { watchlist: IconStar, methodology: IconMethodology, settings: IconSettings, privacy: IconShield, terms: IconBook, accessibility: IconAccess, teacher: IconClassroom };
const FOOT_TILES = DRAWER_FOOT.map(([key, label]) => [key, label, FOOT_ICONS[key]]);
// Pages that are not under any heading, so that typing finds them too: [page, name, icon, other words].
const OTHER_PAGES = [
  ["myMP", "Find your MP", IconSearch, "postcode"], ["start", "Take the tour", IconBook, "guided start new here"], ...FOOT_TILES,
  ["about", "About the site", IconBook], ["funding", "Funding and independence", IconShield, "who pays money"], ["corrections", "Corrections and contact", IconMethodology, "email mistake"], ["whatsnew", "What's new", IconHistory, "updates changes"],
];

// While searching, each heading in the side menu is one slim line, so more of what was found is on screen. Set here rather than in the stylesheet, which every first visit loads.
const SLIM = { head: { minHeight: 52, padding: "8px 14px" }, tile: { width: 32, height: 32, borderRadius: 9, transform: "none", boxShadow: "none" } };

// A link that goes to a page without reloading, unless it is opened in a new tab or window.
export function PageLink({ to, onNavigate, onAfter, children, ...rest }) {
  return (
    <a
      href={pathFor(to)}
      onClick={(e) => {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        onNavigate(to);
        if (onAfter) afterSwap(onAfter);
      }}
      onMouseEnter={() => preloadView(to)}
      onFocus={() => preloadView(to)}
      onTouchStart={() => preloadView(to)}
      {...rest}
    >
      {children}
    </a>
  );
}

function MegaPanel({ menu, activeView, viewHere, onNavigate, onClose }) {
  const t = useT();
  // The section being pointed at or tabbed into: a group's tile can react to it (the curtain on "What's hidden" draws back).
  const [hot, setHot] = useState(null);
  const ref = useRef(null);
  // The panel hangs from the header, which may sit below a strip at the top of the page, so its height is what is left under it, not the window's height less the header's.
  useEffect(() => {
    const fit = () => {
      const el = ref.current;
      if (!el) return;
      const top = el.getBoundingClientRect().top;
      el.style.maxHeight = `${Math.max(240, Math.floor(toCss(window.innerHeight - top) - 12))}px`;
    };
    fit();
    window.addEventListener("resize", fit);
    window.addEventListener("scroll", fit, { passive: true });
    return () => { window.removeEventListener("resize", fit); window.removeEventListener("scroll", fit); };
  }, [menu.key]);
  return (
    <div ref={ref} className="site-mega" id={`mega-${menu.key}`} role="region" aria-label={t("{name} pages", { name: t(menu.label) })}>
      <div className="site-mega-inner">
        {menu.groups.map((group) => {
          const Wide = group.items.length > 9;
          const GroupIcon = group.icon ?? group.items[0]?.icon;
          return (
            <section key={group.key} className={Wide ? "mega-wide" : undefined} style={{ "--g": group.accent }} onPointerEnter={() => setHot(group.key)} onPointerLeave={() => setHot(null)} onFocus={() => setHot(group.key)} onBlur={() => setHot(null)}>
              <h2 className="mega-title">
                {GroupIcon && <i ref={centred} aria-hidden="true" style={{ background: solid(group.accent) }}><GroupIcon size={Math.round(17 * (group.iconBoost ?? 1))} open={hot === group.key} /></i>}
                {t(group.label)}
              </h2>
              <p className="mega-blurb">{t(group.blurb)}</p>
              <ul className="mega-list">
                {group.items.map((item, n) => {
                  const Icon = item.icon;
                  const pages = item.hub ? HUB_PAGES.get(item.hub) : null;
                  // A page on its own is one link. An entry with tabs is its name, then a chip for each of its pages, as the phone menu shows them.
                  if (pages) {
                    return (
                      <li key={item.key} className="mega-entry" data-here={activeView === item.key || undefined} style={{ "--n": n }}>
                        <p className="mega-link">
                          <span ref={centred} className="ico" aria-hidden="true"><Icon size={16} /></span>
                          <span><b>{t(item.label)}</b>{item.hint && <small>{t(item.hint)}</small>}</span>
                        </p>
                        <ul className="mega-chips" aria-label={t(item.label)}>
                          {pages.map(([key, label]) => (
                            <li key={key}><PageLink to={key} onNavigate={onNavigate} onAfter={onClose} aria-current={viewHere === key ? "page" : undefined}>{t(label)}</PageLink></li>
                          ))}
                        </ul>
                      </li>
                    );
                  }
                  return (
                    <li key={item.key} style={{ "--n": n }}>
                      <PageLink to={item.key} onNavigate={onNavigate} onAfter={onClose} className="mega-link" aria-current={activeView === item.key ? "page" : undefined}>
                        <span ref={centred} className="ico" aria-hidden="true"><Icon size={16} /></span>
                        <span><b>{t(item.label)}</b>{item.hint && <small>{t(item.hint)}</small>}</span>
                      </PageLink>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function SearchLayer({ onClose: closeNow, onNavigate, onSelectPolitician, initialQuery }) {
  const t = useT();
  const panelRef = useRef(null);
  const [closing, onClose] = useExit(closeNow);
  useDialog({ open: true, onClose, panelRef });
  const [box, setBox] = useState(() => ({ Search: SearchBox, failed: false }));
  useEffect(() => {
    if (box.Search) return;
    loadSearch().then((Search) => setBox({ Search, failed: false }), () => setBox({ Search: null, failed: true }));
  }, [box.Search]);
  useEffect(() => {
    const input = panelRef.current?.querySelector("input");
    input?.focus();
  }, [box.Search]);
  return (
    <div className="search-layer" data-closing={closing || undefined} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={panelRef} className="search-box" role="dialog" aria-modal="true" aria-label={t("Search the site")} tabIndex={-1}>
        <h2>{t("Search")}</h2>
        {box.Search ? (
          <box.Search
            initialQuery={initialQuery}
            onSelectPolitician={(p) => { onSelectPolitician?.(p); onClose(); }}
            onNavigate={(key) => { onNavigate(key); afterSwap(onClose); }}
          />
        ) : (
          <p className="search-hint" role="status">{box.failed ? t("Search could not load. Check your connection and try again.") : t("Loading…")}</p>
        )}
        <p className="search-hint">{t("Find an MP, a constituency, a page, an election or a word you want explained.")}</p>
      </div>
    </div>
  );
}

function Drawer({ activeView, viewHere, onNavigate, onClose: closeNow, onSearch }) {
  const t = useT();
  const panelRef = useRef(null);
  // The close button, Escape and a tap outside ease the menu away; choosing a page closes it at once, as the page itself is changing.
  const [closing, easeAway] = useExit(closeNow);
  const onClose = closeNow;
  // What is typed in the box at the top. While there is something in it, the list shows only the pages that match, with their headings open.
  const [query, setQuery] = useState("");
  const [shut, setShut] = useState(() => new Set());
  // Once someone has typed, headings that come back must not play their opening movement again.
  const [typed, setTyped] = useState(false);
  const inputRef = useRef(null);
  const type = (value) => { setQuery(value); setShut(new Set()); setTyped(true); };
  const terms = termsOf(query);
  const filtering = terms.length > 0;
  const menus = filterMenu(terms);
  const others = filtering ? OTHER_PAGES.filter(([, label, , also]) => matches(terms, wordsOf(label, also))) : FOOT_TILES;
  const found = filtering ? menus.reduce((n, m) => n + pageCount(m), 0) + others.length : 0;
  // Escape empties the box first, and closes the menu the next time.
  useDialog({ open: true, onClose: () => { if (query) type(""); else easeAway(); }, panelRef });
  // Enter opens the best match, or the full search when no page has that name.
  const onEnter = (e) => {
    e.preventDefault();
    if (!filtering) return;
    const to = bestMatch(terms, menus)?.key ?? others[0]?.[0];
    if (!to) { onSearch(query.trim()); return; }
    onNavigate(to);
    afterSwap(onClose);
  };
  const [openKey, setOpenKey] = useState(() => menuKeyFor(activeView));
  // A group's pages are drawn the first time it is opened (the others are not needed yet), so the menu itself opens quickly. A group that is about to open is drawn
  // closed first and opened straight after, so its pages still ease in one after another.
  const [drawn, setDrawn] = useState(() => new Set(openKey ? [openKey] : []));
  const [recent] = useState(() => readRecent().filter((k) => k !== activeView).slice(0, 4));

  // Drag the menu to the right to put it away: it follows the finger and either closes or springs back.
  const drag = useRef(null);
  const onDown = (e) => { if (e.pointerType === "touch" && !e.target.closest("input")) drag.current = { x: e.clientX, y: e.clientY, dx: 0, on: false }; };
  const onMove = (e) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!d.on && dx > 14 && dx > Math.abs(dy) * 1.6) d.on = true;
    if (!d.on) return;
    d.dx = Math.max(0, dx);
    const el = panelRef.current;
    if (el) { el.style.animation = "none"; el.style.transition = "none"; el.style.transform = `translateX(${d.dx}px)`; }
  };
  const onUp = () => {
    const d = drag.current;
    drag.current = null;
    const el = panelRef.current;
    if (!d?.on || !el) return;
    el.style.transition = "transform 0.25s cubic-bezier(0.22, 1, 0.36, 1)";
    if (d.dx > 90) { el.style.transform = "translateX(105%)"; window.setTimeout(onClose, 160); } else el.style.transform = "translateX(0)";
  };

  return (
    <>
      <div className="site-drawer-backdrop" data-closing={closing || undefined} onClick={easeAway} />
      <div ref={panelRef} className="site-drawer" data-closing={closing || undefined} data-typed={typed || undefined} role="dialog" aria-modal="true" aria-label={t("Site menu")} tabIndex={-1} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
        <div className="drawer-head">
          <div className="drawer-top">
            <PageLink to="home" onNavigate={onNavigate} onAfter={onClose} className="site-brand">
              <LogoMark width={54} color="#FFFFFF" hole="var(--c-navy)" />
              <span>Domesday Live</span><span className="sr-only">, home</span>
            </PageLink>
            <button type="button" className="site-icon-btn drawer-close" aria-label={t("Close menu")} onClick={easeAway}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
            </button>
          </div>
          <form className="drawer-search" role="search" onSubmit={onEnter}>
            <IconSearch size={18} />
            <input ref={inputRef} type="search" value={query} onChange={(e) => type(e.target.value)} placeholder={t("Find a page, MP or word")} aria-label={t("Find a page, MP or word")} autoComplete="off" enterKeyHint="go" />
            {query && (
              <button type="button" aria-label={t("Clear")} onClick={() => { type(""); inputRef.current?.focus(); }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
              </button>
            )}
          </form>
          {!filtering && (
            <div className="drawer-quick">
              <PageLink to="myMP" onNavigate={onNavigate} onAfter={onClose} className="btn btn-on-navy">{t("Find your MP")}</PageLink>
              <PageLink to="start" onNavigate={onNavigate} onAfter={onClose} className="btn btn-outline-on-navy">{t("Take the tour")}</PageLink>
            </div>
          )}
        </div>
        <span className="sr-only" role="status" aria-live="polite">{filtering ? t("{n} pages found", { n: found }) : ""}</span>
        {filtering && (
          <div className="drawer-wider">
            {found === 0 && <p>{t("No page has that name.")}</p>}
            <button type="button" onClick={() => onSearch(query.trim())}>
              <IconSearch size={17} />
              <span>{t("Search MPs, bills and words for “{q}”", { q: query.trim() })}</span>
            </button>
          </div>
        )}
        {!filtering && recent.length > 0 && (
          <section className="drawer-recent" aria-label={t("Pages you looked at recently")}>
            <h2><IconHistory size={15} />{t("Pick up where you left off")}</h2>
            <ul>
              {recent.map((k) => {
                const item = ITEM_BY_KEY.get(k);
                const Icon = item.icon;
                return (
                  <li key={k} style={{ "--g": item.accent }}>
                    <PageLink to={k} onNavigate={onNavigate} onAfter={onClose}>
                      <span ref={centred} className="ico" aria-hidden="true"><Icon size={15} /></span>
                      {t(item.label)}
                    </PageLink>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
        <nav aria-label={t("Pages")} className="drawer-groups">
          {menus.map((menu, gi) => {
            const open = filtering ? !shut.has(menu.key) : openKey === menu.key;
            // The box takes its icon and colour from the first of its page groups, found or not.
            const lead = MENU.find((m) => m.key === menu.key).groups[0];
            const GroupIcon = lead.icon ?? lead.items[0]?.icon;
            const several = MENU.find((m) => m.key === menu.key).groups.length > 1;
            // One list for the box. Where it holds more than one page group, each group's name sits above its entries.
            const rows = menu.groups.flatMap((g) => [
              ...(several ? [{ key: `sub-${g.key}`, heading: g.label, accent: g.accent }] : []),
              ...g.entries.map((entry) => ({ key: entry.key, entry, accent: g.accent })),
            ]);
            return (
              <div key={menu.key} className="drawer-group" data-menu={menu.key} data-open={open} style={{ "--g": lead.accent, "--gi": gi }}>
                <button
                  type="button"
                  aria-expanded={open}
                  aria-controls={`dg-${menu.key}`}
                  style={filtering ? SLIM.head : undefined}
                  onClick={(e) => {
                    const btn = e.currentTarget;
                    if (filtering) {
                      const next = new Set(shut);
                      if (open) next.add(menu.key); else next.delete(menu.key);
                      setShut(next);
                    } else if (open) setOpenKey(null);
                    else if (drawn.has(menu.key)) setOpenKey(menu.key);
                    else {
                      flushSync(() => setDrawn(new Set(drawn).add(menu.key)));
                      btn.closest(".drawer-group")?.getBoundingClientRect();
                      setOpenKey(menu.key);
                    }
                  }}
                >
                  <span ref={centred} className="dg-tile" style={{ background: solid(lead.accent), ...(filtering ? SLIM.tile : null) }} aria-hidden="true">{GroupIcon && <GroupIcon size={Math.round(20 * (lead.iconBoost ?? 1))} open={open} />}</span>
                  <span className="dg-text">{t(menu.label)}{!filtering && <small>{t(menu.blurb)}</small>}</span>
                  <span className="dg-count" aria-hidden="true">{pageCount(menu)}</span>
                  <Chevron />
                </button>
                <div className="dg-body" id={`dg-${menu.key}`} inert={!open}>
                  {(filtering || drawn.has(menu.key)) && <ul className="drawer-list">
                    {rows.map(({ key, heading, entry, accent }, n) => {
                      const style = { "--g": accent, "--n": n };
                      if (heading) return <li key={key} className="dg-sub" style={style}><h3>{t(heading)}</h3></li>;
                      const Icon = entry.icon;
                      const link = (page) => ({ to: page.key, onNavigate, onAfter: onClose, "aria-current": viewHere === page.key ? "page" : undefined });
                      // A page on its own is one row. An entry with tabs is its name, then a link to each of its pages.
                      if (!entry.tabbed) {
                        return (
                          <li key={key} style={style}>
                            <PageLink {...link(entry.pages[0])}>
                              <span ref={centred} className="ico" aria-hidden="true"><Icon size={16} /></span>
                              <span><b>{t(entry.label)}</b>{entry.hint && <small>{t(entry.hint)}</small>}</span>
                            </PageLink>
                          </li>
                        );
                      }
                      return (
                        <li key={key} className="dg-entry" style={style}>
                          <p><span ref={centred} className="ico" aria-hidden="true"><Icon size={16} /></span><b>{t(entry.label)}</b></p>
                          <ul aria-label={t(entry.label)}>
                            {entry.pages.map((page) => <li key={page.key}><PageLink {...link(page)}>{t(page.label)}</PageLink></li>)}
                          </ul>
                        </li>
                      );
                    })}
                  </ul>}
                </div>
              </div>
            );
          })}
        </nav>
        {others.length > 0 && (
          <nav className="drawer-foot" aria-label={t("About the site")}>
            {others.map(([key, label, Icon]) => (
              <PageLink key={key} to={key} onNavigate={onNavigate} onAfter={onClose} aria-current={viewHere === key ? "page" : undefined}>
                <span ref={centred} className="ico" aria-hidden="true"><Icon size={17} /></span>
                <span>{t(label)}</span>
              </PageLink>
            ))}
          </nav>
        )}
      </div>
    </>
  );
}

export default function SiteHeader({ activeView: viewHere, onNavigate, onSelectPolitician }) {
  const t = useT();
  // A page that is one of a group is shown in the menus as the group's entry.
  const activeView = hubLead(viewHere);
  const [openKey, setOpenKey] = useState(null);
  const [searching, setSearching] = useState(false);
  const [searchFor, setSearchFor] = useState("");
  const [drawer, setDrawer] = useState(false);
  const [stuck, setStuck] = useState(false);
  const headerRef = useRef(null);
  const closeTimer = useRef(null);
  const searchButton = useRef(null);
  const menuButton = useRef(null);
  const accessButton = useRef(null);
  const [access, setAccess] = useState(false);
  const watch = useWatchlistChanges();
  const here = menuKeyFor(activeView);
  const navRef = useRef(null);

  // Remember the pages visited, for "Pick up where you left off" in the phone menu.
  useEffect(() => { writeRecent(activeView); }, [activeView]);

  // The highlight under the menu headings glides to the heading under the pointer or focus, and rests on the one holding the current page.
  const movePill = (btn) => {
    const nav = navRef.current;
    if (!nav) return;
    if (!btn) { nav.style.setProperty("--pw", "0px"); return; }
    nav.style.setProperty("--px", `${btn.offsetLeft}px`);
    nav.style.setProperty("--pw", `${btn.offsetWidth}px`);
  };
  const restPill = () => movePill(navRef.current?.querySelector('[data-active="true"]'));
  useEffect(() => { movePill(navRef.current?.querySelector('[data-active="true"]')); }, [here]);

  // A soft shadow under the header once the page has scrolled beneath it.
  useEffect(() => {
    const onScroll = () => {
      setStuck(window.scrollY > 4);
      // How far down the page you are, drawn along the foot of the header without re-rendering anything.
      const room = document.documentElement.scrollHeight - window.innerHeight;
      headerRef.current?.style.setProperty("--sp", room > 200 ? String(Math.min(1, window.scrollY / room)) : "0");
      // The seating-plan mark in a page's band drifts a little slower than the page.
      if (window.scrollY < 700) document.querySelector(".page-hero")?.style.setProperty("--sy", String(window.scrollY));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Fetch the search box's code in a quiet moment once the page has been still for a few seconds, unless the reader is saving data. Its word lists are large and run when they arrive, so
  // fetching them right after the first screen held the page up (the speed check's blocking time on the tax pages). Hovering, touching or focusing the search button, or pressing the
  // shortcut, fetches it at once, so nobody waits for it.
  useEffect(() => {
    if (lowData()) return undefined;
    const idle = window.requestIdleCallback ?? ((fn) => setTimeout(fn, 1000));
    const cancel = window.cancelIdleCallback ?? clearTimeout;
    let id = 0;
    const wait = setTimeout(() => { id = idle(preloadSearch); }, 6000);
    return () => { clearTimeout(wait); cancel(id); };
  }, []);

  // "/" or Ctrl/Cmd+K opens search from anywhere (unless you are typing in a box).
  useEffect(() => {
    function onKey(e) {
      const target = e.target;
      const typing = target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
      const wants = (e.key === "/" && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k");
      if (!wants) return;
      e.preventDefault();
      setOpenKey(null);
      setSearching(true);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Escape closes an open menu panel and puts focus back on its heading; clicking outside closes it too.
  useEffect(() => {
    if (!openKey) return undefined;
    function onKey(e) {
      if (e.key !== "Escape") return;
      setOpenKey(null);
      headerRef.current?.querySelector(`[data-menu="${openKey}"]`)?.focus();
    }
    function onDown(e) {
      if (!headerRef.current?.contains(e.target)) setOpenKey(null);
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("pointerdown", onDown); };
  }, [openKey]);

  const cancelClose = () => window.clearTimeout(closeTimer.current);
  const closeSoon = () => { cancelClose(); closeTimer.current = window.setTimeout(() => setOpenKey(null), 180); };
  useEffect(() => cancelClose, []);

  const open = MENU.find((m) => m.key === openKey);

  return (
    <>
      <header
        ref={headerRef}
        className="site-header"
        data-stuck={stuck}
        onPointerLeave={(e) => { if (e.pointerType === "mouse") closeSoon(); }}
        onPointerEnter={(e) => { if (e.pointerType === "mouse") cancelClose(); }}
        onBlur={(e) => { if (!headerRef.current?.contains(e.relatedTarget)) setOpenKey(null); }}
      >
        <div className="site-bar">
          <PageLink to="home" onNavigate={onNavigate} className="site-brand">
            <LogoMark width={74} color="var(--c-brand)" hole="var(--c-paper-card)" animate />
            <span>Domesday Live</span><span className="sr-only">, home</span>
          </PageLink>

          <nav ref={navRef} className="site-nav" aria-label={t("Main")} onPointerLeave={restPill}>
            <span className="nav-pill" aria-hidden="true" />
            {MENU.map((m) => (
              <button
                key={m.key}
                type="button"
                className="site-nav-btn"
                data-menu={m.key}
                data-active={here === m.key}
                aria-expanded={openKey === m.key}
                aria-controls={`mega-${m.key}`}
                onClick={() => setOpenKey(openKey === m.key ? null : m.key)}
                onPointerEnter={(e) => { if (e.pointerType === "mouse") { cancelClose(); setOpenKey(m.key); movePill(e.currentTarget); } }}
                onFocus={(e) => movePill(e.currentTarget)}
              >
                {t(m.label)}
                <Chevron />
              </button>
            ))}
          </nav>

          <div className="site-actions">
            <button ref={searchButton} type="button" className="site-search-btn" aria-label={t("Search the site")} onPointerEnter={preloadSearch} onPointerDown={preloadSearch} onFocus={preloadSearch} onClick={() => { setOpenKey(null); setSearching(true); }}>
              <IconSearch size={16} />
              <span>{t("Search")}</span>
              <kbd aria-hidden="true">/</kbd>
            </button>
            <button ref={accessButton} type="button" className="site-icon-btn site-access" aria-label={t("Accessibility: text size, easy-to-read letters, listen")} aria-haspopup="dialog" onPointerEnter={loadAccessibility} onFocus={loadAccessibility} onClick={() => { setOpenKey(null); setAccess(true); }}>
              <IconAccess size={21} />
            </button>
            <PageLink to="watchlist" onNavigate={onNavigate} className="site-icon-btn site-watch" aria-label={watch?.changes > 0 ? t("My watchlist, {n} new", { n: watch.changes }) : t("My watchlist")}>
              <IconStar size={20} />
              {watch?.changes > 0 && <span className="site-badge" aria-hidden="true">{watch.changes > 99 ? "99+" : watch.changes}</span>}
            </PageLink>
            <PageLink to="myMP" onNavigate={onNavigate} className="btn btn-primary site-cta">{t("Find your MP")}</PageLink>
            <button ref={menuButton} type="button" className="site-icon-btn site-burger" aria-label={t("Open menu")} aria-expanded={drawer} onClick={() => { preloadSearch(); setDrawer(true); }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><line x1="3" y1="7" x2="21" y2="7" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="17" x2="21" y2="17" /></svg>
            </button>
          </div>
        </div>
        <div className="site-progress" aria-hidden="true" />
        {open && (
          <div onPointerEnter={(e) => { if (e.pointerType === "mouse") cancelClose(); }}>
            <MegaPanel menu={open} activeView={activeView} viewHere={viewHere} onNavigate={onNavigate} onClose={() => setOpenKey(null)} />
          </div>
        )}
      </header>
      <div className="site-scrim" data-on={Boolean(open)} aria-hidden="true" onClick={() => setOpenKey(null)} />

      {searching && (
        <SearchLayer
          initialQuery={searchFor}
          onClose={() => { setSearching(false); setSearchFor(""); searchButton.current?.focus(); }}
          onNavigate={onNavigate}
          onSelectPolitician={onSelectPolitician}
        />
      )}
      {access && <ErrorBoundary quiet><Suspense fallback={null}><AccessibilityDialog onClose={() => { setAccess(false); accessButton.current?.focus(); }} returnFocusRef={accessButton} onNavigate={onNavigate} /></Suspense></ErrorBoundary>}
      {drawer && <Drawer activeView={activeView} viewHere={viewHere} onNavigate={onNavigate} onClose={() => { setDrawer(false); menuButton.current?.focus(); }} onSearch={(words) => { setDrawer(false); setSearchFor(words); setSearching(true); }} />}
    </>
  );
}
