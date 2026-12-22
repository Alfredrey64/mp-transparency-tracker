// The small pieces the money pop-up needs from a tax rate series (data/taxSeries.json): a list of [date, value] pairs, oldest first.

// The value in force on a day, and the next one already set to replace it.
export function rateNow(series, today) {
  let value = null;
  let next = null;
  for (const [date, v] of series ?? []) {
    if (date <= today) value = v;
    else { if (v !== value) next = { date, value: v }; break; }
  }
  return { value, next };
}

const pounds = (v) => `£${Math.round(v).toLocaleString("en-GB")}`;

export function sayRate(value, as) {
  if (as === "gbp") return pounds(value);
  if (as === "p" || as === "litre") return `${value}p`;
  return `${value}%`;
}

export const sayBn = (n) => `£${n >= 20 ? Math.round(n).toLocaleString("en-GB") : n}bn`;

export const longDay = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
