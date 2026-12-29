// "On now in the Commons": reads the feed behind the screens inside Parliament (now-api.parliament.uk, the official annunciator service). A message is a set of slides;
// a slide is lines of capitals, sometimes a member who is speaking, and a bell when MPs are called to vote. Pure and tested; used by api/commons-now.js and the page.

const QUIET = new Set(["BlankSlide", "NotSitting", "HouseRisen"]);
const LONDON_DAY = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London" });

export const londonDay = (now = Date.now()) => LONDON_DAY.format(now);

const clean = (text) => String(text ?? "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

// The parts of a message this site shows. Times from the service are London time with no zone written, so they are kept as text and never shifted.
export function parseScreen(message) {
  if (!message || !Array.isArray(message.slides) || !message.publishTime) return null;
  const slide = message.slides.find((s) => !QUIET.has(s.type) && (s.lines ?? []).some((l) => clean(l.content) || l.member)) ?? null;
  const lines = [];
  let member = null;
  let division = false;
  for (const l of slide?.lines ?? []) {
    if (l.member?.id && l.member.nameDisplayAs) { member ??= { id: l.member.id, name: l.member.nameDisplayAs }; continue; }
    const text = clean(l.content);
    if (l.style === "Division" || /^division$/i.test(text)) { division = true; continue; }
    if (text && l.style !== "Footer") lines.push(text);
  }
  return {
    id: message.id,
    published: String(message.publishTime).slice(0, 19),
    time: String(slide?.speakerTime ?? slide?.slideTime ?? message.publishTime).slice(11, 16),
    quiet: !slide,
    lines,
    member,
    division: division || slide?.type === "Division",
    bell: Boolean(message.showCommonsBell),
    notes: (message.scrollingMessages ?? []).map((m) => clean(m.content)).filter(Boolean).slice(0, 2),
  };
}

// The house is shown as sitting only while the screen has something on it that was put there today: a screen left over from another day is never passed off as live.
export const isOn = (screen, now = Date.now()) => Boolean(screen && !screen.quiet && screen.published.slice(0, 10) === londonDay(now));

// What the capitals on the screen mean. The first that fits wins, so the narrower ones come first.
const KINDS = [
  [/DIVISION/, "A vote", "MPs are voting. They walk into one of two lobbies, Aye or No, and have about eight minutes to get there.", "#C2352B"],
  [/PRIME MINISTER'?S.*QUESTIONS|PRIME MINISTER'?S$/, "Prime Minister’s Questions", "The Prime Minister answers MPs for about half an hour. The Leader of the Opposition gets six questions.", "#9A3F55"],
  [/URGENT QUESTION/, "An urgent question", "The Speaker has made a minister come and answer about something that has just happened.", "#B45A3C"],
  [/BUSINESS QUESTION|BUSINESS STATEMENT/, "Next week’s business", "The Leader of the House sets out what the Commons will debate next, and MPs ask for more.", "#5A4FCF"],
  [/^QUESTION\b|ORAL QUESTIONS|TOPICAL QUESTIONS/, "Questions to ministers", "A department’s ministers answer MPs, one question at a time, usually for about an hour.", "#2C5F9E"],
  [/STATEMENT/, "A ministerial statement", "A minister is telling MPs about something new, then taking their questions.", "#1F6E55"],
  [/POINTS? OF ORDER/, "A point of order", "An MP is asking the Speaker about the rules of the House.", "#7A5AF0"],
  [/PRAYERS/, "Prayers", "The sitting opens with prayers, led by the Speaker’s Chaplain. Cameras stay off.", "#6B7280"],
  [/TEN.MINUTE RULE/, "A ten minute rule bill", "A backbencher has ten minutes to argue for a new law. Another MP may speak against it.", "#1F7A6E"],
  [/ADJOURNMENT/, "The adjournment debate", "The last half hour of the day: one MP raises a subject and a minister replies.", "#33415C"],
  [/SECOND READING/, "A bill’s second reading", "MPs debate what a bill is for, then decide whether it goes any further.", "#1F7A4D"],
  [/REPORT STAGE|REMAINING STAGES|THIRD READING|COMMITTEE OF THE WHOLE|LORDS AMENDMENTS/, "Work on a bill", "MPs are going through changes to a bill, or deciding whether to pass it.", "#1F7A4D"],
  [/BACKBENCH/, "A backbench debate", "A debate on a subject chosen by backbench MPs, not by the government.", "#0F766E"],
  [/PETITION/, "A petition", "An MP is presenting a petition from the public to the House.", "#C2611C"],
];
const DEBATE = ["A debate", "MPs are debating this in the chamber. The Speaker or a deputy calls them one at a time.", "#2F80ED"];

export function explain(screen) {
  if (!screen || screen.quiet) return null;
  const text = screen.lines.join(" ").toUpperCase().replace(/’/g, "'");
  const found = screen.division ? KINDS[0] : KINDS.slice(1).find(([pattern]) => pattern.test(text));
  const [label, about, colour] = found ? found.slice(1) : DEBATE;
  return { label, text: about, colour };
}

// The times read back from a sitting day, when the house is not sitting now.
export const REPLAY_TIMES = Array.from({ length: 27 }, (_, i) => { const at = 9 * 60 + 40 + i * 30; return `${String(Math.floor(at / 60)).padStart(2, "0")}:${String(at % 60).padStart(2, "0")}`; });

// Screens from one day, oldest first, with repeats and blanks dropped.
export function replayOf(screens, day) {
  const seen = new Set();
  return screens
    .filter((s) => s && !s.quiet && s.published.slice(0, 10) === day && !seen.has(s.id) && seen.add(s.id))
    .sort((a, b) => a.published.localeCompare(b.published));
}

// The next day the Commons is due to sit, from Parliament's calendar of breaks, or null when the calendar does not reach far enough to say.
export function nextSitting(calendar, today) {
  if (!calendar?.to) return null;
  const away = (calendar.away ?? []).filter((a) => a.house === "Commons");
  const day = new Date(`${today}T12:00:00Z`);
  for (let i = 0; i < 120; i += 1) {
    day.setUTCDate(day.getUTCDate() + 1);
    const iso = day.toISOString().slice(0, 10);
    if (iso > calendar.to) return null;
    const weekday = day.getUTCDay();
    if (weekday === 0 || weekday === 6) continue;
    // Fridays are only sometimes sitting days, so one is never promised as the day of return
    if (weekday === 5) continue;
    if (!away.some((a) => iso >= a.from && iso <= a.to)) return iso;
  }
  return null;
}
