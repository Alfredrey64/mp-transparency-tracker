import { describe, it, expect } from "vitest";
import { currentPost, savedDetails } from "./memberDetails.js";

describe("currentPost", () => {
  it("shows the most senior post still held", () => {
    const posts = [
      { name: "Minister of State (Home Office)", startDate: "2025-01-01T00:00:00", endDate: null },
      { name: "Secretary of State for Scotland", startDate: "2026-05-02T00:00:00", endDate: null },
      { name: "Prime Minister", startDate: "2020-01-01T00:00:00", endDate: "2021-01-01T00:00:00" },
    ];
    expect(currentPost(posts)).toEqual({ role: "Secretary of State for Scotland", startDate: "2026-05-02" });
    expect(currentPost([])).toBeNull();
  });
});

describe("savedDetails", () => {
  it("leaves alone whatever could not be asked for, and clears what there is none of", () => {
    expect(savedDetails(undefined, undefined, undefined)).toEqual({});
    expect(savedDetails(undefined, undefined, null)).toEqual({ cabinet_role: null, cabinet_role_start_date: null });
    expect(savedDetails("A line", null, undefined)).toEqual({ biography: "A line", parliamentary_address: null, parliamentary_phone: null, parliamentary_email: null });
  });
});
