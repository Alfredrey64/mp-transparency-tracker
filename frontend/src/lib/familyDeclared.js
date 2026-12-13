// The two places where the Commons register records an MP's family (categories 9 and 10), laid out for the Ministers' interests page: one line for each family member, with the
// MP beside it. Pure, so it can be tested.

export const EMPLOYED = "Family members employed";
export const LOBBYING = "Family members engaged in third-party lobbying";

const labelled = (detail, label) => detail?.find((line) => line?.startsWith(`${label}: `))?.slice(label.length + 2) ?? null;

// The register's summary is the person's name followed by "employed" or "employed as Lobbyist".
export const relativeName = (summary) => String(summary ?? "").replace(/\s+employed(\s+as\s+lobbyist)?\s*$/i, "").trim();

// rows: current register entries, with `detail` lines where the site holds them (lib/registerDetails). people: MPs by id. An entry for someone who is no longer in the list
// of MPs is left out. Sorted by the MP's name.
export function familyLines(rows, people, category) {
  return rows
    .filter((row) => row.category === category && !row.ended && people.has(row.politician_id))
    .map((row) => ({
      id: row.id,
      mp: people.get(row.politician_id),
      name: relativeName(row.summary),
      relationship: labelled(row.detail, "Relationship"),
      job: labelled(row.detail, "Job"),
      employer: labelled(row.detail, "Employer"),
    }))
    .sort((a, b) => a.mp.name.localeCompare(b.mp.name) || a.name.localeCompare(b.name));
}

export const mpCount = (lines) => new Set(lines.map((line) => line.mp.id)).size;
