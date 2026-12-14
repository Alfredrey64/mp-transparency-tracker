// The names of every page the site can show, read from the text of src/pageLoaders.js. The audit scripts run under plain Node, which cannot import that file itself (its imports have no
// file endings, which the build tools allow and Node does not).
import fs from "node:fs";

const text = fs.readFileSync(new URL("../src/pageLoaders.js", import.meta.url), "utf8");
const body = text.slice(text.indexOf("export const LOADERS"));
export const PAGE_NAMES = [...body.matchAll(/^ {2}([A-Za-z0-9_]+): /gm)].map((m) => m[1]);

// One part of a list, so a long check can run as several jobs side by side: PART=2/3 is the second of three. Every nth item, so slow pages that sit together in the menu are
// shared out. With no PART the whole list comes back; a PART that does not make sense stops the run rather than quietly checking nothing.
export function partOf(list, part = process.env.PART) {
  if (!part) return list;
  const m = /^(\d+)\/(\d+)$/.exec(part);
  const [n, of] = m ? [Number(m[1]), Number(m[2])] : [0, 0];
  if (n < 1 || n > of) throw new Error(`PART should look like 2/3, not ${part}`);
  return list.filter((_, i) => i % of === n - 1);
}
