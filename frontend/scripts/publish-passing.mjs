// Run by the weekly issue-page refresh after the data files have been rebuilt. It works out which of the changed files can be published: each page's figures stand or fall
// on their own, so one that upsets a test (a source that changed its layout, a sentence that no longer matches its figure) does not hold back all the others, which is what
// used to happen. The files that can be published are left changed; each held one is put back as committed, with its new version kept under --held for a person to read.
//
//   node frontend/scripts/publish-passing.mjs --held <folder> [--report <file>]
//
// It exits with 0 when everything passed, 3 when something was held, and 1 if it could not do its job.

import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

// `apply(file)` puts the rebuilt version in place, `revert(file)` the committed one, and `test()` says whether the tests pass with what is in place. Starts with every file applied.
export function pickPassing(files, { apply, revert, test }) {
  if (test()) return { passed: [...files], held: [], broken: false };
  files.forEach(revert);
  // Failing with no new figures at all is not the figures' fault: nothing is published until someone has looked.
  if (!test()) return { passed: [], held: [...files], broken: true };
  const passed = [];
  let held = [...files];
  // Round again while something gets in: a file that needs another one passes once that one is there.
  for (let added = true; added && held.length; ) {
    added = false;
    for (const file of [...held]) {
      apply(file);
      if (test()) { passed.push(file); held = held.filter((f) => f !== file); added = true; }
      else revert(file);
    }
  }
  return { passed, held, broken: false };
}

function main() {
  const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "../..");
  const arg = (name) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : null; };
  const heldDir = arg("--held");
  if (!heldDir) throw new Error("--held <folder> is needed");
  const git = (...args) => execFileSync("git", args, { cwd: root, encoding: "utf8", maxBuffer: 256 * 1024 * 1024 });
  const changed = git("status", "--porcelain", "--untracked-files=all", "--", "frontend/src/data").split("\n").filter(Boolean).map((l) => l.slice(3).replace(/^"|"$/g, ""));
  const fresh = new Map(changed.map((f) => [f, fs.existsSync(path.join(root, f)) ? fs.readFileSync(path.join(root, f)) : null]));
  const committed = new Map(changed.map((f) => { try { return [f, execFileSync("git", ["show", `HEAD:${f}`], { cwd: root, maxBuffer: 256 * 1024 * 1024 })]; } catch { return [f, null]; } }));
  const put = (file, body) => (body === null ? fs.rmSync(path.join(root, file), { force: true }) : fs.writeFileSync(path.join(root, file), body));
  let output = "";
  const test = () => {
    const run = spawnSync("npm", ["test"], { cwd: path.join(root, "frontend"), encoding: "utf8", maxBuffer: 256 * 1024 * 1024 });
    output = `${run.stdout}\n${run.stderr}`;
    return run.status === 0;
  };
  const why = new Map();
  const result = pickPassing(changed, {
    apply: (f) => put(f, fresh.get(f)),
    revert: (f) => put(f, committed.get(f)),
    test: () => {
      const ok = test();
      if (!ok) for (const f of changed) if (fresh.get(f) !== null && fs.readFileSync(path.join(root, f)).equals(fresh.get(f))) why.set(f, output.split("\n").filter((l) => /FAIL|AssertionError|Error:/.test(l)).slice(0, 4).join("\n"));
      return ok;
    },
  });
  for (const f of result.held) {
    if (fresh.get(f) === null) continue;
    const to = path.join(heldDir, f);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.writeFileSync(to, fresh.get(f));
  }
  const lines = result.held.length
    ? [result.broken ? "**The tests fail even without the new figures**, so nothing was published." : `**Held back** (${result.held.length} of ${changed.length}); the others were published:`, "", ...result.held.flatMap((f) => [`- \`${f}\``, ...(why.get(f) ? ["", "  ```", ...why.get(f).split("\n").map((l) => `  ${l}`), "  ```"] : [])])]
    : [`All ${changed.length} changed files pass the tests.`];
  console.log(lines.join("\n"));
  if (arg("--report")) fs.writeFileSync(arg("--report"), `${lines.join("\n")}\n`);
  process.exit(result.held.length ? 3 : 0);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) main();
