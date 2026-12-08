// The database returns at most 1,000 rows a request, whatever is asked for, so anything that adds up a whole table reads it in pages.
// `query` builds the request afresh each time and must be on a table with an id.
export async function allRows(query) {
  const out = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await query().order("id").range(from, from + 999);
    if (error) throw error;
    out.push(...data);
    if (data.length < 1000) return out;
  }
}
