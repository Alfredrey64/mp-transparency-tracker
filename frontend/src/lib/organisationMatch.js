// Which organisations a line from the ministers' list names. There is no guessing: only the spellings written down in data/organisationMatches.json are found, each pointing at one
// encyclopaedia article a person has read. A spelling starting "=" must be the whole line (words like "Community" or "Compass" mean something else inside a sentence), and where
// two spellings overlap the longer wins ("Labour Party Irish Society" is not the Labour Party). Also used by fetch-organisations.js at the repository root.

const plain = (s) => String(s ?? "").replace(/[’‘]/g, "'").replace(/\s+/g, " ").trim().replace(/[.,;]+$/, "").toLowerCase();
const WORD = /[\p{L}\p{N}]/u;

export function organisationsIn(line, matches) {
  const text = plain(line);
  if (!text) return [];
  const found = [];
  for (const { article, as } of matches) {
    for (const spelling of as) {
      const whole = spelling.startsWith("=");
      const want = plain(whole ? spelling.slice(1) : spelling);
      if (whole) { if (text === want) found.push({ article, start: 0, end: text.length }); continue; }
      for (let at = text.indexOf(want); at !== -1; at = text.indexOf(want, at + 1)) {
        const end = at + want.length;
        if (!WORD.test(text[at - 1] ?? "") && !WORD.test(text[end] ?? "")) found.push({ article, start: at, end });
      }
    }
  }
  found.sort((a, b) => (b.end - b.start) - (a.end - a.start) || a.start - b.start);
  const kept = [];
  for (const f of found) if (!kept.some((k) => f.start < k.end && k.start < f.end)) kept.push(f);
  return [...new Set(kept.sort((a, b) => a.start - b.start).map((k) => k.article))];
}

// The role a line opens with ("Vice President, Bible Society"), and what such a role usually is. General wording only: what this person did in it is not something the list says.
const ROLES = [
  [/^((retired|associate|affiliate|ally|honorary) )?member( and patron)?\b/i, "A member has joined it. Membership alone does not say whether they are active in it."],
  [/^(honorary |emeritus |visiting |policy |senior |honorary senior )?fellow\b/i, "A fellow is someone a college, university or professional body has admitted to its fellowship, often as an honour."],
  [/^(honorary |founding )?patron\b/i, "A patron lends their name and support to an organisation. It is usually an honorary role, not one that runs it."],
  [/^(school )?(governor|trustee)\b/i, "A trustee or governor is one of the people responsible for how an organisation is run."],
  [/^(honorary )?(vice.?)?president\b/i, "A president or vice president is a senior title, often honorary."],
  [/^(vice.?)?chair(man|woman)?\b|^executive chair\b|^deputy chair\b/i, "A chair leads a board or committee."],
  [/^(non.?executive )?director\b/i, "A director sits on an organisation's board or helps run it."],
  [/^(shareholder|sole shareholder|shareholding)\b/i, "A shareholder owns part of a company."],
  [/^ambassador\b/i, "An ambassador publicly supports and speaks for an organisation."],
  [/^(honorary )?bencher\b/i, "A bencher is a senior member of one of the Inns of Court, where barristers train."],
];
export const roleNote = (line) => ROLES.find(([re]) => re.test(String(line ?? "").trim()))?.[1] ?? null;
