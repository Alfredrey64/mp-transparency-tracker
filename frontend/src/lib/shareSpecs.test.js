import { describe, it, expect } from "vitest";
import { areaShareSpec, mpShareSpec, mpReportSpec, seatShareSpec, chamberShareSpec, rebelsShareSpec, mapShareSpec, councilShareSpec, wrapLines } from "./shareSpecs";

describe("mpShareSpec", () => {
  it("shows career facts and declared interests", () => {
    const s = mpShareSpec({ politician: { name: "Ann Smith", party: "Labour", constituency: "Seat", party_colour: "d50000" }, career: [1997, 5, 2, 0, 0, 0, 0, 0, null], interestCount: 3, totalDeclared: 12500, link: "https://x/#/mp/1" });
    expect(s.title).toBe("Ann Smith");
    expect(s.subtitle).toBe("Labour · Seat");
    expect(s.accent).toBe("#d50000");
    expect(s.stats.map((x) => x.label)).toEqual(["first elected", "elections won", "government posts", "declared interests"]);
    expect(s.note).toContain("£12,500");
  });
  it("copes with no career row and singular wording", () => {
    const s = mpShareSpec({ politician: { name: "B", party: null, constituency: null }, career: undefined, interestCount: 1, totalDeclared: 0 });
    expect(s.stats).toEqual([{ value: "1", label: "declared interest" }]);
    expect(s.subtitle).toBe("");
    expect(s.note).toBeNull();
    expect(s.accent).toBe("#8A8FA8");
  });
});

describe("seatShareSpec", () => {
  const result = { majorityPct: 12.34, turnoutPct: 60, majority: 5000, candidates: [{ name: "A", party: "Labour", colour: "d50000", share: 0.5 }, { name: "B", party: "Conservative", colour: "0063ba", share: 0.25 }] };
  it("lists the lead, turnout and candidates' shares", () => {
    const s = seatShareSpec({ name: "Seat", mp: { name: "A", party: "Labour", colour: "d50000" }, result });
    expect(s.stats.map((x) => x.value)).toEqual(["12.3%", "60.0%", "5,000"]);
    expect(s.bars.map((b) => b.valueText)).toEqual(["50.0%", "25.0%"]);
    expect(s.subtitle).toBe("A · Labour");
  });
  it("copes with a seat with no result", () => {
    expect(seatShareSpec({ name: "S", mp: null, result: null }).stats).toEqual([]);
  });
});

describe("chamber, rebels and map cards", () => {
  it("summarises a chamber", () => {
    const stats = { total: 650, womenPct: 40.9, majorityLine: 326, seatsByParty: [{ party: "Labour", colour: "d50000", count: 404, pct: 62.2 }, { party: "Conservative", colour: "0063ba", count: 118, pct: 18.2 }] };
    const s = chamberShareSpec({ house: "commons", stats });
    expect(s.title).toBe("650 MPs, seat by seat");
    expect(s.bars[0]).toMatchObject({ label: "Labour", fraction: 1 });
    expect(s.bars[1].fraction).toBeCloseTo(118 / 404, 5);
    expect(chamberShareSpec({ house: "lords", stats: { ...stats, total: 816 } }).kicker).toBe("House of Lords");
  });
  it("summarises the rebels", () => {
    const r = { rebelVotes: 395, countedVotes: 15007, rebelPct: 2.63, mpsWhoRebelled: 211, divisionsWithRebels: 9, byMp: [{ pct: 25, politician: { name: "A", party_colour: "d50000" } }, { pct: 10, politician: { name: "B" } }] };
    const s = rebelsShareSpec({ r });
    expect(s.subtitle).toContain("395 of 15,007");
    expect(s.bars.map((b) => b.fraction)).toEqual([1, 0.4]);
  });
  it("carries the map's hexagons in the colours of the view", () => {
    const mode = { label: "Party now", colour: () => "#fff", legend: { type: "note", text: "x" } };
    const s = mapShareSpec({ cells: [{ x: 1, y: 2 }], mode, key: [{ party: "Labour", colour: "#d50000", count: 5 }] });
    expect(s.hexes).toEqual([{ x: 1, y: 2, colour: "#fff" }]);
    expect(s.legend).toEqual([{ label: "Labour 5", colour: "#d50000" }]);
  });
});

describe("councilShareSpec", () => {
  it("shows who runs a council, its seats by party and when it next votes", () => {
    const council = { name: "Cambridge", control: "Labour minority", total: 42, next: [["2027-05-06", 14]] };
    const seats = [{ short: "Labour", colour: "#d50000", count: 17, pct: 40.5 }, { short: "Green", colour: "#78b82a", count: 12, pct: 28.6 }];
    const s = councilShareSpec({ council, seats, link: "x" });
    expect(s.title).toBe("Cambridge");
    expect(s.subtitle).toBe("Run by: Labour minority");
    expect(s.stats).toEqual([{ value: "42", label: "councillors" }, { value: "2027", label: "next election" }]);
    expect(s.bars[0]).toMatchObject({ label: "Labour", valueText: "17 · 40.5%", fraction: 1 });
    expect(s.bars[1].fraction).toBeCloseTo(12 / 17, 5);
    expect(councilShareSpec({ council: { ...council, next: [] }, seats, link: "x" }).stats).toHaveLength(1);
  });
});

describe("wrapLines", () => {
  const measure = (t) => t.length * 10;
  it("wraps on word boundaries", () => {
    expect(wrapLines("one two three four", measure, 80, 3)).toEqual(["one two", "three", "four"]);
  });
  it("ends with an ellipsis when there is too much", () => {
    const lines = wrapLines("alpha beta gamma delta epsilon zeta", measure, 100, 2);
    expect(lines).toHaveLength(2);
    expect(lines[1].endsWith("…")).toBe(true);
  });
  it("copes with empty text and one very long word", () => {
    expect(wrapLines("", measure, 100, 2)).toEqual([]);
    expect(wrapLines("supercalifragilistic", measure, 50, 2)).toEqual(["supercalifragilistic"]);
  });
});

describe("mpReportSpec", () => {
  const politician = { name: "Ann Smith", party: "Labour", constituency: "Seat", party_colour: "d50000", cabinet_role: "Minister for Rail" };
  const gift = "Gifts, benefits and hospitality from UK sources";
  const interests = [{ category: gift, value_amount: 9000 }, { category: gift, value_amount: 3500 }, { category: gift, value_amount: null }];
  const topSources = [{ name: "Acme Ltd", total: 9000 }, { name: "Big Co", total: 3500 }];
  const titles = (s) => s.columns.flat().map((c) => c.title);
  const items = (s, title) => s.columns.flat().find((c) => c.title === title)?.items;
  it("says specific things about this MP: their post, their past posts, their seat, their money, their votes and their claims", () => {
    const s = mpReportSpec({
      politician, career: [2019, 2, 0], interests, topSources, committees: ["Transport Committee", "Treasury Committee"], questions: 40, speaking: { count: 120 },
      detail: { g: [["Minister of State (Department for Transport)", "Department for Transport", "2025-09-06", null], ["Assistant Whip", "Whips", "2024-07-09", "2025-09-06"]], o: [["Shadow Minister (Transport)", "Department for Transport", "2021-12-04", "2024-05-30"]] },
      result: { result: { date: "2024-07-04", isGeneralElection: true, majority: 4240, turnoutPct: 61.4, candidates: [{ share: 0.45 }, { party: "Conservative" }] } },
      votes: { cast: 200, withParty: 190, against: [{ title: "Rail Bill", date: "2026-03-01" }, { title: "Tax Bill" }] },
      expenses: { year: "25_26", total: 4119, previousYear: { total: 26352 } },
      link: "x",
    });
    expect(s.role).toEqual({ label: "In government now", posts: [{ title: "Minister of State (Department for Transport)", note: "Since September 2025" }] });
    expect(s.since).toBe("First elected to the Commons in 2019");
    expect(s.stats.map((x) => x.value)).toEqual(["95%", "£12,500", "120", "40"]);
    expect(s.stats[1].label).toBe("declared, in 2 entries");
    expect(items(s, "Government posts held before")).toEqual([{ title: "Assistant Whip", years: "2024 to 2025" }]);
    expect(items(s, "Shadow and party posts before")).toEqual([{ title: "Shadow Minister (Transport)", years: "2021 to 2024" }]);
    expect(items(s, "How they won the seat")).toEqual(["Won in 2024 by 4,240 votes, ahead of Conservative.", "45% of the vote, turnout 61%."]);
    expect(items(s, "Where declared money came from").map((b) => [b.label, b.valueText, b.fraction])).toEqual([["Acme Ltd", "£9,000", 1], ["Big Co", "£3,500", 3500 / 9000]]);
    expect(items(s, "How they vote")).toEqual(["Voted against their party 2 times in 200 votes. Most recent: Rail Bill."]);
    expect(items(s, "Business costs")).toEqual(["£4,119 claimed in 2025/26, against £26,352 the year before. Mostly pays staff and office costs."]);
  });
  it("says so plainly when they hold no government or front bench post, and has no role to claim when the record did not load", () => {
    expect(mpReportSpec({ politician, detail: { g: [], o: [] }, link: "x" }).role.posts[0].title).toBe("No government or front bench post");
    expect(mpReportSpec({ politician, link: "x" }).role.posts[0].title).toBe("Minister for Rail");
    expect(mpReportSpec({ politician: { name: "B", party: "Labour" }, link: "x" }).role).toBeNull();
    expect(mpReportSpec({ politician: { name: "C", party: "Speaker" }, link: "x" }).role.posts[0].title).toBe("Speaker of the House of Commons");
  });
  it("gives a post held twice one line, and keeps government posts apart from later shadow ones", () => {
    const g = [["Health Secretary", "x", "2009-06-05", "2010-05-11"], ["Whip", "x", "2005-01-01", "2006-01-01"], ["Whip", "x", "2006-01-02", "2007-01-01"]];
    const o = [["Shadow Home Secretary", "x", "2015-09-13", "2016-10-06"]];
    const s = mpReportSpec({ politician, detail: { g, o }, link: "x" });
    expect(items(s, "Government posts held before")).toEqual([{ title: "Health Secretary", years: "2009 to 2010" }, { title: "Whip", years: "2005 to 2007" }]);
    expect(items(s, "Shadow and party posts before")).toEqual([{ title: "Shadow Home Secretary", years: "2015 to 2016" }]);
  });
  it("leaves out claims from years ago", () => {
    const s = mpReportSpec({ politician, expenses: { year: "17_18", total: 84964 }, now: new Date("2026-12-30"), link: "x" });
    expect(titles(s)).not.toContain("Business costs");
  });
  it("calls an opposition post by its side", () => {
    const post = (title, party) => mpReportSpec({ politician: { name: "A", party }, detail: { g: [], o: [[title, "x", "2025-01-01", null]] }, link: "x" }).role.label;
    expect(post("Shadow Chancellor of the Exchequer", "Conservative")).toBe("In the shadow team now");
    expect(post("Liberal Democrat Spokesperson (Health)", "Liberal Democrat")).toBe("Speaks for their party now");
  });
  it("says so when an MP has always voted with their party", () => {
    const s = mpReportSpec({ politician, votes: { cast: 30, withParty: 30, against: [] }, link: "x" });
    expect(items(s, "How they vote")).toEqual(["With their party in all 30 recorded votes."]);
  });
  it("leaves out anything it does not know, rather than showing a zero", () => {
    const s = mpReportSpec({ politician: { name: "B", party: "Independent" }, link: "x" });
    expect(s.stats).toEqual([]);
    expect(titles(s)).toEqual([]);
    expect(s.since).toBeNull();
  });
});

describe("areaShareSpec", () => {
  it("puts the place, the MP and the figures that are known on the card, and leaves out the rest", () => {
    const s = areaShareSpec({ place: "Hotwells, Bristol", constituency: "Bristol Central", regionName: "South West", mp: { name: "Carla Denyer", party: "Green Party", party_colour: "78b82a" }, majority: 10407, turnoutPct: 60.3, taxBandD: null, nextElection: { value: "190", label: "days to the next election" }, council: { name: "Bristol", control: "No overall control" }, link: "https://x" });
    expect(s.title).toBe("Hotwells, Bristol");
    expect(s.subtitle).toBe("Bristol Central · South West");
    expect(s.stats.map((x) => x.value)).toEqual(["10,407", "60.3%", "190"]);
    expect(s.note).toBe("MP: Carla Denyer, Green Party. Council: Bristol, No overall control.");
    expect(s.accent).toBe("#78b82a");
  });
  it("copes with nothing but a place", () => {
    const s = areaShareSpec({ place: "Somewhere" });
    expect(s.stats).toEqual([]);
    expect(s.note).toBeNull();
  });
});

describe("business costs on the report card", () => {
  const expenses = { total: 6366, year: "26_27", previousYear: { year: "25_26", total: 335578 } };
  const fact = (now) => mpReportSpec({ politician: { name: "A B" }, expenses, now }).columns.flat().find((c) => c.title === "Business costs").items[0];
  it("calls a year still running 'so far' and does not set it against a whole year as like for like", () => {
    expect(fact(new Date("2026-12-13"))).toBe("£6,366 claimed so far in 2026/27. £335,578 in the whole year before. Mostly pays staff and office costs.");
  });
  it("compares two finished years", () => {
    expect(fact(new Date("2027-06-01"))).toBe("£6,366 claimed in 2026/27, against £335,578 the year before. Mostly pays staff and office costs.");
  });
});
