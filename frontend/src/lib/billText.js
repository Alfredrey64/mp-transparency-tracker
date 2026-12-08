// A short fingerprint of a bill's official title. A written line (data/billLines.js) is only shown while the title it was written from is
// unchanged, so a bill that is rewritten falls back to Parliament's own words until the line is rewritten. No imports: Node reads this too.
export function fingerprint(longTitle) {
  const text = String(longTitle ?? "").normalize("NFKC").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193) >>> 0;
  return h.toString(36);
}
