// The rate or allowance in force today, and since when, from the same figures the Taxes pages are drawn from (data/taxSeries.json). Text that quotes one is written from this,
// so it changes by itself on the day a new figure takes effect.
import SERIES from "../data/taxSeries.json";

export function inForce(key, today = new Date().toISOString().slice(0, 10)) {
  const past = (SERIES[key] ?? []).filter(([from]) => from <= today);
  const [since, value] = past.at(-1) ?? [null, null];
  return { since, value };
}
export const pounds = (n) => `£${Number(n).toLocaleString("en-GB")}`;
export const monthYear = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
export const yearOf = (iso) => String(iso).slice(0, 4);
