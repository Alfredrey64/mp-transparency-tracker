import { describe, it, expect } from "vitest";
import { drawShareCard, cardSize, sourceLine, W, H, FOOT } from "./shareCard";
import * as specs from "./shareSpecs";

// A stand-in for the canvas that notes where every piece of text lands, so each kind of card can be checked for words drawn over one another or off the edge.
function fakeCanvas() {
  const texts = [];
  const state = { font: "10px x", textAlign: "left", textBaseline: "alphabetic" };
  const size = () => Number(/(\d+(?:\.\d+)?)px/.exec(state.font)?.[1] ?? 10);
  const measure = (t) => ({ width: String(t).length * size() * 0.52 });
  const nothing = () => {};
  const base = {
    measureText: measure,
    fillText(value, x, y) {
      if (!String(value)) return;
      const w = measure(value).width;
      const left = state.textAlign === "right" ? x - w : state.textAlign === "center" ? x - w / 2 : x;
      const s = size();
      const mid = state.textBaseline === "middle";
      texts.push({ value: String(value), x0: left, x1: left + w, y0: mid ? y - s / 2 : y - s * 0.75, y1: mid ? y + s / 2 : y + s * 0.22 });
    },
    createRadialGradient: () => ({ addColorStop: nothing }),
    createLinearGradient: () => ({ addColorStop: nothing }),
  };
  const ctx = new Proxy(base, {
    get: (t, k) => (k in t ? t[k] : k in state ? state[k] : nothing),
    set: (t, k, v) => { state[k] = v; return true; },
  });
  return { ctx, texts };
}

function problems(spec) {
  const { ctx, texts } = fakeCanvas();
  drawShareCard(ctx, spec);
  const out = [];
  const [, height] = cardSize(spec, ctx);
  const foot = height - (H - FOOT);
  for (const [i, a] of texts.entries()) {
    if (a.x0 < 0 || a.x1 > W + 1 || a.y0 < 0 || a.y1 > height) out.push(`off the card: ${a.value}`);
    if (a.y0 < foot && a.y1 > foot) out.push(`on the foot's edge: ${a.value}`);
    for (const b of texts.slice(i + 1)) {
      if (a.x0 < b.x1 - 1 && b.x0 < a.x1 - 1 && a.y0 < b.y1 - 1 && b.y0 < a.y1 - 1) out.push(`"${a.value}" is drawn over "${b.value}"`);
    }
  }
  return { out, texts };
}

const long = "Rt Hon Sir Bartholomew Featherstonehaugh-Cholmondeley of Somewhere";
const mp = { name: long, party: "Scottish National Party", constituency: "Caithness, Sutherland and Easter Ross", party_colour: "fff95d", thumbnail_url: null, cabinet_role: "Secretary of State for Environment, Food and Rural Affairs" };
const sources = [1, 2, 3, 4].map((n) => ({ name: `Government of the British Virgin Islands, Office of the Premier number ${n}`, total: 4000000 / n }));
const votes = { cast: 1412, withParty: 1398, against: [{ title: "Terminally Ill Adults (End of Life) Bill: Third Reading, with a title that goes on for some while after that", date: "2026-06-20" }] };
const committees = ["Environment, Food and Rural Affairs Committee", "Northern Ireland Affairs Committee", "Procedure Committee"];
const parties = Array.from({ length: 6 }, (_, i) => ({ party: `Scottish National Party ${i}`, short: `Liberal Democrats ${i}`, label: `Democratic Unionist Party ${i}`, colour: "fff95d", count: 400 - i * 60, seats: 400 - i * 60, pct: 61.5 - i }));
const candidates = parties.map((p, i) => ({ name: "Candidate With A Long Name", party: p.party, colour: p.colour, share: 0.4 - i * 0.05 }));
const seat = { name: "Caithness, Sutherland and Easter Ross", mp: { name: long, party: mp.party, colour: "fff95d" }, result: { majorityPct: 30.1, turnoutPct: 54, majority: 12345, candidates } };
const line = { points: Array.from({ length: 30 }, (_, i) => [1996 + i, 2 + (i % 7)]), label: "Consumer prices inflation over the last thirty years", firstLabel: "1996", lastLabel: "2025", firstText: "2.4%", lastText: "3.2%" };

const CARDS = {
  "report card, everything": specs.mpReportSpec({ politician: mp, career: [1992], votes, interests: [{ interest_category: "Employment and earnings", value: 3400000, id: 1 }], expenses: { total: 245000, year: "24_25", previousYear: { total: 30100 } }, committees, questions: 12040, topSources: sources }),
  "report card, a long career and two posts": specs.mpReportSpec({
    politician: mp, career: [1997], votes, committees, questions: 12040, topSources: sources, speaking: { count: 1234 },
    interests: [{ interest_category: "Employment and earnings", value: 3400000, id: 1 }], expenses: { total: 245000, year: "24_25", previousYear: { total: 30100 } },
    detail: { g: ["2026-07-22", "2025-01-01"].map((d) => ["Parliamentary Under-Secretary of State (Department for Business, Innovation, Science and Trade) (Jointly with the Department for Energy Security and Net Zero)", "x", d, null]).concat([["Assistant Whip", "x", "2024-07-09", "2025-01-01"]]), o: Array.from({ length: 6 }, (_, i) => [`Shadow Minister (Department for Communities and Local Government) (Housing and Planning) number ${i}`, "x", "2010-05-12", `201${i}-10-08`]) },
    result: { result: { date: "2024-07-04", isGeneralElection: true, majority: 15080, turnoutPct: 52.6, candidates: [{ share: 0.59 }, { party: "Scottish National Party" }] } },
  }),
  "report card, a plain name": specs.mpReportSpec({ politician: { ...mp, name: "Sir Geoffrey Cox", party: "Conservative", cabinet_role: null }, career: [2005], votes, committees: [], questions: 3 }),
  "MP": specs.mpShareSpec({ politician: mp, career: [2005, 6, 2], interestCount: 14, totalDeclared: 3400000 }),
  "seat": specs.seatShareSpec(seat),
  "chamber": specs.chamberShareSpec({ house: "lords", stats: { total: 842, womenPct: 31.2, majorityLine: 422, seatsByParty: parties } }),
  "compare seats": specs.compareSeatsShareSpec({ a: seat, b: { ...seat, name: "Holborn and St Pancras" } }),
  "council": specs.councilShareSpec({ council: { name: "Bournemouth, Christchurch and Poole Council", control: "Liberal Democrat and Independent coalition", total: 76, next: [["2027-05-06"]] }, seats: parties }),
  "election": specs.electionShareSpec({ label: "October 1974", headline: "Labour wins a very narrow majority of three", date: "10 October 1974", accent: "e4003b", stats: [{ value: "72.8%", label: "turnout" }, { value: "319", label: "seats for the winner" }, { value: "3", label: "majority" }, { value: "39.2%", label: "share of the vote for the winner" }], parties, total: 635, note: "The second general election of that year, after a hung parliament in February." }),
  "government": specs.governmentShareSpec({ pm: "Alec Douglas-Home", party: "Conservative government", span: "1963 to 1964", length: "1 year, 2 days", took: "Became Prime Minister when Harold Macmillan resigned on grounds of ill health. More.", accent: "0063ba", outcomes: [{ label: "Kept", count: 4, colour: "#2E9E6B" }] }),
  "seat map": specs.mapShareSpec({ cells: [{ x: 0, y: 0 }, { x: 2, y: 1 }], mode: { label: "Who holds each seat", colour: () => "#e4003b" }, key: parties }),
  "your area": specs.areaShareSpec({ place: "Llanfairpwllgwyngyll, LL61", constituency: "Ynys Môn", regionName: "Wales", mp: { name: long, party: mp.party }, majority: 637, turnoutPct: 53.4, taxBandD: 2432, nextElection: { value: "May 2027", label: "next local election in this area" }, council: { name: "Isle of Anglesey County Council", control: "No overall control" } }),
  "a page": specs.pageShareSpec({ kicker: "Money", title: "Ministers' interests", subtitle: "What each government minister has declared to the adviser on ministerial standards, including relevant interests of their spouse, partner or close family." }),
  "numbers": specs.sectorShareSpec({ title: "Taxes and public spending", subtitle: "What the government raises and spends, from official statistics", tiles: [{ value: "£1.2tn", label: "raised in tax and other receipts last year" }, { value: "38.3%", label: "of national income" }, { value: "£2.9tn", label: "owed altogether" }, { value: "£110bn", label: "spent on debt interest in the latest year" }], line, newest: "November 2026" }),
  "ranking": specs.rankingShareSpec({ kicker: "Your area", title: "Where council tax is highest in England", subtitle: "Band D, 2026 to 2027", rows: parties.map((p) => ({ label: p.label, valueText: "£2,700", fraction: p.count })), note: "England only." }),
};

describe("share cards", () => {
  for (const [name, spec] of Object.entries(CARDS)) {
    it(`draws nothing over anything else: ${name}`, () => {
      const { out, texts } = problems(spec);
      expect(out).toEqual([]);
      expect(texts.some((t) => t.value === "domesdaylive.co.uk")).toBe(true);
      expect(texts.some((t) => t.value === "Domesday Live")).toBe(true);
    });
  }
  it("does not repeat the site's name in the source line", () => {
    expect(sourceLine("Domesday Live · from Parliament's official records")).toBe("From Parliament's official records");
    expect(sourceLine("Domesday Live")).toBe("");
  });
});

describe("the report card", () => {
  it("leads with the post the MP holds, and gets its columns onto the picture", () => {
    const { texts } = problems(CARDS["report card, a long career and two posts"]);
    const words = texts.map((t) => t.value);
    for (const heading of ["In government now", "Government posts held before", "How they won the seat", "Where declared money came from", "How they vote"]) expect(words).toContain(heading);
  });
});
