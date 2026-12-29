import { describe, expect, it } from "vitest";
import { explain, isOn, nextSitting, parseScreen, replayOf } from "./commonsNow";

// shaped as the service sends it
const line = (content, extra = {}) => ({ contentType: "Generic", style: "Text100", content, member: null, ...extra });
const message = (lines, extra = {}) => ({ id: 1, publishTime: "2026-12-16T12:35:21.467", showCommonsBell: false, scrollingMessages: [], slides: [{ type: "Generic", speakerTime: "2026-12-16T12:35:00", slideTime: "2026-12-16T12:35:21.8", lines }], ...extra });
const NOON = Date.parse("2026-12-16T12:40:00Z");

describe("reading the screen", () => {
  it("keeps the words, who is speaking and the time", () => {
    const s = parseScreen(message([line("STATEMENT"), line("BBC CHARTER REVIEW"), { contentType: "Member", style: "Member", content: "", member: { id: 4082, nameDisplayAs: "Lisa Nandy" } }]));
    expect(s).toMatchObject({ quiet: false, lines: ["STATEMENT", "BBC CHARTER REVIEW"], member: { id: 4082, name: "Lisa Nandy" }, time: "12:35", division: false });
    expect(explain(s).label).toBe("A ministerial statement");
  });

  it("knows a vote from its division line", () => {
    const s = parseScreen(message([line("ASYLUM ACCOMMODATION"), line("DIVISION", { style: "Division" })], { showCommonsBell: true }));
    expect(s).toMatchObject({ division: true, bell: true, lines: ["ASYLUM ACCOMMODATION"] });
    expect(explain(s).label).toBe("A vote");
  });

  it("names the common kinds of business", () => {
    const of = (...words) => explain(parseScreen(message(words.map((w) => line(w))))).label;
    expect(of("PRIME MINISTER'S", "QUESTIONS")).toBe("Prime Minister’s Questions");
    expect(of("QUESTION 1", "WOMEN AND EQUALITIES")).toBe("Questions to ministers");
    expect(of("DEFENCE SPENDING")).toBe("A debate");
  });

  it("is quiet for a blank screen and refuses what is not a message", () => {
    expect(parseScreen({ id: 2, publishTime: "2026-12-17T17:17:44", slides: [{ type: "BlankSlide", lines: [] }] })).toMatchObject({ quiet: true, lines: [] });
    expect(parseScreen({ error: "no" })).toBeNull();
    expect(parseScreen(null)).toBeNull();
  });

  it("never passes off another day's screen as live", () => {
    const s = parseScreen(message([line("DEFENCE SPENDING")]));
    expect(isOn(s, NOON)).toBe(true);
    expect(isOn(s, Date.parse("2026-12-17T09:00:00Z"))).toBe(false);
  });
});

describe("when it is not sitting", () => {
  it("keeps one of each screen from the day, in order", () => {
    const at = (id, time, quiet = false) => ({ id, published: `2026-12-16T${time}:00`, quiet, lines: [] });
    expect(replayOf([at(2, "14:00"), at(1, "11:00"), at(2, "14:00"), at(3, "23:00", true), null], "2026-12-16").map((s) => s.id)).toEqual([1, 2]);
  });

  it("finds the day the Commons is next due, past the recess and the weekend", () => {
    const calendar = { to: "2027-01-25", away: [{ house: "Commons", from: "2026-12-18", to: "2027-01-04" }] };
    expect(nextSitting(calendar, "2026-12-29")).toBe("2027-01-05");
    expect(nextSitting({ to: "2027-01-02", away: calendar.away }, "2026-12-29")).toBeNull();
  });
});
