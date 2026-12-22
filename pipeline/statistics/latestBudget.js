// The newest Budget or fiscal statement HM Treasury has published. The site's hand-made pictures of a Budget compare this with the one they were drawn for, and say so
// (and step aside) once there is a newer one, so last year's policy is never shown as this year's.

// "Budget 2026 document", "Spring Statement 2025 document", "Autumn Budget 2024", "Spring Forecast 2027": the event's own publication, not the many papers around it.
const EVENT = /^((?:autumn |spring )?(?:budget|statement|forecast) \d{4})(?: document| documents)?$/i;

export const SEARCH = "https://www.gov.uk/api/search.json?filter_organisations=hm-treasury&filter_content_store_document_type=policy_paper&q=document&count=100&order=-public_timestamp&fields=title&fields=link";

export const eventsIn = (results) => (results ?? []).flatMap((r) => {
  const m = EVENT.exec(String(r.title ?? "").trim());
  return m && r.link?.startsWith("/government/") ? [{ name: m[1], link: r.link }] : [];
});

// `dated` is [{ name, link, date }], `date` being the day the publication first appeared (search results only carry the day it was last touched).
export function newestEvent(dated, today) {
  const best = dated.filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d.date ?? "") && d.date <= today).sort((a, b) => (a.date < b.date ? 1 : -1))[0];
  return best ? { date: best.date, name: best.name, url: `https://www.gov.uk${best.link}` } : null;
}
