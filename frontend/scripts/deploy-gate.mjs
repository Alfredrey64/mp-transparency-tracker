// The check that stands between a push and the live site.
//
// On the hosting's build machine (and only there: CI already runs the same test with "npm test") this draws every page as a phone and as a desktop, using
// src/pages.smoke.test.jsx. If any page fails to draw, the build fails, and the hosting keeps serving the last version that passed. Takes under a minute.
//
//   node scripts/deploy-gate.mjs          before the build: run the check
//   node scripts/deploy-gate.mjs --mark   after the build: leave dist/checked.txt saying which commit passed, so anyone can confirm the check ran
//
// If the check itself is ever at fault and a fix must go out, set SKIP_PAGE_CHECK=1 in the hosting's environment settings for that one build.

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const onHost = Boolean(process.env.VERCEL);
const skipped = process.env.SKIP_PAGE_CHECK === "1";

if (process.argv.includes("--mark")) {
  if (onHost) {
    const commit = (process.env.VERCEL_GIT_COMMIT_SHA || "unknown").slice(0, 8);
    fs.writeFileSync(path.join(root, "dist", "checked.txt"), `${commit} ${skipped ? "NOT CHECKED (skipped)" : "every page drew"} ${new Date().toISOString()}\n`);
  }
  process.exit(0);
}

if (!onHost) process.exit(0);
if (skipped) {
  console.warn("SKIP_PAGE_CHECK=1: this build goes out without the page check.");
  process.exit(0);
}

console.log("Checking that every page draws before building…");
const run = spawnSync("npx", ["vitest", "run", "src/pages.smoke.test.jsx", "--retry=1"], { cwd: root, stdio: "inherit", env: { ...process.env, NODE_ENV: "test" } });
if (run.status !== 0) console.error("\nA page failed to draw, so nothing was published. The last good version of the site is still live.");
process.exit(run.status ?? 1);
