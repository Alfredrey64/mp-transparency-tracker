// pdfText.js
//
// The text of a PDF as lines in reading order, read in memory with pdfjs-dist. Nothing is saved to disk.

import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";

export async function pdfLines(bytes, { maxPages = Infinity } = {}) {
  const pdf = await getDocument({ data: new Uint8Array(bytes), useSystemFonts: false, disableFontFace: true, verbosity: 0 }).promise;
  const lines = [];
  for (let i = 1; i <= Math.min(pdf.numPages, maxPages); i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    let line = "";
    for (const item of content.items) {
      line += item.str;
      if (item.hasEOL) { lines.push(line); line = ""; }
    }
    if (line) lines.push(line);
    lines.push("\f");
  }
  await pdf.destroy();
  return lines;
}
