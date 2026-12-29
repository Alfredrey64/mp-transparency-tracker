// The rules for reading "people with significant control" from Companies House, and for walking from a publishing company up to whoever is at the top.

const BANDS = { "25-to-50": "25", "50-to-75": "50", "75-to-100": "75" };

// One entry of the register as the site keeps it: who, how much, and the company number where it is a UK company that can itself be looked up.
export function controller(item) {
  const out = { name: String(item.name ?? "").replace(/^(Mr|Mrs|Ms|Miss|Mx|Dr)\.?\s+/i, "").trim() };
  for (const nature of item.natures_of_control ?? []) {
    const stake = /^(ownership-of-shares|voting-rights)-(\d+-to-\d+)-percent/.exec(nature);
    if (stake) out[stake[1] === "voting-rights" ? "votes" : "shares"] = BANDS[stake[2]];
    else if (/^right-to-appoint-and-remove/.test(nature)) out.board = true;
    else if (/^significant-influence-or-control/.test(nature)) out.influence = true;
  }
  const id = item.identification ?? {};
  const number = String(id.registration_number ?? "").replace(/\s/g, "").toUpperCase();
  const abroad = id.country_registered && !/united kingdom|england|wales|scotland|northern ireland|great britain|^uk$|companies house|companies act/i.test(`${id.country_registered} ${id.legal_authority ?? ""}`);
  if (String(item.kind ?? "").startsWith("corporate") && !abroad && /^(\d{6,8}|[A-Z]{2}\d{6})$/.test(number)) out.number = /^\d+$/.test(number) ? number.padStart(8, "0") : number;
  return out;
}

// Those still in control, from the register's answer.
export const current = (items) => (items ?? []).filter((i) => !i.ceased_on && !i.ceased && i.name).map(controller);

// Reads each starting company and every UK company that controls it, up to the top. `read(number)` gives { name, controllers }. A company that cannot be read keeps
// what was saved before, so one bad answer never empties the page.
export async function walk(roots, read, previous = {}, limit = 80) {
  const companies = {};
  const queue = [...new Set(roots)];
  const failed = [];
  while (queue.length && Object.keys(companies).length < limit) {
    const number = queue.shift();
    if (companies[number]) continue;
    try {
      companies[number] = await read(number);
    } catch (error) {
      failed.push(`${number}: ${error.message}`);
      if (previous[number]) companies[number] = previous[number];
    }
    for (const c of companies[number]?.controllers ?? []) if (c.number && !companies[c.number]) queue.push(c.number);
  }
  const sorted = Object.fromEntries(Object.keys(companies).sort().map((k) => [k, companies[k]]));
  return { companies: sorted, failed };
}
