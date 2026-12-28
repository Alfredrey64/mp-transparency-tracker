// The Commons votes of the latest week that had any, for the front page. Read from Parliament's Commons Votes service and kept by the host for half an hour,
// so the page is current without waiting for the daily data run. Nothing about the visitor is read, kept or passed on.
import { latestWeek } from "../src/lib/weekVotes.js";

const API = "https://commonsvotes-api.parliament.uk/data/divisions.json/search?queryParameters.take=25&queryParameters.skip=";

export default async function handler(req, res) {
  try {
    const rows = [];
    // a busy week has more than one page of votes
    for (let skip = 0; skip < 75; skip += 25) {
      const r = await fetch(`${API}${skip}`, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(6000) });
      if (!r.ok) throw new Error(String(r.status));
      const page = await r.json();
      rows.push(...page);
      if (page.length < 25 || latestWeek(rows).divisions.length < rows.length) break;
    }
    res.setHeader("Cache-Control", "public, max-age=0, s-maxage=1800, stale-while-revalidate=43200");
    res.status(200).json(latestWeek(rows));
  } catch {
    res.setHeader("Cache-Control", "no-store");
    res.status(502).json({ error: "the votes service did not answer" });
  }
}
