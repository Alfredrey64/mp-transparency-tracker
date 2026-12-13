// What MPs write in the register about a payer's business ("Book publisher", "Law firm"), turned into the site's industries. It is the
// MP's own account, so it is used as given, but only where the words name one industry plainly. Charities, councils, trade bodies and
// the like are not an industry, and neither is anything ambiguous.

// Not a business in an industry, whatever else the words mention.
const NOT_A_BUSINESS = /\b(charity|charitable|foundation|association|society|council|local authority|authority|think tank|members?'? club|community interest|elected member|party|provided by me)\b/i;

// The kind of firm. These decide alone: "a venture capital firm specialising in biotechnology" is a finance firm, not a drug maker.
const KINDS = [
  ["Finance & Banking", /\b(venture capital|private equity|hedge fund|vc fund|investment (firm|bank|banking|company|management|manager|advis\w*)|asset manag\w*|insurance|insurer)\b/i],
  ["Legal Services", /\b(law firm|solicitors?|barristers?|attorneys?|chambers|legal services)\b/i],
  ["Business & Professional Services", /\b(speak(er|ing) (agency|bureau)|public relations|(marketing|communications)( and \w+)? (agency|communications)|marketing and events|management consultan\w*|audit and consulting|accountan\w*)\b/i],
];

// What it works in. Used only when exactly one of these is named.
const SUBJECTS = [
  ["Media & Publishing", /\b(newspaper|publish\w*|journalism|broadcast\w*|television|tv|radio|news|media|literary agen\w*|book agency|writing agent)\b/i],
  ["Finance & Banking", /\b(bank|banking|financial services|finance company)\b/i],
  ["Education", /\b(university|school|education)\b/i],
  ["Pharma & Healthcare", /\b(pharma\w*|health ?care|health|medical|optometry|ophthalmology|care home|home care|rehabilitation)\b/i],
  ["Tech & Telecoms", /\b(technology|software|artificial intelligence|ai|robotics|social media|socialmedia|automation|digitalisation)\b/i],
  ["Transport & Logistics", /\b(aviation|airline|rail(way)?|transport|logistics|shipping)\b/i],
  ["Energy & Oil/Gas", /\b(energy|oil|gas|solar|power)\b/i],
  ["Construction & Property", /\b(property|real estate|construct\w*)\b/i],
  ["Agriculture & Food", /\b(farm\w*|agricultur\w*)\b/i],
];

export function industryFromDescription(text) {
  const words = String(text ?? "").replace(/social media/gi, "socialmedia ai");
  if (!words.trim() || NOT_A_BUSINESS.test(words)) return null;
  const kinds = KINDS.filter(([, re]) => re.test(words));
  // A bank's legal department is not a law firm: two kinds at once, or a kind inside another industry's own words, is left alone.
  if (kinds.length === 1 && !(kinds[0][0] === "Legal Services" && /\bbank(ing)?\b/i.test(words))) return kinds[0][0];
  if (kinds.length) return null;
  const subjects = SUBJECTS.filter(([, re]) => re.test(words));
  return subjects.length === 1 ? subjects[0][0] : null;
}

// A membership body's name settles it, whatever its members do.
export const namedAsBody = (name) => /\b(association|society|foundation|federation|institute|council)\b/i.test(name ?? "");

// Several MPs may describe one payer. The ones that can be read must all say the same: { sector, text } or null.
export function industryFromDescriptions(texts) {
  const read = (texts ?? []).map((text) => ({ text, sector: industryFromDescription(text) })).filter((r) => r.sector);
  return read.length && new Set(read.map((r) => r.sector)).size === 1 ? { sector: read[0].sector, text: read[0].text } : null;
}
