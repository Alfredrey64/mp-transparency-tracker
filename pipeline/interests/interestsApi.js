// Parliament's register of Members' interests. It returns at most 20 entries a request, whatever is asked for, so every list is paged.

import { fetchRetry } from "../shared/httpFetch.js";

const API = "https://interests-api.parliament.uk/api/v1/Interests";
const PAGE = 20;

async function pages(query, fetcher) {
  const items = [];
  for (let skip = 0; ; skip += PAGE) {
    const res = await fetcher(`${API}?${query}Take=${PAGE}&Skip=${skip}`);
    if (!res.ok) throw new Error(`Interests API error: ${res.status}`);
    const data = await res.json();
    items.push(...(data.items ?? []));
    if (!data.items?.length || items.length >= data.totalResults) return items;
  }
}

export const memberInterests = (memberId, fetcher = fetchRetry) => pages(`MemberId=${memberId}&`, fetcher);
export const allInterests = (fetcher = fetchRetry) => pages("", fetcher);

// One entry by its number, including one that has since left the published register. null if there is no such entry.
export async function oneInterest(id, fetcher = fetchRetry) {
  const res = await fetcher(`${API}/${id}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Interests API error for entry ${id}: ${res.status}`);
  return res.json();
}
