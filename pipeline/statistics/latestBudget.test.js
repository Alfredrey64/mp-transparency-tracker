import { describe, it, expect } from "vitest";
import { eventsIn, newestEvent } from "./latestBudget.js";

const r = (title, link = "/government/publications/x") => ({ title, link });

describe("finding the newest Budget", () => {
  it("takes the events’ own publications and leaves the papers around them", () => {
    const got = eventsIn([r("Budget 2026 document"), r("Spring Statement 2025 document"), r("Autumn Budget 2024"), r("Spring Forecast 2027"), r("Budget 2026: policy costings"), r("Supporting documents for Budget 2026"), r("Finance Bill 2014: overview documents at Budget 2014"), r("Budget 2030 document", "https://elsewhere.example/x")]);
    expect(got.map((e) => e.name)).toEqual(["Budget 2026", "Spring Statement 2025", "Autumn Budget 2024", "Spring Forecast 2027"]);
  });
  it("picks by the day first published, never a day still to come", () => {
    const dated = [{ name: "Spring Statement 2025", link: "/government/a", date: "2025-03-26" }, { name: "Budget 2026", link: "/government/b", date: "2026-10-28" }, { name: "Spring Forecast 2027", link: "/government/c", date: "2027-03-10" }, { name: "Budget 2031", link: "/government/d" }];
    expect(newestEvent(dated, "2026-12-22")).toEqual({ date: "2026-10-28", name: "Budget 2026", url: "https://www.gov.uk/government/b" });
    expect(newestEvent(dated, "2027-03-11").name).toBe("Spring Forecast 2027");
    expect(newestEvent([], "2027-01-01")).toBeNull();
  });
});
