// billsApi.js — reading Parliament's Bills API, shared by the bills fetch and the daily check of what was saved.

import { fetchRetry } from "../shared/httpFetch.js";

const BASE = "https://bills-api.parliament.uk/api/v1/Bills";

async function listPage(query) {
  const res = await fetchRetry(`${BASE}?${query}`);
  if (!res.ok) throw new Error(`Bills list API error: ${res.status}`);
  return res.json();
}

export const recentBills = async (take = 100) => (await listPage(`SortOrder=DateUpdatedDescending&Take=${take}`)).items ?? [];

// Every bill of one session, so one that has never been in the recently updated hundred is still listed.
export async function sessionBills(session) {
  const all = [];
  for (let skip = 0; skip < 2000; skip += 100) {
    const data = await listPage(`Session=${session}&Take=100&Skip=${skip}`);
    all.push(...(data.items ?? []));
    if ((data.items ?? []).length < 100) break;
  }
  return all;
}

// The full record, or null when Parliament no longer has one under that number.
export async function billDetail(billId) {
  const res = await fetchRetry(`${BASE}/${billId}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Bill detail API error for ${billId}: ${res.status}`);
  return res.json();
}
