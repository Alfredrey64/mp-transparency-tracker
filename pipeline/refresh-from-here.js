// Collects the datasets GitHub's servers are refused (see frontend/scripts/from-here.mjs). Run it on a home computer, then commit the data files that changed.
// One source failing does not stop the others, and a collector that is unsure leaves its file as it was.
//
// Run it with: node pipeline/refresh-from-here.js

import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { FROM_HERE } from "../frontend/scripts/from-here.mjs";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
let failed = 0;
for (const { script, what } of FROM_HERE) {
  console.log(`\n== ${what}`);
  const run = spawnSync(process.execPath, [script], { cwd: root, stdio: "inherit", timeout: 10 * 60_000 });
  if (run.status !== 0) {
    failed += 1;
    console.error(`✗ ${what} was not updated, so its file is as it was.`);
  }
}
console.log(failed ? `\n${failed} of ${FROM_HERE.length} were not updated.` : `\nAll ${FROM_HERE.length} are up to date.`);
process.exit(failed ? 1 : 0);
