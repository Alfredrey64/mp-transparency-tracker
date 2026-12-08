// Rows from the saved register of MPs' interests, before anything is added up.

// The same register entry saved twice is counted once (some were, by an early version of the collector).
export function uniqueEntries(rows) {
  const seen = new Set();
  return (rows ?? []).filter((row) => {
    if (!row.source_url) return true;
    if (seen.has(row.source_url)) return false;
    seen.add(row.source_url);
    return true;
  });
}
