import { describe, it, expect } from "vitest";
import { frontBenchPosts, plainName } from "./frontbench.js";

const holder = (id, name, extra = {}) => ({ startDate: "2026-07-01T00:00:00", endDate: null, member: { value: { id, nameDisplayAs: name, latestParty: { name: "Red", backgroundColour: "d00000" }, latestHouseMembership: { house: 1, membershipFrom: "Somewhere" }, thumbnailUrl: "t" } }, ...extra });

describe("front bench posts", () => {
  it("drops courtesy words but keeps titles", () => {
    expect(plainName("Mrs Kemi Smith")).toBe("Kemi Smith");
    expect(plainName("Dame Angela Smith")).toBe("Dame Angela Smith");
  });

  it("keeps posts somebody holds now, in Parliament's order", () => {
    const posts = frontBenchPosts([
      { value: { id: 2, name: "Second", order: 2, governmentDepartments: [{ id: 9, name: "D" }], postHolders: [holder(1, "Mr A B")] } },
      { value: { id: 1, name: "First", order: 1, postHolders: [holder(2, "C D", { endDate: "2026-08-01T00:00:00" })] } },
      { value: { id: 3, name: "Zeroth", order: 0, postHolders: [holder(3, "E F")] } },
    ]);
    expect(posts.map((p) => p.title)).toEqual(["Zeroth", "Second"]);
    expect(posts[1].holders[0]).toMatchObject({ name: "A B", colour: "#d00000", house: "Commons", since: "2026-07-01" });
  });
});
