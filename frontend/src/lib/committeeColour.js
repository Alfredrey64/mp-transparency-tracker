// A colour for what a committee looks into, so its reports are easy to tell apart at a glance. The first group whose words match the committee's name wins; the picture
// from committeeIcon.jsx is always shown with it, so the colour is never the only thing that says which subject it is.
import { SUBJECT_COLOUR as C } from "./subjectColours.js";

const COLOUR_BY_WORD = [
  [/treasury|financial|finance bill|economic affairs|estimate|public accounts|audit committee|business|industry|trade/i, C.economy],
  [/health|autism|vaccin|public services/i, C.health],
  [/(?<!built )environment|climate|energy|food and rural|farming|agriculture/i, C.environment],
  [/transport|housing|communities|local government|built environment|planning/i, C.transport],
  [/defence|national security|arms export|foreign|international|european/i, C.defence],
  [/justice|home affairs|human rights|domestic abuse|constitution|public administration|standards|privileges/i, C.justice],
  [/education|numeracy|social mobility|work and pensions|women|equalities|culture|media|sport|digital|communications|science|technology/i, C.learning],
  [/northern ireland|scottish|welsh|scotland|wales/i, C.nations],
];

export function committeeColour(name) {
  return COLOUR_BY_WORD.find(([re]) => re.test(name ?? ""))?.[1] ?? C.other;
}

// The same groups, with the words used to head them where committees are listed by subject.
const SUBJECTS = [
  ["economy", "Money and business"], ["health", "Health and public services"], ["environment", "Environment, energy and farming"], ["transport", "Transport, housing and communities"],
  ["defence", "Defence and foreign affairs"], ["justice", "Justice and home affairs"], ["learning", "Education, work, culture and technology"], ["nations", "Scotland, Wales and Northern Ireland"],
  ["other", "Other committees"],
];

export function committeesBySubject(committees) {
  return SUBJECTS.map(([key, label]) => ({ key, label, colour: C[key], items: committees.filter((c) => committeeColour(c.name) === C[key]) })).filter((g) => g.items.length);
}
