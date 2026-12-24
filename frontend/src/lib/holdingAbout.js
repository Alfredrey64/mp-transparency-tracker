// What the box says a company declared on a register of interests does: each paragraph with where it came from, and nothing that no source says.
import { fromRecord } from "./donorAbout";

const quoted = (text) => `“${text.charAt(0).toUpperCase()}${text.slice(1).replace(/[.\s]+$/, "")}”`;

// `said` is what the register entry says, `record` the Companies House record, `note` a hand-written or Wikidata description: { text, from }.
export function holdingAbout({ said = "", record = null, note = null }, codes = {}) {
  const out = [];
  if (note?.text) out.push(note);
  if (said.trim()) out.push({ text: `The entry on the register describes it as ${quoted(said.trim())}.`, from: "In the member’s own words." });
  if (record?.made || record?.codes) out.push({ text: fromRecord(record, codes), from: "From the company’s record at Companies House." });
  return out;
}

export const NOTHING_SAID = "Neither the register nor any source this site holds says what it does, so the site does not guess.";
