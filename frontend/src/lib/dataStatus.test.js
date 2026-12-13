// @vitest-environment node
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { rowStatus, summarise, longDate } from "./dataStatus";
import { buildDataStatus, isoFromWords } from "../../scripts/data-status-plugin.mjs";
import { HAND_KEPT } from "../../scripts/hand-kept.mjs";
import { DAILY, COLLECTED, BY_HAND, NOT_LISTED, GROUPS } from "../data/dataSources";

const root = join(import.meta.dirname, "../..");

describe("the list of datasets leaves nothing out", () => {
  it("names every step of the daily refresh", () => {
    const script = readFileSync(join(root, "../pipeline/checks/report-pipeline-status.js"), "utf8");
    const steps = [...script.matchAll(/\{ id: "\w+", label: "([^"]+)" \}/g)].map((m) => m[1]);
    expect(steps.length).toBeGreaterThan(50);
    expect(DAILY.map(([, label]) => label).sort()).toEqual([...steps].sort());
  });

  it("names every hand-kept row, or says why not", () => {
    const listed = [...COLLECTED, ...BY_HAND].map((r) => r.hand).filter(Boolean);
    expect([...listed, ...Object.keys(NOT_LISTED)].sort()).toEqual(HAND_KEPT.map((r) => r.id).sort());
  });

  it("builds a dated row for each, in a known group, with a web address or none", () => {
    const { rows, ran } = buildDataStatus(join(root, "src/data"));
    expect(ran).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(rows.length).toBeGreaterThanOrEqual(DAILY.length + COLLECTED.length + BY_HAND.length);
    for (const row of rows) {
      expect(row.date, row.title).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(GROUPS.map((g) => g.key), row.title).toContain(row.group);
      expect(row.url, row.title).toMatch(/^($|https:\/\/)/);
      if (row.kind !== "daily") expect(row.every, row.title).toBeGreaterThan(0);
    }
    expect(new Set(rows.map((r) => r.title)).size).toBe(rows.length);
  });

  it("reads a page's date written in words", () => {
    expect(isoFromWords("6 December 2026")).toBe("2026-12-06");
    expect(isoFromWords("December 2026")).toBeNull();
    expect(longDate("2026-12-06")).toBe("6 December 2026");
  });
});

describe("what a row says", () => {
  const now = new Date("2026-12-12T12:00:00Z");
  it("passes or fails a daily source on its last run", () => {
    expect(rowStatus({ kind: "daily", date: "2026-12-11", ok: true }, now).state).toBe("ok");
    expect(rowStatus({ kind: "daily", date: "2026-12-11", ok: false }, now).state).toBe("failed");
  });
  it("calls the daily refresh late once it stops running, even if the last run passed", () => {
    expect(rowStatus({ kind: "daily", date: "2026-12-09", ok: true }, now)).toMatchObject({ state: "due", word: "Refresh is late" });
  });
  it("calls a dated file due once it is older than its period", () => {
    expect(rowStatus({ kind: "collected", date: "2026-11-30", every: 16 }, now).state).toBe("ok");
    expect(rowStatus({ kind: "checked", date: "2026-10-01", every: 45 }, now).state).toBe("due");
    expect(summarise([{ kind: "checked", date: "2026-10-01", every: 45 }, { kind: "daily", date: "2026-12-12", ok: true }], now)).toEqual({ ok: 1, failed: 0, due: 1 });
  });
});
