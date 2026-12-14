import { describe, expect, it } from "vitest";
import { govStatistic } from "./govStatistic";
import { SOURCES as care } from "../data/care";
import { SOURCES as brexit } from "../data/brexit";
import careData from "../data/careData.json";
import brexitData from "../data/brexitData.json";

describe("source links for figures that update themselves", () => {
  it("makes the address GOV.UK gives a release of that name", () => {
    expect(govStatistic("HMRC", "UK regional trade in goods statistics, second quarter, April to June 2026").url).toBe("https://www.gov.uk/government/statistics/uk-regional-trade-in-goods-statistics-second-quarter-april-to-june-2026");
    expect(govStatistic("NHS England", "Survey of adult carers in England: 2025 to 2026 report").url).toBe("https://www.gov.uk/government/statistics/survey-of-adult-carers-in-england-2025-to-2026-report");
  });
  it("names the edition the figures were read from", () => {
    for (const key of ["finance", "activity", "carers"]) expect(care[key].label).toContain(careData[key].release);
    expect(brexit.hmrcRegional.label).toContain(brexitData.nationTrade.release);
  });
});
