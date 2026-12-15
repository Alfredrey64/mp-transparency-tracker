// Small helpers for the Ministers' meetings page.

const UTC = { timeZone: "UTC" };

export function monthLabel(dateStr) {
  return new Date(dateStr).toLocaleDateString("en-GB", { month: "long", year: "numeric", ...UTC });
}

export function dayParts(dateStr) {
  const d = new Date(dateStr);
  return {
    day: d.toLocaleDateString("en-GB", { day: "numeric", ...UTC }),
    weekday: d.toLocaleDateString("en-GB", { weekday: "short", ...UTC }),
  };
}

// "Department for Work and Pensions" reads better in a row as "Work and Pensions".
// The Foreign, Commonwealth & Development Office is the Foreign Office, which also stops its long name breaking mid-word in a narrow column.
export function shortDepartment(name) {
  if (/^Foreign, Commonwealth (&|and) Development Office$/i.test(name)) return "Foreign Office";
  return name.replace(/^(Department|Ministry) (for|of) (the )?/i, "");
}

// Roundtables can list a dozen attendees in one comma-separated string. This
// splits them so the page can show the first few and keep the rest a tap away.
export function splitAttendees(organisation, show = 3) {
  const all = organisation.split(",").map((n) => n.trim()).filter(Boolean);
  if (all.length <= show + 1) return { shown: all, rest: [], total: all.length };
  return { shown: all.slice(0, show), rest: all.slice(show), total: all.length };
}

// [[name, count], …] most first, ties in first-seen order.
export function tally(items, pick) {
  const counts = new Map();
  for (const it of items) counts.set(pick(it), (counts.get(pick(it)) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1]);
}

// The saved file's rows ([department number, minister, date, who, why]) as meetings, newest first.
export function meetingsFrom(file) {
  return file.meetings
    .map(([d, minister, date, organisation, purpose], id) => ({ id, minister, date, organisation, purpose, department: file.departments[d].name, url: file.departments[d].url }))
    .sort((a, b) => b.date.localeCompare(a.date));
}

// The quarter most departments' latest return covers, and the ones whose latest is older than that.
export function mainQuarter(departments) {
  if (!departments.length) return null;
  const [key] = tally(departments, (d) => d.quarter.key).sort((a, b) => b[1] - a[1] || b[0] - a[0])[0];
  const { label } = departments.find((d) => d.quarter.key === key).quarter;
  return { label, older: departments.filter((d) => d.quarter.key < key) };
}

export function longDate(iso) {
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", ...UTC });
}
