import { describe, expect, it } from "vitest";
import file from "../data/shareholdings.json";
import { expand, totals } from "./holdingsView";
import { declaringMembers, partyGroups, concentration, latestEntries, hemicycle, pack, arrange, sizeFor } from "./holdingsStage";

const view = expand(file);
const members = declaringMembers(view);
const houses = { C: file.members.C, L: file.members.L };
const colours = { C: "#111111", L: "#222222", quiet: "#333333" };

describe("the figures behind the shares picture", () => {
  it("counts the same members and entries as the rest of the page", () => {
    const t = totals(view);
    expect(members.filter((m) => m.person.house === "C")).toHaveLength(t.mps);
    expect(members.filter((m) => m.person.house === "L")).toHaveLength(t.peers);
    expect(members.reduce((a, m) => a + m.count, 0)).toBe(t.current);
  });

  it("puts every declaring member in exactly one party group", () => {
    const groups = partyGroups(members);
    expect(groups.reduce((a, g) => a + g.members.length, 0)).toBe(members.length);
    expect(groups.some((g) => /co-op/i.test(g.name))).toBe(false);
  });

  it("works out the share held by the longest lists", () => {
    expect(concentration([10, 1, 1, 1, 1, 1, 1, 1, 1, 2].map((count) => ({ count })))).toEqual({ top: 1, share: 50 });
    expect(concentration([])).toEqual({ top: 0, share: 0 });
  });

  it("lists the newest entries of each House, one for each member", () => {
    const latest = latestEntries(view, 2);
    expect(latest.map((e) => e.person.house).sort()).toEqual(["C", "C", "L", "L"]);
    expect(latest).toHaveLength(4);
    expect(new Set(latest.map((e) => e.person.name)).size).toBe(4);
    expect([...latest].map((e) => e.on)).toEqual([...latest].map((e) => e.on).sort().reverse());
  });
});

const touching = (dots) => dots.filter((a, i) => dots.slice(i + 1).some((b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < a[2] + b[2] - 0.01)).length;

describe("where the dots go", () => {
  it("seats exactly the number asked for, without overlaps", () => {
    for (const total of [1, 7, 650, 811]) {
      const { seats, r } = hemicycle(total, { cx: 250, cy: 300, outer: 232, inner: 108 });
      expect(seats).toHaveLength(total);
      expect(touching(seats.map(([x, y]) => [x, y, r]))).toBe(0);
    }
  });

  it("packs circles of different sizes without overlaps", () => {
    const radii = [30, 4, 12, 4, 4, 9, 30, 2];
    expect(touching(pack(radii, 400, 300).map(([x, y], i) => [x, y, radii[i]]))).toBe(0);
  });

  it.each([false, true])("keeps every dot of the real registers inside the picture (narrow: %s)", (narrow) => {
    const a = arrange({ members, totals: houses, narrow, colours });
    const { w, h } = sizeFor(narrow);
    for (const name of ["who", "party", "count"]) {
      expect(a[name]).toHaveLength(houses.C + houses.L);
      const out = a[name].filter((d) => d.show && (d.x - d.r < 0 || d.x + d.r > w || d.y - d.r < 0 || d.y + d.r > h));
      expect(out, name).toHaveLength(0);
    }
    expect(touching(a.party.slice(0, members.length).map((d) => [d.x, d.y, d.r]))).toBe(0);
    expect(touching(a.count.slice(0, members.length).map((d) => [d.x, d.y, d.r]))).toBe(0);
    for (const label of a.labels) expect(label.y).toBeLessThan(h - 4);
  });
});
