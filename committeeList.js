// Parliament's list of committees for one house, every page of it. The list holds bill and delegated legislation committees too, so it runs
// past 100 for the Commons: asking for one page of 100 silently left out the Work and Pensions and Women and Equalities committees.

const API = "https://committees-api.parliament.uk/api";
const PAGE = 100;

export async function everyCommittee(house, getJson) {
  const out = [];
  for (let skip = 0; ; skip += PAGE) {
    const data = await getJson(`${API}/Committees?CategoryId=1&House=${house}&take=${PAGE}&skip=${skip}`);
    out.push(...(data.items ?? []));
    if (!data.items?.length || out.length >= data.totalResults) return out;
  }
}

// The names the site relies on that the list does not have.
export const missingCommittees = (named, found) => {
  const names = new Set(found.map((c) => c.name));
  return [...new Set(named)].filter((name) => !names.has(name));
};
