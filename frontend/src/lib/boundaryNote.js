// What the Elections tab says about a seat's 2024 boundaries, from the Boundary Commission for England's final recommendations (data/boundaryChanges.json, built by
// scripts/build-boundary-changes.mjs). The commission covers England only, so a seat the file does not hold is in Scotland, Wales or Northern Ireland and the note says so
// instead of guessing. Pure and tested.

const key = (s) => String(s ?? "").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, " ").trim();

// seat name and the file -> { kind: "unchanged" | "redrawn" | "elsewhere", electorate, total, unchanged } or null while the file is not loaded.
export function boundaryNote(name, file) {
  if (!file?.seats) return null;
  const s = file.seats[key(name)];
  if (!s) return { kind: "elsewhere", total: file.total, unchanged: file.unchanged };
  return { kind: s.u ? "unchanged" : "redrawn", electorate: s.e ?? null, total: file.total, unchanged: file.unchanged };
}
