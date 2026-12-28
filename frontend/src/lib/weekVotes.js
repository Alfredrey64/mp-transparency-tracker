// Groups the Commons Votes service's rows into the latest week that had any. Imports nothing, so the little service (api/week.js) can use it as it is.

const iso = (d) => d.toISOString().slice(0, 10);

// The Monday of the week a day falls in.
export function mondayOf(day) {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return iso(d);
}

// Every division of the most recent week that had any, from the Commons Votes service's rows.
export function latestWeek(rows) {
  const all = (rows ?? []).map((r) => ({ id: r.DivisionId, date: r.Date ? String(r.Date).slice(0, 10) : null, title: String(r.Title ?? "").trim(), aye: r.AyeCount, no: r.NoCount })).filter((d) => d.id && d.date && d.title);
  if (!all.length) return { from: null, to: null, divisions: [] };
  const to = all.reduce((max, d) => (d.date > max ? d.date : max), all[0].date);
  const from = mondayOf(to);
  return { from, to, divisions: all.filter((d) => d.date >= from) };
}
