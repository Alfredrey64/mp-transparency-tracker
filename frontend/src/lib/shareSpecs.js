// What goes on each share card, as plain data. The drawing is in
// shareCard.js; keeping the content here means it can be tested without a
// canvas. A card is 1200 x 630 (an MP's report card is taller, see reportCard.js) and holds a kicker, a title, a subtitle, up to
// four big figures, up to six bars and/or a hexagon map, and a footer.
import { inTotals, totalOf, oneRowPerEntry } from "./moneyKinds.js";
import { financialYearLabel } from "./format.js";

const colour = (c, fallback = "#8A8FA8") => (c ? (String(c).startsWith("#") ? c : `#${c}`) : fallback);
const pct1 = (n) => `${(Math.round(n * 10) / 10).toFixed(1)}%`;
const fmt = (n) => Math.round(n).toLocaleString("en-GB");
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

export const CARD_SITE = "Domesday Live";

// An MP: who they are, how long, and what they have declared.
// career: the compact row from mpCareers.json (or undefined).
export function mpShareSpec({ politician, career, interestCount = 0, totalDeclared = 0, link }) {
  const stats = [];
  if (Array.isArray(career) && career[0] != null) {
    stats.push({ value: String(career[0]), label: "first elected" });
    if (career[1]) stats.push({ value: String(career[1]), label: career[1] === 1 ? "election won" : "elections won" });
    if (career[2] > 0) stats.push({ value: String(career[2]), label: career[2] === 1 ? "government post" : "government posts" });
  }
  if (interestCount > 0) stats.push({ value: String(interestCount), label: interestCount === 1 ? "declared interest" : "declared interests" });
  return {
    kicker: "MP",
    title: politician.name,
    subtitle: [politician.party, politician.constituency].filter(Boolean).join(" · "),
    accent: colour(politician.party_colour),
    stats: stats.slice(0, 4),
    note: totalDeclared > 0 ? `${interestCount ? plural(interestCount, "declared interest", "declared interests") : "Declared interests"} with a stated value total £${fmt(totalDeclared)}.` : null,
    footer: CARD_SITE,
    link,
  };
}

// An MP's report card: the post they hold, the ones they held before, how they won their seat, their declared money and what they do in the Commons, on one tall image.
// Anything not known is left out, never shown as a zero.
// votes: { cast, withParty, against: [{ title, date }] } (against newest first); detail: their row of careerDetail ({ g, o } posts as [title, department, from, to]);
// result: their seat's entry in constituencies.json; speaking: { count, median }; interests: their declared interests (rows); expenses: the IPSA summary.
const monthYear = (d) => new Date(`${String(d).slice(0, 10)}T12:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
const yearSpan = (from, to) => {
  const a = String(from).slice(0, 4);
  const b = String(to).slice(0, 4);
  return a === b ? a : `${a} to ${b}`;
};

// The job they hold now, from Parliament's record of government and party posts.
function roleNow(politician, detail) {
  if (/^speaker/i.test(politician.party ?? "")) return { label: "Role now", posts: [{ title: "Speaker of the House of Commons", note: "Chairs debates and does not vote with any party." }] };
  const open = (list) => (list ?? []).filter((p) => !p[3]).map((p) => ({ title: p[0].trim(), note: p[2] ? `Since ${monthYear(p[2])}` : null }));
  const government = open(detail?.g);
  if (government.length) return { label: "In government now", posts: government.slice(0, 2) };
  const party = open(detail?.o);
  if (party.length) return { label: party[0].title.startsWith("Shadow") ? "In the shadow team now" : "Speaks for their party now", posts: party.slice(0, 2) };
  if (!detail && politician.cabinet_role) return { label: "In government now", posts: [{ title: politician.cabinet_role, note: null }] };
  if (!detail) return null;
  return { label: "Role now", posts: [{ title: "No government or front bench post", note: "Their work is in the Commons, its committees and their constituency." }] };
}

export function mpReportSpec({ politician, career, detail = null, result = null, speaking = null, votes, interests = [], expenses = null, committees = [], questions = 0, link, topSources = [], now = new Date() }) {
  // Claims for the year now running are only part of a year, so they are called "so far" and never set against a whole year as if like for like.
  const running = 2000 + Number(String(expenses?.year ?? "").split("_")[0]) === (now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1);
  const hasParty = votes?.hasParty !== false;
  const accent = colour(politician.party_colour);
  const valued = oneRowPerEntry(interests.filter(inTotals));
  const total = totalOf(interests);
  const entries = oneRowPerEntry(interests).length;

  const stats = [];
  // A share of only a handful of votes would mislead, so it is left to the sentence below, which gives both numbers.
  if (votes?.cast >= 10 && hasParty) stats.push({ value: `${Math.round((votes.withParty / votes.cast) * 100)}%`, label: "of votes with their party" });
  if (entries > 0) stats.push({ value: total > 0 ? `£${fmt(total)}` : String(entries), label: total > 0 ? `declared, in ${plural(valued.length, "entry", "entries")}` : entries === 1 ? "declared interest" : "declared interests" });
  if (speaking?.count > 0) stats.push({ value: fmt(speaking.count), label: "times spoke in the Commons in a year" });
  if (questions > 0) stats.push({ value: fmt(questions), label: "written questions asked" });
  if (stats.length < 4 && votes?.cast > 0) stats.push({ value: fmt(votes.cast), label: "votes recorded" });

  // Parliament records a post again when its holder is reappointed: one line for each post, from the first day to the last, newest first.
  const past = (list) => {
    const held = new Map();
    for (const p of (list ?? []).filter((x) => x[3])) {
      const title = p[0].trim();
      const was = held.get(title);
      held.set(title, was ? { from: p[2] < was.from ? p[2] : was.from, to: p[3] > was.to ? p[3] : was.to } : { from: p[2], to: p[3] });
    }
    return [...held].sort(([, a], [, b]) => String(b.to).localeCompare(String(a.to))).map(([title, span]) => ({ title, years: yearSpan(span.from, span.to) }));
  };

  const seat = [];
  const r = result?.result;
  if (r?.majority != null) {
    const second = r.candidates?.[1]?.party;
    const share = r.candidates?.[0]?.share;
    const when = r.isGeneralElection === false ? `the ${String(r.date).slice(0, 4)} by-election` : String(r.date).slice(0, 4);
    seat.push(`Won in ${when} by ${fmt(r.majority)} votes${second ? `, ahead of ${second}` : ""}.`);
    const bits = [share != null ? `${Math.round(share * 100)}% of the vote` : null, r.turnoutPct != null ? `turnout ${Math.round(r.turnoutPct)}%` : null].filter(Boolean).join(", ");
    if (bits) seat.push(`${bits.charAt(0).toUpperCase()}${bits.slice(1)}.`);
  }

  const voting = [];
  if (votes?.cast > 0 && hasParty) {
    const n = votes.against?.length ?? 0;
    voting.push(n === 0 ? `With their party in all ${fmt(votes.cast)} recorded votes.` : `Voted against their party ${plural(n, "time", "times")} in ${fmt(votes.cast)} votes. Most recent: ${votes.against[0].title}.`);
  }

  // Only this financial year or the one before: an MP back after years away has old claims on record, which would read as current.
  const fy = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1;
  const costs = [];
  if (expenses?.total > 0 && 2000 + Number(String(expenses.year ?? "").split("_")[0]) >= fy - 1) {
    const prev = expenses.previousYear?.total;
    const year = financialYearLabel(expenses.year);
    let text = `£${fmt(expenses.total)} claimed ${running ? "so far in" : "in"} ${year}`;
    if (prev > 0) text += running ? `. £${fmt(prev)} in the whole year before` : `, against £${fmt(prev)} the year before`;
    costs.push(`${text}. Mostly pays staff and office costs.`);
  }

  const max = topSources[0]?.total || 1;
  const money = topSources.slice(0, 3).map((t) => ({ label: t.name, valueText: `£${fmt(t.total)}`, fraction: t.total / max, colour: accent }));

  const section = (title, kind, items) => (items.length ? { title, kind, items } : null);
  const left = [
    section("Government posts held before", "posts", past(detail?.g).slice(0, 3)),
    section("How they won the seat", "text", seat),
    section("Shadow and party posts before", "posts", past(detail?.o).slice(0, 2)),
    section("Committees they sit on", "text", committees.slice(0, 3).map((c) => c.replace(/ Committee$/, ""))),
  ].filter(Boolean);
  const right = [
    section("Where declared money came from", "bars", money),
    section("How they vote", "text", voting),
    section("Business costs", "text", costs),
  ].filter(Boolean);

  return {
    layout: "report",
    kicker: "MP report card",
    photo: politician.thumbnail_url ?? null,
    initials: String(politician.name ?? "").replace(/^(The |Rt Hon |Dame |Sir |Lord |Baroness |Lady |Dr |Mr |Mrs |Ms )+/i, "").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase(),
    title: politician.name,
    subtitle: [politician.party, politician.constituency].filter(Boolean).join(" · "),
    since: Array.isArray(career) && career[0] != null ? `First elected to the Commons in ${career[0]}` : null,
    accent,
    role: roleNow(politician, detail),
    stats: stats.slice(0, 4),
    columns: [left, right],
    footer: `${CARD_SITE} · from Parliament's official records`,
    link,
  };
}

// A seat's 2024 result: who won, by how much, and the top candidates' shares.
export function seatShareSpec({ name, mp, result, link }) {
  const candidates = (result?.candidates ?? []).slice(0, 5);
  return {
    kicker: "Constituency",
    title: name,
    subtitle: mp ? `${mp.name} · ${mp.party}` : "2024 general election",
    accent: colour(mp?.colour ?? candidates[0]?.colour),
    stats: [
      result?.majorityPct != null ? { value: pct1(result.majorityPct), label: "winner's lead" } : null,
      result?.turnoutPct != null ? { value: pct1(result.turnoutPct), label: "turnout" } : null,
      result?.majority != null ? { value: fmt(result.majority), label: "majority (votes)" } : null,
    ].filter(Boolean),
    bars: candidates.map((c) => ({ label: c.name ? `${c.name}, ${c.party}` : c.party, valueText: pct1((c.share ?? 0) * 100), fraction: c.share ?? 0, colour: colour(c.colour) })),
    footer: `${CARD_SITE} · 2024 general election result`,
    link,
  };
}

// A chamber: seats by party. stats is the output of computeParliamentStats or
// computeLordsStats (both have total, seatsByParty and women/womenPct).
export function chamberShareSpec({ house, stats, link }) {
  const rows = stats.seatsByParty.slice(0, 6);
  const top = rows[0];
  return {
    kicker: house === "lords" ? "House of Lords" : "House of Commons",
    title: house === "lords" ? `${fmt(stats.total)} peers, and no party in control` : `${fmt(stats.total)} MPs, seat by seat`,
    subtitle: top ? `${top.party} is the largest group with ${fmt(top.count)} seats (${pct1(top.pct)})` : "",
    accent: colour(top?.colour, "#1E4FB8"),
    stats: [{ value: pct1(stats.womenPct), label: "are women" }, { value: fmt(stats.majorityLine ?? Math.floor(stats.total / 2) + 1), label: "seats for a majority" }],
    bars: rows.map((r) => ({ label: r.party, valueText: `${fmt(r.count)} · ${pct1(r.pct)}`, fraction: stats.total ? r.count / (top?.count || 1) : 0, colour: colour(r.colour) })),
    footer: `${CARD_SITE} · Parliament in Numbers`,
    link,
  };
}

// The Rebels page: the MPs who vote against their party most.
export function rebelsShareSpec({ r, link }) {
  const top = r.byMp.slice(0, 6);
  const max = Math.max(1, ...top.map((m) => m.pct));
  return {
    kicker: "Rebels",
    title: "Who votes against their own party",
    subtitle: `${fmt(r.rebelVotes)} of ${fmt(r.countedVotes)} recorded votes (${pct1(r.rebelPct)}) went against the party majority`,
    accent: "#C2415D",
    stats: [{ value: fmt(r.mpsWhoRebelled), label: "MPs have rebelled" }, { value: fmt(r.divisionsWithRebels), label: "votes had a rebel" }],
    bars: top.map((m) => ({ label: m.politician.name, valueText: pct1(m.pct), fraction: m.pct / max, colour: colour(m.politician.party_colour) })),
    footer: `${CARD_SITE} · votes against the party majority, a proxy for rebellion`,
    link,
  };
}

// The seat map: the hexagons as drawn, in the colours of the chosen view.
export function mapShareSpec({ cells, mode, key, link }) {
  return {
    kicker: "Seat map",
    title: "Every seat in the Commons",
    subtitle: mode.label,
    accent: "#1E4FB8",
    hexes: cells.map((c) => ({ x: c.x, y: c.y, colour: mode.colour(c) })),
    legend: (key ?? []).slice(0, 6).map((k) => ({ label: `${k.party} ${k.count}`, colour: k.colour })),
    note: mode.legend?.type === "ramp" ? `${mode.legend.left} to ${mode.legend.right}` : mode.legend?.text ?? null,
    footer: `${CARD_SITE} · one hexagon for each of the 650 seats`,
    link,
  };
}

// A council: who runs it, how many councillors, and seats by party.
export function councilShareSpec({ council, seats, link }) {
  const top = seats[0];
  const max = Math.max(1, ...seats.slice(0, 6).map((p) => p.count));
  const next = council.next?.[0]?.[0];
  return {
    kicker: "Local council",
    title: council.name,
    subtitle: `Run by: ${council.control}`,
    accent: colour(top?.colour, "#1E4FB8"),
    stats: [
      { value: fmt(council.total), label: "councillors" },
      next ? { value: next.slice(0, 4), label: "next election" } : null,
    ].filter(Boolean),
    bars: seats.slice(0, 6).map((p) => ({ label: p.short, valueText: `${fmt(p.count)} · ${pct1(p.pct)}`, fraction: p.count / max, colour: colour(p.colour) })),
    footer: `${CARD_SITE} · local councils`,
    link,
  };
}

// A general election: who won, the figures that matter, and seats by party.
export function electionShareSpec({ label, headline, date, accent, stats, parties, total, note, link }) {
  const top = Math.max(1, ...parties.map((p) => p.seats));
  return {
    kicker: "General election",
    title: `${label}: ${headline}`,
    subtitle: date,
    accent: colour(accent),
    stats: stats.slice(0, 4),
    bars: parties.slice(0, 6).map((p) => ({ label: p.label, valueText: `${fmt(p.seats)} of ${fmt(total)}`, fraction: p.seats / top, colour: colour(p.colour) })),
    note: note ?? null,
    footer: `${CARD_SITE} · General elections`,
    link,
  };
}

// A government: who led it and when, how it took office and what changed, with the outcome of what its party promised where there is one.
export function governmentShareSpec({ pm, party, span, length, took, outcomes, accent, link }) {
  const top = Math.max(1, ...outcomes.map((o) => o.count));
  return {
    kicker: party,
    title: pm,
    subtitle: `${span} · ${length}`,
    accent: colour(accent),
    stats: [],
    bars: outcomes.slice(0, 6).map((o) => ({ label: o.label, valueText: String(o.count), fraction: o.count / top, colour: colour(o.colour) })),
    note: `${took.split(". ")[0].replace(/\.$/, "")}.`,
    footer: `${CARD_SITE} · Governments since 1945`,
    link,
  };
}

// An election to the Scottish Parliament, the Senedd or the Northern Ireland Assembly.
export function devolvedShareSpec({ nation, e, facts, parties, link }) {
  const top = Math.max(1, ...parties.map((p) => p.seats));
  return {
    kicker: nation.name,
    title: `${nation.body} ${e.id}`,
    subtitle: `${parties[0].label} won most seats: ${facts.leaderSeats} of ${facts.total}`,
    accent: colour(parties[0].colour),
    stats: [{ value: `${e.turnout}%`, label: "turnout" }, { value: fmt(facts.total), label: "seats in all" }],
    bars: parties.slice(0, 6).map((p) => ({ label: p.label, valueText: String(p.seats), fraction: p.seats / top, colour: colour(p.colour) })),
    note: `Led by: ${e.led}.`,
    footer: `${CARD_SITE} · devolved elections`,
    link,
  };
}

// Splits text into at most maxLines lines no wider than maxWidth, ending the
// last line with an ellipsis if the text didn't all fit. `measure` returns the
// width of a string, so this works with a canvas or with a stand-in.
export function wrapLines(text, measure, maxWidth, maxLines) {
  const words = String(text ?? "").split(/\s+/).filter(Boolean);
  const lines = [];
  let line = "";
  for (let i = 0; i < words.length; i++) {
    const next = line ? `${line} ${words[i]}` : words[i];
    if (measure(next) <= maxWidth || !line) {
      line = next;
    } else {
      lines.push(line);
      line = words[i];
      if (lines.length === maxLines) {
        line = "";
        words.length = i;
        break;
      }
    }
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) lines.length = maxLines;
  const used = lines.join(" ").split(/\s+/).filter(Boolean).length;
  if (used < String(text ?? "").split(/\s+/).filter(Boolean).length && lines.length) {
    let last = lines[lines.length - 1];
    while (last && measure(`${last}…`) > maxWidth) last = last.slice(0, -1).trimEnd();
    lines[lines.length - 1] = `${last}…`;
  }
  return lines;
}

// "What if the vote moved?": a swing between two parties and the seats it would change.
export function swingShareSpec({ from, to, points, flips, fromTotal, toTotal, fromColour, toColour, link }) {
  const top = flips.slice(0, 6);
  const maxMaj = Math.max(1, ...top.map((r) => r.majority));
  return {
    kicker: "What if voters changed their minds?",
    title: `If ${(Math.round(points * 10) / 10).toFixed(1)} in every 100 voters moved from ${from} to ${to}`,
    subtitle: `${flips.length} ${flips.length === 1 ? "seat" : "seats"} would change hands, using the 2024 results`,
    accent: colour(toColour),
    stats: [
      { value: String(flips.length), label: flips.length === 1 ? "seat changes hands" : "seats change hands" },
      { value: `${fromTotal - flips.length}`, label: `${from} (from ${fromTotal})` },
      { value: `${toTotal + flips.length}`, label: `${to} (from ${toTotal})` },
    ],
    bars: top.map((r) => ({ label: r.name, valueText: `${Math.floor(r.majority / 2) + 1} voters`, fraction: Math.max(0.05, r.majority / maxMaj), colour: colour(fromColour) })),
    note: "The seats that need the fewest voters to switch, shown first. A rough guide, not a forecast.",
    footer: `${CARD_SITE} · marginal seats and swing`,
    link,
  };
}

// Two seats side by side: the leads and turnouts, and each seat's top three parties.
export function compareSeatsShareSpec({ a, b, link }) {
  const bars = (r) => (r.result?.candidates ?? []).slice(0, 3).map((c) => ({ label: `${r.name}: ${c.party}`, valueText: pct1((c.share ?? 0) * 100), fraction: c.share ?? 0, colour: colour(c.colour) }));
  return {
    kicker: "Constituency comparison",
    title: `${a.name} and ${b.name}`,
    subtitle: a.mp.party === b.mp.party ? `Both held by ${a.mp.party}` : `${a.mp.party} and ${b.mp.party}`,
    accent: colour(a.mp.colour),
    stats: [
      { value: pct1(a.result?.majorityPct ?? 0), label: `${a.name}: winner's lead` },
      { value: pct1(b.result?.majorityPct ?? 0), label: `${b.name}: winner's lead` },
      { value: pct1(a.result?.turnoutPct ?? 0), label: `${a.name}: turnout` },
      { value: pct1(b.result?.turnoutPct ?? 0), label: `${b.name}: turnout` },
    ],
    bars: [...bars(a), ...bars(b)],
    footer: `${CARD_SITE} · 2024 general election results`,
    link,
  };
}

// Your area, as one card: where, who represents it, and the four figures people ask about first. Anything not known is left out.
export function areaShareSpec({ place, constituency, regionName, mp, majority, turnoutPct, taxBandD, nextElection, council, link }) {
  const stats = [];
  if (majority != null) stats.push({ value: fmt(majority), label: "winner's majority, 2024" });
  if (turnoutPct != null) stats.push({ value: pct1(turnoutPct), label: "turnout, 2024" });
  if (taxBandD != null) stats.push({ value: `£${fmt(taxBandD)}`, label: "Band D council tax" });
  if (nextElection) stats.push({ value: nextElection.value, label: nextElection.label });
  return {
    kicker: "Your area",
    title: place,
    subtitle: [constituency, regionName].filter(Boolean).join(" · "),
    accent: colour(mp?.party_colour, "#1E4FB8"),
    stats: stats.slice(0, 4),
    note: [mp ? `MP: ${mp.name}, ${mp.party}.` : null, council ? `Council: ${council.name}, ${council.control}.` : null].filter(Boolean).join(" ") || null,
    footer: CARD_SITE,
    link,
  };
}

// Any page with nothing special to show: its name and what it is about.
export function pageShareSpec({ kicker, title, subtitle, accent, link }) {
  return { kicker: kicker || "Domesday Live", title, subtitle: subtitle ?? "", accent: colour(accent, "#1E4FB8"), stats: [], footer: CARD_SITE, link };
}

// A Britain in numbers page: its headline figures and the history of the main one.
// tiles: [{ value, label, when }]; line: { points: [[x, y]], label, firstLabel, lastLabel, firstText, lastText }.
export function sectorShareSpec({ title, subtitle, accent, tiles, line, newest, link }) {
  return {
    kicker: "Britain in numbers",
    title,
    subtitle: subtitle ?? "",
    accent: colour(accent, "#1E4FB8"),
    stats: (tiles ?? []).slice(0, 4).map((t) => ({ value: t.value, label: t.label })),
    line,
    footer: `${CARD_SITE} · Britain in numbers${newest ? ` · official statistics, updated ${newest}` : ""}`,
    link,
  };
}

// A league of places or areas: the top few as bars.
export function rankingShareSpec({ kicker, title, subtitle, accent, rows, note, footer, link }) {
  const max = Math.max(1e-9, ...rows.map((r) => r.fraction ?? 0));
  return {
    kicker, title, subtitle: subtitle ?? "", accent: colour(accent, "#1E4FB8"),
    bars: rows.slice(0, 6).map((r) => ({ label: r.label, valueText: r.valueText, fraction: (r.fraction ?? 0) / max, colour: colour(r.colour ?? accent) })),
    note: note ?? null,
    footer: footer ?? CARD_SITE,
    link,
  };
}
