// What the "Early day motions" part of an MP's page says about the counts in data/edms.json. Pure and tested.

// An MP's entry and the file -> what to show, or null when there is nothing to compare with.
export function describeEdms(entry, file) {
  if (!entry || !file || !Number.isFinite(file.median)) return null;
  const { signed, tabled } = entry;
  const typical = file.median;
  let against = "about the same as the typical MP";
  if (signed === 0 && typical === 0) against = "the same as the typical MP";
  else if (signed >= typical * 1.5 + 1) against = "more than the typical MP";
  else if (signed <= typical * 0.5 - 1) against = "fewer than the typical MP";
  return { signed, tabled, typical, against, latest: entry.latest ?? [] };
}

export const edmUrl = (id) => `https://edm.parliament.uk/early-day-motion/${id}`;
