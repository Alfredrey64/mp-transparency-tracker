// The subject colour for a government department, the same colours used for subjects everywhere else on the site (lib/subjectColours.js). Matched on the department's name, so a renamed
// department keeps a colour as long as its name still says what it does.
import { SUBJECT_COLOUR as C } from "./subjectColours";

// Read in this order: "Business, Innovation, Science and Trade" is about the economy before it is about science.
const RULES = [
  [/health/i, C.health],
  [/defence|foreign/i, C.defence],
  [/treasury|business|trade/i, C.economy],
  [/environment|energy/i, C.environment],
  [/transport|housing|communities/i, C.transport],
  [/scotland|wales|northern ireland/i, C.nations],
  [/education|culture|media|sport|work and pensions|women|science/i, C.learning],
  [/home office|justice|attorney|cabinet office|electoral|church|house of|speaker|standards|restoration/i, C.justice],
];

export const departmentColour = (name) => RULES.find(([re]) => re.test(name ?? ""))?.[1] ?? C.other;

// [{ name, total, answered }], most asked first.
export function countByDepartment(rows) {
  const by = new Map();
  for (const r of rows) {
    const name = r.answering_body_name;
    if (!name) continue;
    if (!by.has(name)) by.set(name, { name, total: 0, answered: 0 });
    const d = by.get(name);
    d.total += 1;
    if (r.date_answered) d.answered += 1;
  }
  return [...by.values()].sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));
}
