import { describe, it, expect, vi, afterEach } from "vitest";
import { exactPounds, formatDate, timeAgo, shortCategory, stripTrailingAmount, partyColour, timeInOffice, stripHtml, initials, financialYearLabel, ONGOING_ROLE_CATEGORIES, counted } from "./format";

afterEach(() => vi.useRealTimers());

describe("exactPounds", () => {
  it("shows whole pounds without pence and anything else with two places", () => {
    expect(exactPounds(1338)).toBe("£1,338");
    expect(exactPounds(41.4)).toBe("£41.40");
    expect(exactPounds("2500.5")).toBe("£2,500.50");
    expect(exactPounds(1234567)).toBe("£1,234,567");
  });
});

describe("formatDate", () => {
  it("writes a date the British way and passes junk through", () => {
    expect(formatDate("2026-12-09")).toBe("9 December 2026");
    expect(formatDate(null)).toBeNull();
    expect(formatDate("not a date")).toBe("not a date");
  });
});

describe("timeAgo", () => {
  const at = (iso) => vi.useFakeTimers().setSystemTime(new Date(iso));
  it("is coarse: minutes, hours, yesterday, days, then a date", () => {
    at("2026-12-09T12:00:00Z");
    expect(timeAgo("2026-12-09T11:59:40Z")).toBe("Just now");
    expect(timeAgo("2026-12-09T11:15:00Z")).toBe("45m ago");
    expect(timeAgo("2026-12-09T07:00:00Z")).toBe("5h ago");
    expect(timeAgo("2026-12-08T09:00:00Z")).toBe("Yesterday");
    expect(timeAgo("2026-12-04T12:00:00Z")).toBe("5d ago");
    expect(timeAgo("2026-11-20T12:00:00Z")).toBe("20 November 2026");
  });
  it("never shows a negative time for a clock that is slightly ahead", () => {
    at("2026-12-09T12:00:00Z");
    expect(timeAgo("2026-12-09T12:00:30Z")).toBe("Just now");
  });
  it("returns null for nothing or nonsense", () => {
    expect(timeAgo(null)).toBeNull();
    expect(timeAgo("soon")).toBeNull();
  });
});

describe("shortCategory", () => {
  it("shortens the register's long headings and leaves unknown ones alone", () => {
    expect(shortCategory("Visits outside the UK")).toBe("Overseas Visits");
    expect(shortCategory("Employment and earnings - Ad hoc payments")).toBe("One-off Payment");
    expect(shortCategory("Something new")).toBe("Something new");
  });
  it("treats only ongoing employment as an ongoing role", () => {
    expect(ONGOING_ROLE_CATEGORIES).toContain("Employment and earnings");
    expect(ONGOING_ROLE_CATEGORIES).not.toContain("Employment and earnings - Ad hoc payments");
  });
});

describe("stripTrailingAmount", () => {
  it("removes only a trailing amount", () => {
    expect(stripTrailingAmount("Speech fee - £1,234.00")).toBe("Speech fee");
    expect(stripTrailingAmount("Paid £500 for a talk")).toBe("Paid £500 for a talk");
    expect(stripTrailingAmount(null)).toBe("");
  });
});

describe("partyColour", () => {
  it("adds the hash, swaps the glaring SNP yellow and falls back", () => {
    expect(partyColour("ff0000")).toBe("#ff0000");
    expect(partyColour("#00ff00")).toBe("#00ff00");
    expect(partyColour("FFF685")).toBe("#C9A227");
    expect(partyColour("", "#999")).toBe("#999");
  });
});

describe("timeInOffice", () => {
  it("counts whole years and does not count the current one early", () => {
    vi.useFakeTimers().setSystemTime(new Date("2026-12-09T12:00:00Z"));
    expect(timeInOffice("2024-07-04")).toBe("2 years");
    expect(timeInOffice("2025-12-10")).toBe("less than a year");
    expect(timeInOffice("2025-12-09")).toBe("1 year");
    expect(timeInOffice("2016-12-10")).toBe("9 years");
    expect(timeInOffice(null)).toBeNull();
  });
});

describe("stripHtml and initials", () => {
  it("removes tags and the common entities", () => {
    expect(stripHtml("<p>Tom &amp; Jerry&#39;s &quot;show&quot;&nbsp;now</p>")).toBe("Tom & Jerry's \"show\" now");
    expect(stripHtml(null)).toBeNull();
  });
  it("keeps paragraphs apart and reads the other codes Parliament uses", () => {
    expect(stripHtml('<p>First.</p><p>Second, under "<a href="x">Publications</a>".<br />Third &ndash; &#8217;s &#x2019;s&nbsp;&nbsp;end &unknown;</p>')).toBe('First. Second, under "Publications". Third – ’s ’s end &unknown;');
  });
  it("takes the first and last name's letters", () => {
    expect(initials("Keir Starmer")).toBe("KS");
    expect(initials("Ian Duncan Smith")).toBe("IS");
    expect(initials("Cher")).toBe("C");
    expect(initials("")).toBe("?");
  });
});

describe("financialYearLabel", () => {
  it("turns IPSA's 26_27 into 2026/27 and leaves other text alone", () => {
    expect(financialYearLabel("26_27")).toBe("2026/27");
    expect(financialYearLabel("2025-26")).toBe("2025-26");
    expect(financialYearLabel(undefined)).toBe("");
  });
});

describe("counted", () => {
  it("matches the word to the number", () => {
    expect([counted(0, "seat"), counted(1, "seat"), counted(2000, "seat")]).toEqual(["0 seats", "1 seat", "2,000 seats"]);
    expect([counted(1, "company", "companies"), counted("3", "company", "companies")]).toEqual(["1 company", "3 companies"]);
  });
});

describe("stripHtml spacing", () => {
  it("closes up a space left before punctuation", () => {
    expect(stripHtml("in Hillingdon <span></span>. Then .NET , and so on")).toBe("in Hillingdon. Then .NET, and so on");
  });
});
