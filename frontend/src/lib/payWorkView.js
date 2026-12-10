// Turns the saved pay and insecure work figures (data/payWork.json) into what the page shows. No rendering here, so it can be tested.

const QUARTER = { "Jan-Mar": 0, "Apr-Jun": 1, "Jul-Sep": 2, "Oct-Dec": 3 };

// "Jul-Sep 2026" -> 2026.625 (the middle of the quarter, as a year with a fraction); null if it is not a quarter.
export function quarterX(period) {
  const m = /^(Jan-Mar|Apr-Jun|Jul-Sep|Oct-Dec) (\d{4})$/.exec(String(period ?? ""));
  return m ? Number(m[2]) + QUARTER[m[1]] / 4 + 0.125 : null;
}

// 1,252,071 -> "1.25 million"; 520,450 -> "520,000". The survey is a sample, so the figures are rounded and never shown to the last person.
export function peopleText(n) {
  if (!Number.isFinite(n)) return "";
  if (n >= 995_000) return `${(Math.round(n / 10_000) / 100).toFixed(2).replace(/0$/, "")} million`;
  return (Math.round(n / 1000) * 1000).toLocaleString("en-GB");
}

export const pctText = (p) => `${(Math.round(p * 10) / 10).toFixed(1)}%`;

// The chart's lines. The Office for National Statistics changed how it counts between Oct-Dec 2019 and Jan-Mar 2020, so the figures are drawn as two lines with a gap, never one joined line.
export function trendLines(trend, colour) {
  const points = trend.map((q) => ({ x: quarterX(q.period), y: q.people / 1e6, label: `${q.period}: ${peopleText(q.people)} people, ${pctText(q.pct)} of people in work` })).filter((p) => p.x !== null);
  return [
    { name: "Counted the older way", color: colour, points: points.filter((p) => p.x < 2020) },
    { name: "Counted the newer way", color: colour, points: points.filter((p) => p.x >= 2020) },
  ].filter((l) => l.points.length);
}

// The same quarter a year earlier, because the figures are not seasonally adjusted and only the same quarter is a fair comparison.
export function yearOnYear(trend) {
  const last = trend.at(-1);
  if (!last) return null;
  const m = /^(.*) (\d{4})$/.exec(last.period);
  const before = trend.find((q) => q.period === `${m[1]} ${Number(m[2]) - 1}`);
  if (!before) return null;
  return { period: before.period, people: last.people - before.people, share: (last.people - before.people) / before.people, pctPoints: Math.round((last.pct - before.pct) * 100) / 100 };
}

// The row of rates in force on `now` and the next one announced after it (rows are newest first, each with `from: "YYYY-MM"`).
export function ratesNow(rows, now = new Date()) {
  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const current = rows.find((r) => r.from <= month) ?? null;
  const next = [...rows].reverse().find((r) => r.from > month) ?? null;
  return { current, next };
}

export const money = (v) => `£${v.toFixed(2)}`;

// The top (oldest-age) rate in each row, oldest first: the age it applies to has come down over the years (25, then 23, then 21), so each keeps its own band name.
export function mainRates(rows) {
  return [...rows].reverse().map((r) => ({ from: r.from, year: Number(r.from.slice(0, 4)), band: r.bands[0].band, rate: r.bands[0].rate }));
}

// How far the top rate has risen between the first row and the one in force, as a share.
export function mainRise(rows, now = new Date()) {
  const { current } = ratesNow(rows, now);
  const series = mainRates(rows);
  if (!current || !series.length) return null;
  const first = series[0];
  const rate = current.bands[0].rate;
  return { from: first, rate, share: (rate - first.rate) / first.rate };
}
