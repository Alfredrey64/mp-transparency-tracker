import { SECTIONS, SECTION_LABEL_BY_KEY, hubLead } from "../data/sidebarSections";
import { MENU } from "../data/siteMenu";
import { RELATED } from "../data/relatedPages";
import { PageLink } from "./SiteHeader";
import { useT } from "../lib/useLang";
import "../sectionnav.css";

// Under every page that is in the menu: where to go next. The page before and after under the same heading, then the pages nearest to it, each in its
// group's colour, so moving about a section never needs the menu. Pages that are not in a group (the tour, the legal pages) show nothing.
const SHOWN = 8;

// The pages related to this one in other menu groups, each with its own section's colour (see data/relatedPages.js).
function relatedTo(view) {
  const out = [];
  for (const key of RELATED.get(view) ?? []) {
    for (const section of SECTIONS) {
      const item = section.items.find((i) => i.key === key);
      if (item) { out.push({ item, accent: section.accent, section: SECTION_LABEL_BY_KEY.get(key) }); break; }
    }
  }
  return out;
}

export default function SectionNav({ view, onNavigate }) {
  const t = useT();
  const related = relatedTo(view);
  // Every page under this page's menu heading, in menu order, each with the colour of the group it comes from.
  const found = (() => {
    for (const menu of MENU) {
      const items = menu.groups.flatMap((g) => g.items.map((i) => ({ ...i, accent: g.accent })));
      const at = items.findIndex((i) => i.key === hubLead(view));
      if (at >= 0) return { menu, items, at };
    }
    return null;
  })();
  const relatedNav = related.length > 0 && (
    <nav className="sn sn-rel" aria-label={t("Related pages")}>
      <div className="sn-head"><h2>{t("Related pages")}</h2><p>{t("Elsewhere on the site")}</p></div>
      <div className="sn-grid">
        {related.map(({ item, accent, section: where }) => {
          const Icon = item.icon;
          return (
            <PageLink key={item.key} to={item.key} onNavigate={onNavigate} className="sn-card" style={{ "--sc": accent }}>
              <span className="sn-icon" aria-hidden="true">{Icon && <Icon size={20} />}</span>
              <span className="sn-text"><b>{t(item.label)}</b>{item.hint && <small>{t(item.hint)}</small>}<small className="sn-where">{t(where)}</small></span>
            </PageLink>
          );
        })}
      </div>
    </nav>
  );
  if (!found || found.items.length < 2) return relatedNav || null;
  const { menu, items, at } = found;
  const here = items[at].accent;
  const prev = items[(at - 1 + items.length) % items.length];
  const next = items[(at + 1) % items.length];
  // The pages nearest this one, alternating after and before it.
  // With five or more pages, the two already shown as Previous and Next are left out so the tiles below add pages rather than repeat them.
  const steps = items.length >= 5 ? [prev.key, next.key] : [];
  const room = Math.min(SHOWN, items.length - 1 - steps.length);
  const near = [];
  for (let d = 1; near.length < room; d++) {
    const a = items[(at + d) % items.length];
    if (!near.includes(a) && a.key !== items[at].key && !steps.includes(a.key)) near.push(a);
    const b = items[(at - d + items.length * 4) % items.length];
    if (!near.includes(b) && b.key !== items[at].key && !steps.includes(b.key) && near.length < room) near.push(b);
    if (d > items.length) break;
  }
  const card = (i, extra) => {
    const Icon = i.icon;
    return (
      <PageLink key={i.key} to={i.key} onNavigate={onNavigate} className="sn-card" style={{ "--sc": i.accent }} {...extra}>
        <span className="sn-icon" aria-hidden="true">{Icon && <Icon size={20} />}</span>
        <span className="sn-text"><b>{t(i.label)}</b>{i.hint && <small>{t(i.hint)}</small>}</span>
      </PageLink>
    );
  };
  return (
    <>
    <nav className="sn" aria-label={t("More in {name}", { name: t(menu.label) })} style={{ "--sc": here }}>
      <div className="sn-head">
        <span className="sn-dot" aria-hidden="true" />
        <h2>{t("More in {name}", { name: t(menu.label) })}</h2>
        <p>{t(menu.blurb)}</p>
      </div>
      {/* With only one other page, "previous" and "next" would be the same link twice, so the one page is shown below instead. */}
      {items.length > 2 && <div className="sn-pn">
        <PageLink to={prev.key} onNavigate={onNavigate} className="sn-step" rel="prev"><small>{t("Previous")}</small><b>{t(prev.label)}</b>{prev.hint && <span>{t(prev.hint)}</span>}</PageLink>
        <PageLink to={next.key} onNavigate={onNavigate} className="sn-step sn-next" rel="next"><small>{t("Next")}</small><b>{t(next.label)}</b>{next.hint && <span>{t(next.hint)}</span>}</PageLink>
      </div>}
      <div className="sn-grid">{near.map((i) => card(i))}</div>
    </nav>
    {relatedNav}
    </>
  );
}
