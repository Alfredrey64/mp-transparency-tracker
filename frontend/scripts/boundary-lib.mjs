// Reading the Boundary Commission for England's "Final recommendations: facts and figures" workbook (2023 review) into the file behind the boundary note on each English seat's page.
// Each regional sheet lists the new constituencies with their electorate and whether the seat is "unchanged from existing": Y when the commission kept the old seat as it was,
// N when it redrew it. The workbook covers England only; Scotland, Wales and Northern Ireland have their own commissions, so their seats are left out rather than guessed.

// The key the site uses to match a seat by name (the same rule as normalise() in src/lib/constituency.js).
export const seatKey = (s) => String(s ?? "").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, " ").trim();

const SUFFIX = /\s+(BC|CC)\s*$/;

// One regional sheet's rows -> [{ name, electorate, unchanged }]; empty when it is not a regional sheet.
export function readRegion(rows) {
  const head = String(rows?.[0]?.[0] ?? "");
  if (!/Final Recommendations\s+Con\w*\s+name/i.test(head)) return [];
  const out = [];
  for (const r of rows.slice(1)) {
    const name = String(r?.[0] ?? "").trim();
    const flag = String(r?.[2] ?? "").trim().toUpperCase();
    if (!SUFFIX.test(name) || (flag !== "Y" && flag !== "N")) continue;
    out.push({ name: name.replace(SUFFIX, ""), electorate: Number(r[1]) || null, unchanged: flag === "Y" });
  }
  return out;
}

// All sheets (name -> rows) -> { seats: { key: { n, e, u } }, total, unchanged }, or null when too few seats were read to trust.
export function buildBoundaries(book) {
  const seats = {};
  for (const rows of Object.values(book)) {
    for (const s of readRegion(rows)) seats[seatKey(s.name)] = { n: s.name, e: s.electorate, u: s.unchanged };
  }
  const list = Object.values(seats);
  if (list.length < 500 || list.length > 560) return null;
  return { seats, total: list.length, unchanged: list.filter((s) => s.u).length };
}
