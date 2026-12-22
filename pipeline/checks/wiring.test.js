// Most scripts in pipeline/ only run on a timetable, so a wrong path in a workflow or an import would not be noticed until the figures had gone stale.
// This reads the files as text (nothing is run) and fails if anything names a script or a folder that is not there.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repo = path.join(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = (file) => fs.readFileSync(path.join(repo, file), "utf8");
const exists = (file) => fs.existsSync(path.join(repo, file));
const under = (dir, ending) => fs.readdirSync(path.join(repo, dir), { recursive: true }).map((f) => `${dir}/${f}`).filter((f) => ending.test(f));

const scripts = under("pipeline", /\.js$/);
const names = new Set(scripts.map((f) => path.basename(f)));
const code = [...scripts, ...under("frontend/scripts", /\.mjs$/)];
// Everywhere a person or a job is told what to run.
const instructions = [...code, ...under(".github/workflows", /\.yml$/), ...under("docs", /\.md$/), "frontend/README.md", "package.json", "vitest.config.js"];
const SELF = "pipeline/checks/wiring.test.js";

describe("the data scripts are wired up", () => {
  it("live in pipeline/, each under its own name", () => {
    expect(fs.readdirSync(repo).filter((f) => f.endsWith(".js") && f !== "vitest.config.js")).toEqual([]);
    expect(names.size).toBe(scripts.length);
  });

  it("import only files that exist", () => {
    const missing = [];
    for (const file of code.filter((f) => f !== SELF)) {
      for (const [, target] of read(file).matchAll(/(?:\bfrom\s+|\bimport\s+|\bimport\(\s*|\bnew URL\(\s*|\bvi\.(?:mock|importActual)\(\s*)["'](\.{1,2}\/[^"']+\.(?:js|mjs|jsx|json))["']/g)) {
        const found = path.join(path.dirname(file), target);
        // A new URL may name a file the script is about to write, so its folder is enough.
        if (!exists(found) && !(target.endsWith(".json") && exists(path.dirname(found)))) missing.push(`${file} -> ${target}`);
      }
    }
    expect(missing).toEqual([]);
  });

  it("write their data into folders that exist", () => {
    const wrong = [];
    let checked = 0;
    for (const file of scripts.filter((f) => f !== SELF)) {
      for (const [, list] of read(file).matchAll(/path\.join\(path\.dirname\(fileURLToPath\(import\.meta\.url\)\),((?:\s*"[^"]*",?)+)\)/g)) {
        const target = path.join(path.dirname(file), ...[...list.matchAll(/"([^"]*)"/g)].map((m) => m[1]));
        checked++;
        if (!exists(path.extname(target) ? path.dirname(target) : target)) wrong.push(`${file} -> ${target}`);
      }
    }
    expect(wrong).toEqual([]);
    expect(checked).toBeGreaterThan(5);
  });

  it("are named by their full path wherever something says to run them", () => {
    const wrong = [];
    let found = 0;
    for (const file of instructions.filter((f) => f !== SELF)) {
      const text = read(file);
      for (const [, target] of text.matchAll(/(pipeline\/[A-Za-z0-9_/-]+\.js)(?![A-Za-z0-9])/g)) {
        found++;
        if (!exists(target)) wrong.push(`${file} names ${target}, which is not there`);
      }
      for (const [, target] of text.matchAll(/\bnode(?:\s+--import\s+"[^"]*")?\s+([A-Za-z0-9_-]+\.js)(?![A-Za-z0-9])/g)) {
        if (names.has(target)) wrong.push(`${file} runs ${target} without its folder`);
      }
    }
    expect(wrong).toEqual([]);
    expect(found).toBeGreaterThan(100);
  });

  it("are loaded by the workflows from where they are", () => {
    for (const file of under(".github/workflows", /\.yml$/)) {
      for (const [, target] of read(file).matchAll(/\$GITHUB_WORKSPACE\/([A-Za-z0-9_./-]+\.js)/g)) expect(exists(target), `${file}: ${target}`).toBe(true);
    }
  });

  // A job that runs a tool it never installed downloads whatever is newest, then fails to find the project: the weekly label check did exactly that, with a key in reach.
  it("install the project before any workflow job runs its tools", () => {
    const wrong = [];
    for (const file of under(".github/workflows", /\.yml$/)) {
      for (const job of read(file).split(/^jobs:$/m)[1].split(/^(?=  [\w-]+:$)/m)) {
        const runs = job.split("\n").filter((line) => !line.trim().startsWith("#")).join("\n");
        if (/\b(npx (--no-install )?(vitest|eslint|vite|playwright)|npm (run|test))\b/.test(runs) && !/\bnpm ci\b/.test(runs)) wrong.push(`${file}: ${job.split("\n")[0].trim()}`);
      }
    }
    expect(wrong).toEqual([]);
  });
});
