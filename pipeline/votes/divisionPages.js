// The Commons Votes API hands out 25 divisions at a time, newest first. Read pages back to the oldest division already saved (so that the
// whole saved set is rewritten, and no older ones are added), or a few pages when nothing is saved yet.
const PAGE = 25;
const FIRST_RUN = 100;
const MOST = 300;

export async function recentDivisionIds(fetchPage, oldestSaved) {
  const ids = [];
  for (let skip = 0; skip < (oldestSaved === null ? FIRST_RUN : MOST); skip += PAGE) {
    const page = await fetchPage(skip);
    ids.push(...page.filter((id) => oldestSaved === null || id >= oldestSaved));
    // The newest page is always taken whole, so one out-of-order id cannot stop new votes being saved.
    if (page.length < PAGE || (oldestSaved !== null && page.some((id) => id <= oldestSaved))) break;
  }
  return ids;
}
