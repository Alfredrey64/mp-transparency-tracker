// Headline figures the site-wide search can answer directly ("minimum wage", "zero hours"), built from the small saved file data/payWork.json (written by fetch-payWork.js).
// A row says the figure in a line and opens the page that explains it. The statistics that come from the Office for National Statistics are answered separately, from their own files.

import { ratesNow, peopleText, pctText, money } from "./payWorkView";

const norm = (s) => String(s ?? "").toLowerCase().replace(/[^a-z0-9£%& ]/g, " ").replace(/\s+/g, " ").trim();
const monthYear = (from) => new Date(`${from}-01T12:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });

// "21 and over" -> "National Living Wage (21 and over)"; every other band is the National Minimum Wage for that age. An apprentice rate is named as one.
function wageName(band, first) {
  if (first) return `National Living Wage, the adult minimum wage (${band})`;
  return `National Minimum Wage (${/^apprentice/i.test(band) ? "apprentice rate" : band.toLowerCase()})`;
}

export function buildKeyFigures(pay, now = new Date()) {
  const out = [];
  const rows = pay?.minimumWage?.rows;
  if (rows?.length) {
    const { current, next } = ratesNow(rows, now);
    if (current) {
      current.bands.forEach((b, i) => {
        const label = wageName(b.band, i === 0);
        const nextRate = next?.bands.find((x) => x.band === b.band);
        const sub = `${money(b.rate)} an hour since ${monthYear(current.from)}${nextRate ? `, rising to ${money(nextRate.rate)} in ${monthYear(next.from)}` : ""}`;
        out.push({ id: `wage-${i}`, order: i, label, sub, hash: "#/payWork", text: norm(`${label} minimum wage national minimum wage living wage hourly pay lowest legal pay ${b.band}`) });
      });
    }
  }
  const zh = pay?.zeroHours?.latest;
  if (zh) {
    const label = "People on zero-hours contracts";
    out.push({ id: "zero-hours", order: 10, label, sub: `${peopleText(zh.people)} people, ${pctText(zh.pct)} of everyone in work, ${zh.period}`, hash: "#/payWork", text: norm(`${label} zero hours zero hour contracts insecure work gig casual contracts no guaranteed hours`) });
  }
  return out;
}
