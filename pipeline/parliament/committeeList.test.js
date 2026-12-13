import { describe, it, expect } from "vitest";
import { everyCommittee, missingCommittees } from "./committeeList.js";

describe("the committee list", () => {
  it("reads every page", async () => {
    const all = Array.from({ length: 102 }, (_, i) => ({ name: `Committee ${i}` }));
    const asked = [];
    const getJson = async (url) => {
      const skip = Number(new URL(url).searchParams.get("skip"));
      asked.push(skip);
      return { totalResults: all.length, items: all.slice(skip, skip + 100) };
    };
    expect(await everyCommittee("Commons", getJson)).toHaveLength(102);
    expect(asked).toEqual([0, 100]);
  });
  it("names the committees the site expects and did not get", () => {
    expect(missingCommittees(["Justice Committee", "Work and Pensions Committee", "Justice Committee"], [{ name: "Justice Committee" }])).toEqual(["Work and Pensions Committee"]);
  });
});
