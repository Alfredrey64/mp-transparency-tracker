// The last twelve months of the government's receipts and spending, from the ONS series the site already holds. Used by the funding page.

// The last `n` values of a series that ends at `end`, or null if the series has a gap or is too short.
function lastN(points, n, end) {
  const i = points.findIndex(([p]) => p === end);
  if (i < n - 1) return null;
  return points.slice(i - n + 1, i + 1).reduce((a, [, v]) => a + v, 0);
}

export function computeMoneyIn(series) {
  const pts = (id) => series[id]?.points ?? [];
  const end = pts("receipts-m").at(-1)?.[0];
  if (!end) return null;
  const sum = (id) => lastN(pts(id), 12, end);
  const total = sum("receipts-m"), paye = sum("paye-m"), sa = sum("sa-m"), nics = sum("nics-m"), spending = sum("spending-m");
  if ([total, paye, sa, nics, spending].some((v) => v === null)) return null;
  const four = (id) => { const last = pts(id).at(-1)?.[0]; const v = last ? lastN(pts(id), 4, last) : null; return v === null ? null : { value: v, last }; };
  return { end, total, income: paye + sa, nics, rest: total - paye - sa - nics, spending, gap: spending - total, vat: four("vat-q"), corp: four("corp-q") };
}

