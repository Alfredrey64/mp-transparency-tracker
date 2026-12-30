// The dials on the Career tab's "at a glance" panel, worked out from summarise() in careerTimeline.js. Pure, so it can be tested.
// Each dial is one figure with a ring round it. The ring is always a share of something, and the line under the label says of what: of the career (time in a seat, in government,
// on the front bench, with the current party), of the elections fought, or of the committees they have ever sat on that they sit on now.

const YEAR = 365.25 * 24 * 3600 * 1000;
// Whole years completed, as the banner at the top of the page counts them.
const yrs = (n) => (n >= 1 ? `${Math.floor(n)}` : n > 0 ? "<1" : "0");
const years = (n) => `${yrs(n)} ${yrs(n) === "1" || yrs(n) === "<1" ? "year" : "years"}`;
const clamp = (n) => Math.max(0, Math.min(1, n || 0));
const percent = (n) => `${Math.round(n * 100)}%`;

export function glanceDials(s, now = Date.now(), party = {}) {
  const first = [s.firstElected, s.lordsFrom].filter(Boolean).map((d) => Date.parse(d)).sort((a, b) => a - b)[0];
  const span = Math.max(1, first ? (now - first) / YEAR : 1, (s.yearsInCommons || 0) + (s.yearsInLords || 0));
  const share = (n) => clamp(n / span);
  const length = (n) => ({ value: yrs(n), unit: yrs(n) === "1" || yrs(n) === "<1" ? "year" : "years" });

  const dials = [];
  if (s.lordsFrom) dials.push({ key: "lords", colour: "#C08BFF", ...length(s.yearsInLords), label: "in the Lords", note: `since ${s.lordsFrom.slice(0, 4)}`, fill: share(s.yearsInLords) });
  if (s.firstElected) {
    const fought = s.electionsWon + s.electionsLost;
    dials.push({ key: "commons", colour: "#6E9BFF", ...length(s.yearsInCommons), label: s.lordsFrom ? "as an MP" : "in the Commons", note: `first elected ${s.firstElected.slice(0, 4)}`, fill: share(s.yearsInCommons) });
    dials.push({ key: "elections", colour: "#9DB8FF", value: String(s.electionsWon), label: s.electionsWon === 1 ? "election won" : "elections won", note: s.electionsLost ? `of ${fought} fought` : "none lost", fill: clamp(s.electionsWon / Math.max(1, fought)) });
  }
  const post = (key, colour, count, time, one, many) => ({
    key, colour, value: String(count), label: count === 1 ? one : many, empty: !count,
    note: count ? `${years(time)}, ${percent(share(time))} of career` : "never held one", fill: count ? share(time) : 0,
  });
  dials.push(post("gov", "#35D6A0", s.governmentPosts, s.governmentYears, "government post", "government posts"));
  dials.push(post("shadow", "#FFB547", s.shadowPosts, s.shadowYears, "shadow post", "shadow posts"));
  dials.push({ key: "committees", colour: "#55C8EC", value: String(s.committees), label: s.committees === 1 ? "committee" : "committees", empty: !s.committees, note: s.committeesNow ? `${s.committeesNow} sitting now` : s.committees ? "none now" : "none yet", fill: s.committees ? clamp(s.committeesNow / s.committees) : 0 });
  dials.push({
    key: "party", colour: party.colour ?? "#A99BFF", value: String(s.partyChanges), label: s.partyChanges === 1 ? "party change" : "party changes",
    note: s.partyChanges ? (party.name ? `now ${party.name}` : "counting spells as an independent") : party.name ? `always ${party.name}` : "same party throughout",
    fill: s.partyChanges ? share(party.years) : 1,
  });
  return dials;
}
