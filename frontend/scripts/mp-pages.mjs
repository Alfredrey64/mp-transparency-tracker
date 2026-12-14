// A page of its own for every MP (/mp/<id>), so that a search for an MP's name finds it and a shared link says who it is about. Without one, every MP's address is answered with the
// home page's HTML, which tells search engines that all of them are copies of the home page. Called by prerender.mjs, after the build.
//
// The list of MPs is read from the data service each time the site is built, with the same public key the site itself uses. If it cannot be read, or what comes back does not look
// like the House of Commons, no MP pages are written and the build carries on: those addresses then behave as they did before. The site check (check-site.mjs) reports that.

import { SITE } from "./build-seo-pages.mjs";
import { mpTitle, mpDescription } from "../src/lib/mpMeta.js";

// The Commons has 650 seats. Fewer than this many names means the reply was cut short or the table is being refilled.
export const FEWEST_MPS = 600;
export const MOST_MPS = 700;

export async function fetchMps({ url, key, fetcher = fetch, tries = 3, wait = 2000 }) {
  if (!url || !key) throw new Error("no data service address or key is set");
  let last;
  for (let attempt = 1; attempt <= tries; attempt += 1) {
    try {
      const res = await fetcher(`${url}/rest/v1/politicians?select=id,name,party,constituency,parliament_member_id&order=id&limit=1000`, { headers: { apikey: key, Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(20000) });
      if (!res.ok) throw new Error(`the data service answered ${res.status}`);
      const rows = await res.json();
      if (!Array.isArray(rows)) throw new Error("the reply was not a list");
      return rows;
    } catch (e) {
      last = e;
      if (attempt < tries) await new Promise((r) => setTimeout(r, wait * attempt));
    }
  }
  throw last;
}

export function mpEntries(rows) {
  const good = rows.filter((r) => Number.isInteger(r.id) && r.id > 0 && typeof r.name === "string" && r.name.trim());
  if (good.length < FEWEST_MPS || good.length > MOST_MPS) throw new Error(`the list has ${good.length} MPs, expected ${FEWEST_MPS} to ${MOST_MPS}`);
  return good.map((mp) => ({
    path: `/mp/${mp.id}`,
    title: mpTitle(mp),
    description: mpDescription(mp),
    heading: mp.name,
    bodyHtml: "",
    // Parliament's own square photograph. A link preview shows it as a small picture beside the name.
    image: Number.isInteger(mp.parliament_member_id) ? `https://members-api.parliament.uk/api/Members/${mp.parliament_member_id}/Portrait?cropType=OneOne` : null,
    card: "summary",
  }));
}

export const sitemapWith = (xml, entries, today) =>
  xml.replace("</urlset>", `${entries.map((e) => `  <url><loc>${SITE}${e.path}</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>0.6</priority></url>`).join("\n")}\n</urlset>`);
