import { plainName } from "../../frontend/src/lib/plainName.js";

// GOV.UK names a minister with the honours and courtesies round the name ("The Rt Hon Baroness Smith of Malvern", "Lord Hermer KC"). Parliament's list has the name alone.
export const bareTitle = (title) => String(title ?? "")
  .replace(/^(The\s+)?(Rt\.?\s+Hon\.?|Right Honourable|Honourable|Hon\.?)\s+/i, "")
  .replace(/^The\s+(?=(Lord|Baroness|Viscount|Earl)\b)/i, "")
  .replace(/(\s+(KC|QC|MP|PC|OBE|CBE|MBE|DBE|DSO|MC|FRS|DL|[A-Z]{3,}))+$/, "")
  .trim();

// The words to search Parliament's list by, for a peer: "Baroness Smith of Malvern" is found under "Smith of Malvern".
export const searchWords = (display) => display.replace(/^(Lord|Baroness|Viscount|Earl|The Lord Bishop of)\s+/i, "");

// GOV.UK sometimes stops at "Lord Vallance" where Parliament says "Lord Vallance of Balham". Taken only when one peer fits.
export function peerByShortTitle(display, members) {
  if (!/^(Lord|Baroness)\s+(?!.*\sof\s)/i.test(display)) return null;
  const want = `${plainName(display)} of `;
  const fit = members.filter((m) => plainName(m.nameDisplayAs).startsWith(want));
  return fit.length === 1 ? fit[0] : null;
}

// The one member a written name means, or null. Exactly one member must carry that name once titles are taken off.
export function exactMember(plain, members) {
  const same = members.filter((m) => plainName(m.nameDisplayAs) === plain);
  return same.length === 1 ? same[0] : null;
}
