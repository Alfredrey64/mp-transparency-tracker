// Which MPs a headline is about, so their picture can sit beside it on "In the news". A wrong face is far worse than no face, so this only says yes when it is nearly certain:
//   - an MP's full name; or
//   - the surname alone of a Cabinet minister or party leader, when no other of them shares it, and the word before it is not another first name; or
//   - "PM", "Chancellor", "Home Secretary" or "Foreign Secretary" standing on their own (so not "Australian PM" or "shadow chancellor").
// Who holds which post comes from the MPs table and the party leaders file, so it changes when they do. Pure, so it is tested.

const TITLE = /^((rt\.? hon\.?|dr|sir|dame|mr|mrs|ms|miss|prof|professor|rev)\.?\s+)+/i;
export const bare = (name) => String(name ?? "").replace(/\s+MP$/i, "").replace(TITLE, "").replace(/\s+/g, " ").trim();
const plain = (text) => String(text).replace(/[‘’ʼ]/g, "'").replace(/ /g, " ");
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const CABINET = /^(prime minister|chancellor of the exchequer|home secretary|foreign secretary|lord chancellor|first secretary of state|secretary of state)/i;
const POSTS = [["PM", /^prime minister/i], ["Prime Minister", /^prime minister/i], ["Chancellor", /^chancellor of the exchequer/i], ["Home Secretary", /^home secretary/i], ["Foreign Secretary", /^foreign secretary/i]];
// Words that may stand before a surname or a post without making it somebody else.
const FINE_BEFORE = new Set(["pm", "prime", "minister", "secretary", "chancellor", "mr", "mrs", "ms", "sir", "dame", "leader", "health", "home", "foreign", "defence", "education", "transport", "justice", "energy", "housing", "labour", "tory", "reform", "green", "and", "but", "as", "why", "how", "can", "will", "has", "is", "now", "then", "so", "if", "when", "after", "the", "a"]);
const OTHERS = new Set(["shadow", "former", "ex", "deputy", "vice", "first", "outgoing", "incoming"]);
// Surnames that are also ordinary words or places, never matched on their own.
const WORDS = new Set(["white", "house", "may", "hunt", "bell", "ward", "west", "young", "king", "hill", "brown", "green", "jones", "smith", "khan", "long", "law"]);

// Is the match at `at` in `text` standing on its own? `first` is the person's first name, which may come before it.
function standsAlone(text, at, first, isPost) {
  const before = text.slice(0, at).replace(/\s+$/, "");
  if (!before || /[:;,.!?'"(\-–—|]$/.test(before)) return true;
  const word = before.split(/\s+/).pop();
  const low = word.toLowerCase().replace(/'s$/, "");
  if (OTHERS.has(low)) return false;
  if (isPost) return /^(the|uk|britain's|new)$/i.test(word) || (word === low && !/(ian|ese|ish|man|ch)$/.test(low)) || FINE_BEFORE.has(low) && !/^(health|home|foreign|defence)$/.test(low);
  return word === first || FINE_BEFORE.has(low) || word[0] === word[0].toLowerCase();
}

// `people`: [{ id, name, role? }] (every MP, with the post for those who hold one). `leaders`: names of party leaders. Gives a function from a headline to the people in it.
export function matcher(people, leaders = []) {
  const led = new Set(leaders.map((n) => bare(n).toLowerCase()));
  const rows = people.map((p) => { const name = bare(p.name); return { p, name, words: name.split(" ") }; }).filter((r) => r.words.length > 1);
  const prominent = rows.filter((r) => CABINET.test(r.p.role ?? "") || led.has(r.name.toLowerCase()));
  const count = new Map();
  for (const r of prominent) count.set(r.words.at(-1).toLowerCase(), (count.get(r.words.at(-1).toLowerCase()) ?? 0) + 1);
  const bySurname = prominent.filter((r) => count.get(r.words.at(-1).toLowerCase()) === 1 && !WORDS.has(r.words.at(-1).toLowerCase()));
  const byPost = POSTS.flatMap(([word, role]) => { const r = rows.find((x) => role.test(x.p.role ?? "")); return r ? [{ word, r }] : []; });

  return (headline, limit = 3) => {
    const text = plain(headline);
    const found = new Map(); // person id -> where they first appear
    const note = (r, at) => { if (!found.has(r.p.id) || found.get(r.p.id).at > at) found.set(r.p.id, { at, p: r.p }); };
    for (const r of rows) {
      if (!text.includes(r.words.at(-1))) continue;
      const m = new RegExp(`(?<![\\p{L}-])${esc(plain(r.name))}(?![\\p{L}-])`, "u").exec(text);
      if (m) note(r, m.index);
    }
    for (const r of bySurname) {
      const m = new RegExp(`(?<![\\p{L}-])${esc(r.words.at(-1))}(?![\\p{L}-])`, "u").exec(text);
      if (m && standsAlone(text, m.index, r.words[0], false)) note(r, m.index);
    }
    for (const { word, r } of byPost) {
      const m = new RegExp(`(?<![\\p{L}-])${word}(?![\\p{L}-])`, word === "PM" ? "u" : "iu").exec(text);
      if (m && standsAlone(text, m.index, r.words[0], true)) note(r, m.index);
    }
    return [...found.values()].sort((a, b) => a.at - b.at).slice(0, limit).map((f) => f.p);
  };
}

// The Cabinet minister who runs the department that put out a government announcement, or null.
export function departmentHead(department, people) {
  const d = String(department ?? "").toLowerCase();
  const said = (re) => people.find((p) => re.test(p.role ?? "")) ?? null;
  if (/^prime minister/.test(d)) return said(/^prime minister/i);
  if (/^hm treasury/.test(d)) return said(/^chancellor of the exchequer/i);
  if (/^home office/.test(d)) return said(/^home secretary/i);
  if (/^foreign/.test(d)) return said(/^foreign secretary/i);
  if (/^ministry of justice/.test(d)) return said(/secretary of state for justice/i);
  const tidy = (s) => s.toLowerCase().replace(/&/g, " and ").replace(/[^a-z]+/g, " ").replace(/\b(and|the)\b/g, "").replace(/\s+/g, " ").trim();
  const subject = tidy(d.replace(/^(department (for|of)|ministry (of|for)|office of the secretary of state for)\s+/, "").replace(/\s+office$/, ""));
  return people.find((p) => /^secretary of state for /i.test(p.role ?? "") && tidy(p.role.replace(/^secretary of state for /i, "")) === subject) ?? null;
}
