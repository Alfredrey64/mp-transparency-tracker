// The Electoral Commission's register of donations to parties.

import { fetchRetry } from "../shared/httpFetch.js";

const PAGE = 50; // the API ignores a larger `rows` and always returns 50

export function ecDate(value) {
  // The API returns dates as ASP.NET-style "/Date(1234567890000)/" strings.
  const match = /\/Date\((\d+)\)\//.exec(value ?? "");
  return match ? new Date(Number(match[1])).toISOString().slice(0, 10) : null;
}

// Every donation to a party accepted between two dates (YYYY-MM-DD). Throws rather than return part of the list.
export async function partyDonations(from, to, fetcher = fetchRetry, pauseMs = 150) {
  const all = [];
  for (let start = 0; ; start += PAGE) {
    const res = await fetcher(`https://search.electoralcommission.org.uk/api/search/Donations?rows=${PAGE}&start=${start}&sort=AcceptedDate&order=desc&et=pp&date=Accepted&from=${from}&to=${to}`, { headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error(`Electoral Commission API error: ${res.status}`);
    const data = await res.json();
    const items = data.Result ?? [];
    all.push(...items);
    if (all.length >= data.Total) return all;
    if (items.length < PAGE) throw new Error(`The Electoral Commission list stopped at ${all.length} of ${data.Total}`);
    if (pauseMs) await new Promise((resolve) => setTimeout(resolve, pauseMs));
  }
}
