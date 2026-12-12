// What each row on the data list says today. Worked out in the reader's browser from today's date, so a refresh that stops running shows as late even though nothing was rebuilt.

const DAY = 86_400_000;
const daysSince = (date, now) => Math.floor((now.getTime() - new Date(`${date}T00:00:00Z`).getTime()) / DAY);

// The refresh runs once a day, with an afternoon catch-up; two full days without one means it has stopped.
export const DAILY_LATE_AFTER = 2;

export function rowStatus(row, now) {
  if (row.kind === "daily") {
    if (daysSince(row.date, now) > DAILY_LATE_AFTER) return { state: "due", word: "Refresh is late", when: "Last tried" };
    return row.ok ? { state: "ok", word: "Passed", when: "Collected" } : { state: "failed", word: "Did not update", when: "Last tried" };
  }
  const when = row.kind === "collected" ? "Collected" : "Checked";
  return daysSince(row.date, now) > row.every ? { state: "due", word: "Due a check", when } : { state: "ok", word: "Up to date", when };
}

export function summarise(rows, now) {
  const counts = { ok: 0, failed: 0, due: 0 };
  for (const row of rows) counts[rowStatus(row, now).state] += 1;
  return counts;
}

export const longDate = (date) => new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
