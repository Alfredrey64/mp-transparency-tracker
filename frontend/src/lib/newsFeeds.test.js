import { describe, it, expect } from "vitest";
import { SOURCES, parseFeed, cluster, headlines, announcements, silentFeeds } from "./newsFeeds";

const rss = (items) => `<?xml version="1.0"?><rss><channel><title>Feed</title>${items.map(([t, at, link = "http://example.org/a"]) => `<item><title><![CDATA[${t}]]></title><link>${link}</link><pubDate>${at}</pubDate><description>Words that are never kept</description></item>`).join("")}</channel></rss>`;
const item = (source, title, at = 0) => ({ source, title, at, link: `https://example.org/${source}/${at}` });

describe("reading a feed", () => {
  it("keeps the headline, the time and a secure link, and nothing of the article", () => {
    const [got] = parseFeed(rss([["Minister&#8217;s &amp;amp; plan", "Mon, 21 Dec 2026 10:00:00 GMT"]]));
    expect(got).toEqual({ title: "Minister’s & plan", link: "https://example.org/a", at: Date.parse("2026-12-21T10:00:00Z") });
  });
  it("reads Atom as well as RSS", () => {
    const atom = `<feed><entry><title type="html">A headline</title><link rel="alternate" href="https://example.org/x?a=1&amp;b=2"/><updated>2026-12-21T10:00:00Z</updated></entry></feed>`;
    expect(parseFeed(atom)).toEqual([{ title: "A headline", link: "https://example.org/x?a=1&b=2", at: Date.parse("2026-12-21T10:00:00Z") }]);
  });
  it("leaves out an item with no date, no address or an address that is not the web", () => {
    expect(parseFeed(rss([["No date", ""], ["Script", "Mon, 21 Dec 2026 10:00:00 GMT", "javascript:alert(1)"]]))).toEqual([]);
  });
});

describe("recognising the same story", () => {
  it("joins headlines that share their telling words, one per outlet", () => {
    const stories = cluster([
      item("bbc", "Smartphones for young children like giving them cigarettes", 3),
      item("mirror", "Giving children smartphones is like handing them cigarettes", 2),
      item("mirror", "Smartphones and cigarettes: what the children comparison means", 1),
      item("sky", "Rail fares to be capped next year", 4),
    ]);
    expect(stories.map((s) => [s.outlets, s.items.map((i) => i.source)])).toEqual([[2, ["bbc", "mirror"]], [1, ["sky"]]]);
  });
  it("does not join two stories that share only a name everyone uses", () => {
    const items = Array.from({ length: 10 }, (_, n) => item(`s${n}`, `Burnham Jones visit number${n} topic${n}`, n));
    expect(cluster(items)).toHaveLength(10);
  });
});

describe("what the page is sent", () => {
  const now = Date.parse("2026-12-22T12:00:00Z");
  const feed = rss([["Today", "Tue, 22 Dec 2026 09:00:00 GMT"], ["Last week", "Tue, 15 Dec 2026 09:00:00 GMT"], ["Dated tomorrow", "Wed, 23 Dec 2026 09:00:00 GMT"]]);
  it("keeps the last two days and names the outlets that answered", () => {
    const got = headlines({ bbc: feed, sky: "<html>blocked</html>" }, now);
    expect(got.answered).toEqual(["bbc"]);
    expect(got.stories.map((s) => s.items[0].title)).toEqual(["Today"]);
  });
  it("has a page of its own on every outlet to fall back on, and no two with one key", () => {
    expect(new Set(SOURCES.map((s) => s.key)).size).toBe(SOURCES.length);
    for (const s of SOURCES) for (const url of [s.url, s.home]) expect(url, s.key).toMatch(/^https:\/\//);
  });
});

describe("government announcements", () => {
  const release = (title, org) => ({ title, link: "/government/news/x", public_timestamp: "2026-12-22T09:00:00Z", organisations: org.map((t) => ({ title: t })) });
  it("keeps Downing Street and the departments, not agencies", () => {
    const got = announcements({ results: [release("A", ["Medicines and Healthcare products Regulatory Agency"]), release("B", ["Environment Agency", "Department for Environment, Food & Rural Affairs"]), release("C", ["HM Treasury"])] });
    expect(got.map((g) => [g.title, g.by])).toEqual([["B", "Department for Environment, Food & Rural Affairs"], ["C", "HM Treasury"]]);
  });
});

describe("the weekly check", () => {
  it("names a feed with nothing from the last week, whether it is old, broken or missing", () => {
    const now = Date.parse("2026-12-22T12:00:00Z");
    const fetched = Object.fromEntries(SOURCES.map((s) => [s.key, rss([["Fresh", "Mon, 21 Dec 2026 09:00:00 GMT"]])]));
    fetched.bbc = rss([["Old", "Mon, 05 Oct 2026 09:00:00 GMT"]]);
    delete fetched.sky;
    expect(silentFeeds(fetched, now).map((f) => f.name)).toEqual(["BBC News", "Sky News"]);
  });
});
