// Supabase caps a single request at 1000 rows no matter what limit/range is
// requested — a table that grows past that (financial_interests,
// party_donations, ...) silently returns an arbitrary partial slice instead
// of erroring, which is easy to miss since small tables never hit it.
//
// Pass a factory that builds a fresh query each call (Supabase query
// builders are single-use) — this pages through with .range() until a page
// comes back short.
//
// The pages after the first are asked for a few at a time, not one after the
// other. The votes table is over 50,000 rows, which is 53 pages; one at a time,
// each costs a full round trip, and on a phone (about 150 ms each way) that
// is eight seconds or more before the Rebels and Rankings pages can draw.
// Six at a time cuts that to about a sixth. The pages are put back in order, and
// anything after the first short page is ignored, exactly as before.
const PAGE_SIZE = 1000;
const AT_ONCE = 6;

export async function fetchAllRows(queryFactory) {
  const page = async (n) => {
    const { data, error } = await queryFactory().range(n * PAGE_SIZE, (n + 1) * PAGE_SIZE - 1);
    if (error) throw error;
    return data ?? [];
  };
  const all = await page(0);
  if (all.length < PAGE_SIZE) return all;
  for (let next = 1; ; next += AT_ONCE) {
    const batch = await Promise.all(Array.from({ length: AT_ONCE }, (_, i) => page(next + i)));
    for (const rows of batch) {
      all.push(...rows);
      if (rows.length < PAGE_SIZE) return all;
    }
  }
}
