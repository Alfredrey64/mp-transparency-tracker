// The next big polling day and what is elected on it, for the Next election day page. Everything is worked out from the council list and
// from how often the law says each devolved parliament is elected, so the page moves on to the following election by itself.
import { upcomingDates, daysUntil, nationOf } from "./localElections";
import { controlGroup, longDate } from "./councils";
import { NATIONS } from "../data/devolvedElections";

export const NATION_ORDER = ["England", "Scotland", "Wales", "Northern Ireland"];

// Years between ordinary elections, from the Act that sets each one.
export const TERMS = {
  scotland: { years: 5, source: "https://www.legislation.gov.uk/ukpga/1998/46/section/2" },
  wales: { years: 4, source: "https://www.legislation.gov.uk/ukpga/2006/32/section/3" },
  ni: { years: 5, source: "https://www.legislation.gov.uk/ukpga/1998/47/section/31" },
};

// A day with only a handful of councils (a single seat, or the City of London's own cycle) is not an election day for most people.
const ENOUGH_COUNCILS = 10;

const iso = (y, m, d) => new Date(Date.UTC(y, m - 1, d)).toISOString().slice(0, 10);
const shift = (date, days) => new Date(Date.parse(`${date}T12:00:00Z`) + days * 86400000).toISOString().slice(0, 10);
const weekday = (date) => new Date(`${date}T12:00:00Z`).getUTCDay();

export function firstThursdayOfMay(year) {
  const first = iso(year, 5, 1);
  return shift(first, (4 - weekday(first) + 7) % 7);
}

// Each devolved parliament's next ordinary election, counted on from its last one.
export function parliamentVotes(today = new Date(), nations = NATIONS) {
  const now = today.toISOString().slice(0, 10);
  return nations.flatMap((n) => {
    const last = n.elections.at(-1);
    const term = TERMS[n.key];
    if (!last || !term) return [];
    const date = firstThursdayOfMay(Number(last.date.slice(0, 4)) + term.years);
    // A date already gone by means the results have not been added yet: say nothing rather than guess the one after.
    return date < now ? [] : [{ key: n.key, nation: n.name, body: n.body, date, last, seats: last.total ?? n.seats, source: term.source }];
  });
}

export function nextElectionDay(index, today = new Date()) {
  const now = today.toISOString().slice(0, 10);
  const council = upcomingDates(index, today).find((d) => d.councils.length >= ENOUGH_COUNCILS);
  const parliament = parliamentVotes(today);
  const date = [council?.date, ...parliament.map((p) => p.date)].filter((d) => d && d >= now).sort()[0];
  if (!date) return null;

  const voting = council?.date === date ? council.councils : [];
  const ids = new Set(voting.map((c) => c.id));
  const nations = NATION_ORDER.map((name) => {
    const all = index.filter((c) => nationOf(c.id) === name && !c.replaced);
    const councils = voting.filter((c) => nationOf(c.id) === name);
    const full = new Map(index.map((c) => [c.id, c]));
    const control = new Map();
    for (const c of councils) {
      const group = controlGroup(full.get(c.id).control);
      control.set(group, (control.get(group) ?? 0) + 1);
    }
    return {
      name,
      councils,
      seats: councils.reduce((n, c) => n + c.seatsUp, 0),
      notVoting: all.filter((c) => !ids.has(c.id)).length,
      control: [...control.entries()].map(([group, count]) => ({ group, count })).sort((a, b) => b.count - a.count || a.group.localeCompare(b.group)),
      parliament: parliament.find((p) => p.nation === name && p.date === date) ?? null,
    };
  });

  // London's boroughs keep their own four-year cycle, so it is worth saying when none of them are voting.
  const london = index.filter((c) => c.id.startsWith("E09"));
  return {
    date,
    dateText: longDate(date),
    days: daysUntil(date, today),
    councils: voting.length,
    seats: voting.reduce((n, c) => n + c.seatsUp, 0),
    londonSitsOut: london.length > 0 && london.every((c) => !ids.has(c.id)),
    nations,
  };
}

// Easter Sunday, by the usual Gregorian calculation.
export function easterSunday(year) {
  const a = year % 19, b = Math.floor(year / 100), c = year % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  return iso(year, month, ((h + l - 7 * m + 114) % 31) + 1);
}

// The bank holidays that can fall in the few weeks before a May election: Good Friday, Easter Monday and the first Monday in May.
function springHolidays(year) {
  const easter = easterSunday(year);
  const may = iso(year, 5, 1);
  return new Set([shift(easter, -2), shift(easter, 1), shift(may, (1 - weekday(may) + 7) % 7)]);
}

export function workingDaysBefore(date, count) {
  const holidays = springHolidays(Number(date.slice(0, 4)));
  let day = date;
  for (let left = count; left > 0; ) {
    day = shift(day, -1);
    if (weekday(day) % 6 !== 0 && !holidays.has(day)) left -= 1;
  }
  return day;
}

// The road to polling day: each deadline with its calendar date, and how far along the road it and today sit (0 to 1).
export function road(date, deadlines, today = new Date()) {
  const stops = deadlines.map((d) => ({ ...d, date: workingDaysBefore(date, d.days) }));
  const days = (d) => daysUntil(d, today);
  return {
    stops: stops.map((s) => ({ ...s, dateText: longDate(s.date), days: days(s.date), passed: days(s.date) < 0 })),
    weeksAway: Math.max(0, Math.floor(days(date) / 7)),
  };
}
