// The headlines on the "In the news" page: where they come from, how a feed is read, and how the same story in several outlets is recognised. Pure and tested; used by the
// function that serves live headlines (api/news.js) and by the daily snapshot (pipeline/parliament/fetch-news.js). Only the headline, the outlet, the time and the link are
// ever kept: never the article's words or pictures.

export const SOURCES = [
  { key: "bbc", name: "BBC News", url: "https://feeds.bbci.co.uk/news/politics/rss.xml", home: "https://www.bbc.co.uk/news/politics" },
  { key: "sky", name: "Sky News", url: "https://feeds.skynews.com/feeds/rss/politics.xml", home: "https://news.sky.com/politics" },
  { key: "gbnews", name: "GB News", url: "https://www.gbnews.com/feeds/politics.rss", home: "https://www.gbnews.com/politics" },
  { key: "guardian", name: "The Guardian", url: "https://www.theguardian.com/politics/rss", home: "https://www.theguardian.com/politics" },
  { key: "independent", name: "The Independent", url: "https://www.independent.co.uk/news/uk/politics/rss", home: "https://www.independent.co.uk/news/uk/politics" },
  { key: "mirror", name: "Daily Mirror", url: "https://www.mirror.co.uk/news/politics/?service=rss", home: "https://www.mirror.co.uk/news/politics/" },
  { key: "express", name: "Daily Express", url: "https://www.express.co.uk/posts/rss/139/politics", home: "https://www.express.co.uk/news/politics" },
  { key: "sun", name: "The Sun", url: "https://www.thesun.co.uk/news/politics/feed/", home: "https://www.thesun.co.uk/news/politics/" },
  { key: "inews", name: "The i Paper", url: "https://inews.co.uk/category/news/politics/feed", home: "https://inews.co.uk/category/news/politics" },
  { key: "standard", name: "The Standard", url: "https://www.standard.co.uk/news/politics/rss", home: "https://www.standard.co.uk/news/politics" },
  { key: "cityam", name: "City AM", url: "https://www.cityam.com/category/politics/feed/", home: "https://www.cityam.com/category/politics/" },
  { key: "scotsman", name: "The Scotsman", url: "https://www.scotsman.com/news/politics/rss", home: "https://www.scotsman.com/news/politics" },
  { key: "newsletter", name: "News Letter (Belfast)", url: "https://www.newsletter.co.uk/news/politics/rss", home: "https://www.newsletter.co.uk/news/politics" },
  { key: "c4", name: "Channel 4 News", url: "https://www.channel4.com/news/politics/feed", home: "https://www.channel4.com/news/politics" },
  { key: "stv", name: "STV News", url: "https://news.stv.tv/section/politics/feed", home: "https://news.stv.tv/section/politics" },
  { key: "ft", name: "Financial Times", url: "https://www.ft.com/uk-politics?format=rss", home: "https://www.ft.com/uk-politics" },
  { key: "herald", name: "The Herald (Glasgow)", url: "https://www.heraldscotland.com/politics/rss/", home: "https://www.heraldscotland.com/politics/" },
  { key: "national", name: "The National (Scotland)", url: "https://www.thenational.scot/politics/rss/", home: "https://www.thenational.scot/politics/" },
  { key: "beltel", name: "Belfast Telegraph", url: "https://www.belfasttelegraph.co.uk/news/politics/rss/", home: "https://www.belfasttelegraph.co.uk/news/politics/" },
  { key: "walesonline", name: "WalesOnline", url: "https://www.walesonline.co.uk/news/politics/?service=rss", home: "https://www.walesonline.co.uk/news/politics/" },
  { key: "conhome", name: "ConservativeHome", url: "https://conservativehome.com/feed/", home: "https://conservativehome.com/" },
  { key: "libdemvoice", name: "Liberal Democrat Voice", url: "https://www.libdemvoice.org/feed", home: "https://www.libdemvoice.org/" },
  { key: "guido", name: "Guido Fawkes", url: "https://order-order.com/feed/", home: "https://order-order.com/" },
  { key: "novara", name: "Novara Media", url: "https://novaramedia.com/feed/", home: "https://novaramedia.com/" },
  { key: "politicshome", name: "PoliticsHome", url: "https://www.politicshome.com/news/rss", home: "https://www.politicshome.com/" },
  { key: "politicscouk", name: "politics.co.uk", url: "https://www.politics.co.uk/feed/", home: "https://www.politics.co.uk/" },
  { key: "fullfact", name: "Full Fact (fact checks)", url: "https://fullfact.org/feed/all/", home: "https://fullfact.org/" },
  { key: "ifg", name: "Institute for Government", url: "https://www.instituteforgovernment.org.uk/rss.xml", home: "https://www.instituteforgovernment.org.uk/" },
  // `general`: the feed carries everything the outlet publishes, so only headlines about UK politics are kept
  { key: "mail", name: "Daily Mail", url: "https://www.dailymail.co.uk/news/index.rss", home: "https://www.dailymail.co.uk/news/politics/index.html", general: true },
  { key: "record", name: "Daily Record", url: "https://www.dailyrecord.co.uk/news/politics/?service=rss", home: "https://www.dailyrecord.co.uk/news/politics/" },
  { key: "metro", name: "Metro", url: "https://metro.co.uk/news/politics/feed/", home: "https://metro.co.uk/news/politics/" },
  { key: "statesman", name: "New Statesman", url: "https://www.newstatesman.com/feed", home: "https://www.newstatesman.com/politics", general: true },
  { key: "nationcymru", name: "Nation.Cymru", url: "https://nation.cymru/feed/", home: "https://nation.cymru/", general: true },
  { key: "byline", name: "Byline Times", url: "https://bylinetimes.com/feed/", home: "https://bylinetimes.com/", general: true },
  { key: "conversation", name: "The Conversation", url: "https://theconversation.com/uk/politics/articles.atom", home: "https://theconversation.com/uk/politics" },
  { key: "lff", name: "Left Foot Forward", url: "https://leftfootforward.org/feed/", home: "https://leftfootforward.org/" },
];

// words that mark a headline as being about politics here; the initials are matched only in capitals, so "Ms" is not a Member of the Senedd
const INITIALS = /\b(MPs?|MSPs?|MSs|MLAs?|PM|SNP|DUP|UUP|SDLP)\b/;
const POLITICS = /\b(politics|political|westminster|prime minister|ministers?|chancellor|government|parliament|parliamentary|commons|house of lords|senedd|holyrood|stormont|downing street|no ?10|whitehall|treasury|home office|home secretary|foreign secretary|health secretary|education secretary|labour|tory|tories|conservatives?|reform uk|lib dems?|liberal democrats?|green party|plaid|sinn f[eé]in|farage|badenoch|starmer|burnham|reeves|streeting|polanski|sarwar|swinney|election|by-election|referendum|council tax|councillors?|mayor|brexit|devolution)\b/i;
export const aboutPolitics = (title) => INITIALS.test(title) || POLITICS.test(title);

const NAMED = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", rsquo: "’", lsquo: "‘", ldquo: "“", rdquo: "”", ndash: "–", mdash: "—", hellip: "…", pound: "£", euro: "€" };
const decode = (s) => s.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (all, e) => (e[0] === "#" ? String.fromCodePoint(e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : NAMED[e.toLowerCase()] ?? all));
const textOf = (block, tag) => {
  const m = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, "i").exec(block);
  return m ? decode(decode(m[1].replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")).replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim() : "";
};

// The items of an RSS or Atom feed: [{ title, link, at }], `at` being milliseconds. An item with no headline, no web address or no date is left out.
export function parseFeed(xml) {
  const out = [];
  for (const m of String(xml).matchAll(/<(item|entry)[\s>][\s\S]*?<\/\1>/g)) {
    const block = m[0];
    const title = textOf(block, "title");
    const link = textOf(block, "link") || decode(/<link[^>]*rel="alternate"[^>]*href="([^"]+)"/.exec(block)?.[1] ?? /<link[^>]*href="([^"]+)"/.exec(block)?.[1] ?? "");
    const at = Date.parse(textOf(block, "pubDate") || textOf(block, "published") || textOf(block, "updated") || textOf(block, "dc:date"));
    if (title && /^https?:\/\//.test(link) && Number.isFinite(at)) out.push({ title, link: link.replace(/^http:/, "https:"), at });
  }
  return out;
}

const STOP = new Set("the a an and or but of to in on for from with at by is are was be been has have had will would could should can may might not no new says say said after over amid into out up as it its he she they his her their this that these those what who why how when where uk britain british government minister ministers politics political news live latest first more than about just now back get gets set plan plans pm prime vows call calls warns reveals".split(" "));
const words = (title) => new Set(title.toLowerCase().replace(/[’']s\b/g, "").replace(/[^a-z0-9£ ]+/g, " ").split(" ").filter((w) => w.length > 2 && !STOP.has(w)).map((w) => (w.length > 4 ? w.replace(/s$/, "") : w)));

// Puts together the headlines that are about the same thing. Words that turn up in very many headlines (the Prime Minister's name, say) do not count, and each headline is
// compared with the first of a group only, so groups do not drift from one story into the next. Most widely covered first, then newest.
export function cluster(items) {
  const sets = items.map((i) => words(i.title));
  const seen = new Map();
  for (const s of sets) for (const w of s) seen.set(w, (seen.get(w) ?? 0) + 1);
  const common = Math.max(6, Math.round(items.length * 0.07));
  const rare = sets.map((s) => new Set([...s].filter((w) => seen.get(w) <= common)));
  const groups = [];
  const order = items.map((_, i) => i).sort((a, b) => items[b].at - items[a].at);
  for (const i of order) {
    let best = null, score = 0;
    for (const g of groups) {
      const seed = rare[g.seed];
      let shared = 0;
      for (const w of rare[i]) if (seed.has(w)) shared += 1;
      const overlap = shared / (rare[i].size + seed.size - shared || 1);
      if ((shared >= 3 || (shared >= 2 && overlap >= 0.25)) && overlap > score) { best = g; score = overlap; }
    }
    if (best) best.members.push(i);
    else groups.push({ seed: i, members: [i] });
  }
  return groups.map((g) => {
    const members = g.members.map((i) => items[i]).sort((a, b) => b.at - a.at);
    // one headline from each outlet
    const each = members.filter((m, n) => members.findIndex((x) => x.source === m.source) === n);
    return { at: each[0].at, outlets: each.length, items: each };
  }).sort((a, b) => b.outlets - a.outlets || b.at - a.at);
}

const HOURS = 3600e3;
// What the page shows: the stories of the last two days, from whatever feeds answered. `fetched` is a map of source key to feed text.
export function headlines(fetched, now = Date.now(), { perSource = 25, keep = 150 } = {}) {
  const items = [];
  const answered = [];
  for (const s of SOURCES) {
    const got = fetched[s.key] ? parseFeed(fetched[s.key]).filter((i) => now - i.at < 48 * HOURS && i.at < now + HOURS && (!s.general || aboutPolitics(i.title))).sort((a, b) => b.at - a.at).slice(0, perSource) : [];
    if (got.length) answered.push(s.key);
    items.push(...got.map((i) => ({ ...i, source: s.key })));
  }
  return { at: now, answered, stories: cluster(items).slice(0, keep) };
}

export async function fetchFeeds(fetcher = fetch, timeout = 6000) {
  const got = await Promise.all(SOURCES.map(async (s) => {
    try {
      const r = await fetcher(s.url, { headers: { "User-Agent": "news-headline-reader/1.0", Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml" }, signal: AbortSignal.timeout(timeout) });
      return r.ok ? [s.key, await r.text()] : null;
    } catch {
      return null;
    }
  }));
  return Object.fromEntries(got.filter(Boolean));
}

// The newest press releases on GOV.UK from Downing Street and the departments: the government's own account of what it has just announced or proposed. Releases from
// agencies and other public bodies (a medicine approved, a scholarship, an award) are left out.
const DEPARTMENT = /^(prime minister|department |ministry |hm treasury|home office|cabinet office|foreign|northern ireland office|office of the secretary of state|scotland office|attorney general)/i;
const ANNOUNCEMENTS = "https://www.gov.uk/api/search.json?filter_content_store_document_type=press_release&order=-public_timestamp&count=80&fields=title&fields=description&fields=link&fields=public_timestamp&fields=organisations";

// a long summary is cut between words and marked, not stopped in the middle of one
const shortened = (text, most) => (text.length <= most ? text : `${text.slice(0, most).replace(/\s+\S*$/, "").replace(/[\s,;:.]+$/, "")}…`);

export function announcements(body, keep = 12) {
  return (body?.results ?? []).flatMap((r) => {
    const at = Date.parse(r.public_timestamp);
    const by = r.organisations?.find((o) => DEPARTMENT.test(o.title ?? ""))?.title;
    if (!r.title || !r.link?.startsWith("/") || !Number.isFinite(at) || !by) return [];
    // the description is GOV.UK’s own one-line summary of the release
    return [{ title: r.title, link: `https://www.gov.uk${r.link}`, at, by, about: shortened(String(r.description ?? ""), 320) }];
  }).slice(0, keep);
}

export async function fetchAnnouncements(fetcher = fetch, timeout = 6000) {
  try {
    const r = await fetcher(ANNOUNCEMENTS, { signal: AbortSignal.timeout(timeout) });
    return r.ok ? announcements(await r.json()) : [];
  } catch {
    return [];
  }
}

// For the weekly check: the outlets whose feed gives nothing from the last week, which on a political feed means it has moved, broken or been closed to us.
export function silentFeeds(fetched, now = Date.now()) {
  return SOURCES.filter((s) => !parseFeed(fetched[s.key] ?? "").some((i) => now - i.at < 7 * 24 * HOURS)).map((s) => ({ name: s.name, problem: `its headline feed (${s.url}) has given nothing from the last week, so check the address in src/lib/newsFeeds.js` }));
}
