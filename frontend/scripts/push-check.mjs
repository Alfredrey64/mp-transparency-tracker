// Run before anything is pushed to main (see .githooks/pre-push). Lint and unit tests, which include drawing every page as a phone and a desktop; then, for the pages that use
// the changed files, the browser checks at phone, tablet, laptop, desktop and ultrawide sizes. A push that fails here never reaches the live site.
//
//   node scripts/push-check.mjs [base]      check what differs from base (default origin/main)
//   node scripts/push-check.mjs --list      only say which pages would be checked

import { spawnSync, execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { pagesUsing } from "./changed-pages.mjs";
import { findSecrets } from "./find-secrets.mjs";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const base = args.find((a) => !a.startsWith("--")) ?? "origin/main";

// Paths relative to frontend/, including work not yet committed.
const git = (...a) => execFileSync("git", a, { cwd: root, encoding: "utf8" }).split("\n").filter(Boolean);
const changed = [...new Set([...git("diff", "--name-only", "--relative", base), ...git("ls-files", "--others", "--exclude-standard")])];
// The data scripts have their own tests, and a change to them touches nothing under frontend/.
const repo = path.join(root, "..");
// The repository is public, so before anything else: every line this push would send, in every one of its commits, is read for keys.
const sent = execFileSync("git", ["log", "-p", "--no-color", "--no-textconv", `${base}..HEAD`], { cwd: repo, encoding: "utf8", maxBuffer: 1024 * 1024 * 1024 });
const secrets = args.includes("--list") ? [] : findSecrets(sent.split("\n").filter((line) => line.startsWith("+")).join("\n"));
if (secrets.length) {
  console.error(`\nPush stopped: what would be sent holds ${secrets.join(" and ")}. Take it out of every commit (not only the newest), and replace the key, before pushing.`);
  process.exit(1);
}
const scriptsChanged = ["diff", "ls-files"].some((what) => execFileSync("git", [...(what === "diff" ? ["diff", "--name-only", base] : ["ls-files", "--others", "--exclude-standard"]), "--", "pipeline", ".github", "docs", "package.json", "vitest.config.js"], { cwd: repo, encoding: "utf8" }).trim());
if (scriptsChanged && !args.includes("--list")) step("Data script tests", "npx", ["vitest", "run"], { NODE_ENV: "test" }, repo);
// Some website tests read the scripts, so a change to those runs them too.
if (changed.length === 0 && !scriptsChanged) {
  console.log("Nothing under frontend/ or pipeline/ has changed.");
  process.exit(0);
}

const hit = pagesUsing(root, changed);
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
console.log(hit.all ? `Every page is checked (${hit.because} is used everywhere).` : hit.names.length ? `Pages that use what changed: ${hit.names.join(", ")}` : "No page's code changed.");
if (args.includes("--list")) process.exit(0);

function step(label, command, argv, env = {}, cwd = root) {
  console.log(`\n— ${label}`);
  const run = spawnSync(command, argv, { cwd, stdio: "inherit", env: { ...process.env, ...env } });
  if (run.status !== 0) {
    console.error(`\nPush stopped: ${label.toLowerCase()} failed. Fix it, or push with --no-verify if the check itself is wrong.`);
    process.exit(1);
  }
}

step("Lint", "npx", ["eslint", "."]);
step("Unit tests, including every page drawn", "npx", ["vitest", "run"], { NODE_ENV: "test" });

if (hit.all || hit.names.length) {
  // A fresh build and server of its own: an older one left running would be tested in place of this code.
  const only = hit.all ? "" : ` (${hit.names.map(escape).join("|")})(/\\S+)?`;
  step("Browser checks on those pages", "npx", [
    "playwright", "test", "e2e/phone-layout.spec.js", ...(hit.all ? [] : ["e2e/layout-audit.spec.js", "-g", `${only} (fits the screen|is laid out)`]),
  ], { FRESH_SERVER: "1" });
  step("Size budget", "npm", ["run", "check:size"]);
}
console.log("\nAll checks passed.");
