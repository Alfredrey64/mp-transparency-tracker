import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { FROM_HERE, fromHereDue } from "./from-here.mjs";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "../..");
const now = new Date("2026-12-08T12:00:00Z");
const filesAged = (days) => FROM_HERE.map(({ file, stampName }) => ({ name: stampName ?? file, stamp: new Date(now - days * 86400000).toISOString() }));

describe("the datasets collected from a home computer", () => {
  it("are due after a few days at home, so the weekly task collects them every time", () => {
    expect(fromHereDue(filesAged(4), now, false)).toEqual([]);
    expect(fromHereDue(filesAged(7), now, false)).toHaveLength(FROM_HERE.length);
  });

  it("only trouble GitHub once two weekly collections have been missed", () => {
    expect(fromHereDue(filesAged(14), now, true)).toEqual([]);
    expect(fromHereDue(filesAged(17), now, true)[0].problem).toContain("17 days ago");
  });

  it("are listed when a file is gone or undated, so a silent loss shows up", () => {
    expect(fromHereDue([], now, true)).toHaveLength(FROM_HERE.length);
  });

  it("name collectors and files that exist", () => {
    for (const { file, script } of FROM_HERE) {
      expect(fs.existsSync(path.join(root, script)), script).toBe(true);
      expect(fs.existsSync(path.join(root, "frontend/src/data", file)), file).toBe(true);
    }
  });

  // The daily run would otherwise save its own older copy of the file over the one collected at home.
  it("are left alone by the daily run on GitHub", () => {
    const workflow = fs.readFileSync(path.join(root, ".github/workflows/fetch-data.yml"), "utf8");
    for (const { file, script } of FROM_HERE) {
      expect(workflow).not.toContain(`data/${file}`);
      expect(workflow).not.toContain(` ${script}`);
    }
  });
});
