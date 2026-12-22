// Live headlines for the "In the news" page. Reads the publishers' own news feeds (see src/lib/newsFeeds.js) and returns headline, outlet, time and link, grouped by story.
// The host keeps each answer for fifteen minutes and serves it while fetching the next, so the publishers are asked a few times an hour however many people visit.
// Nothing about the visitor is read, kept or passed on. If this is not running, the page says so and links to each outlet.

import { fetchAnnouncements, fetchFeeds, headlines } from "../src/lib/newsFeeds.js";

export default async function handler(req, res) {
  const [feeds, government] = await Promise.all([fetchFeeds(), fetchAnnouncements()]);
  const data = { ...headlines(feeds), government };
  if (data.answered.length < 3) {
    res.setHeader("Cache-Control", "no-store");
    res.status(502).json({ error: "too few feeds answered" });
    return;
  }
  res.setHeader("Cache-Control", "public, max-age=0, s-maxage=900, stale-while-revalidate=43200");
  res.status(200).json(data);
}
