// Which sharp copies of faces are saved (public/portraits/hd and hq), read when the site is built so that a page only asks for pictures that exist. Without this a page of
// peers asked for hundreds of copies that were never made, and waited for each to fail before showing the small one. The ids are written as the gaps between them, in order,
// which keeps the list to a few kilobytes of the download.
import { readdirSync } from "node:fs";
import { resolve } from "node:path";

export function gaps(ids) {
  let last = 0;
  return [...ids].sort((a, b) => a - b).map((id) => { const gap = id - last; last = id; return gap.toString(36); }).join(" ");
}

export function portraitCopies(root) {
  const ids = (folder) => {
    try { return readdirSync(resolve(root, "public/portraits", folder)).filter((f) => /^\d+\.webp$/.test(f)).map((f) => Number(f.slice(0, -5))); } catch { return []; }
  };
  return { __HD_COPIES__: JSON.stringify(gaps(ids("hd"))), __HQ_COPIES__: JSON.stringify(gaps(ids("hq"))) };
}
