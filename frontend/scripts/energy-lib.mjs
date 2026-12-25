// DESNZ can publish a year's household bills (in December) before the ONS has that year's average price index (in January). The page shows every bill in today's money,
// which cannot be worked out for such a year, so it is held back until the index for it is out. Without this the page read "NaN".
export function upToPrices(bills, annual) {
  const keep = bills.years.map((y) => Number.isFinite(annual[String(y)]));
  if (keep.every(Boolean)) return bills;
  console.log(`  bills for ${bills.years.filter((_, i) => !keep[i]).join(", ")} are held until the ONS publishes that year's average price index`);
  const kept = (values) => values.filter((_, i) => keep[i]);
  return { ...bills, years: kept(bills.years), electricity: kept(bills.electricity), gas: kept(bills.gas) };
}
