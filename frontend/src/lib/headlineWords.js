// "Same story, different headlines": marks, in each outlet's headline about one story, the words most of the others also use and the words only it uses, and groups the
// outlets by where they stand. It counts words and nothing else: it says which words differ, not what an outlet meant by them. Pure and tested.
import { STANCE } from "./newsStance";

// the small words every sentence has, which say nothing about how a story is told
const SMALL = new Set("a an and are as at be been but by can could did do does for from had has have he her his how i if in into is it its just may might more most no not of off on one or our out over own say said says she so than that the their them then there these they this to up us was we were what when where which while who why will with would you your after about amid again all also any back before being both down during each few first get gets got last make makes new now only other same some still such too two under until very against cannot cant can’t wont won’t live latest".split(" "));

// one form for a word however it is written: "Fares", "fare’s" and "fare" count as the same
export const keyOf = (word) => {
  const bare = word.toLowerCase().replace(/[’']s$/, "").replace(/[^a-z0-9£%]+/g, "");
  return bare.length > 4 ? bare.replace(/s$/, "") : bare;
};
const counts = (key) => key.length > 1 && !SMALL.has(key);

// `items` are one story's headlines, one from each outlet. Returns each with its words cut into parts, and the words most of them share.
export function compareWords(items) {
  const used = new Map(); // key -> { n, word }
  for (const item of items) {
    const mine = new Map();
    for (const word of item.title.split(/\s+/)) {
      const key = keyOf(word);
      if (counts(key)) mine.set(key, word);
    }
    for (const [key, word] of mine) {
      const at = used.get(key) ?? { n: 0, word: word.replace(/^[^\p{L}\p{N}£]+|[^\p{L}\p{N}%]+$/gu, "").replace(/[’']s$/, "") };
      at.n += 1;
      used.set(key, at);
    }
  }
  const half = Math.max(2, Math.ceil(items.length / 2));
  const kind = (key) => {
    const n = counts(key) ? used.get(key)?.n ?? 0 : 0;
    return n >= half ? "shared" : n === 1 ? "only" : null;
  };
  return {
    common: [...used.values()].filter((u) => u.n >= half).sort((a, b) => b.n - a.n || a.word.localeCompare(b.word)).slice(0, 6),
    items: items.map((item) => ({ ...item, parts: item.title.split(/(\s+)/).filter(Boolean).map((text) => ({ text, kind: /^\s+$/.test(text) ? null : kind(keyOf(text)) })) })),
  };
}

// the runs of words only one headline used, as phrases: "Donald Trump" rather than "Donald" and "Trump"
export function onlyPhrases(parts) {
  const phrases = [];
  let open = [];
  const close = () => {
    const phrase = open.join(" ").replace(/^[^\p{L}\p{N}£]+|[^\p{L}\p{N}%]+$/gu, "");
    if (phrase) phrases.push(phrase);
    open = [];
  };
  for (const part of parts) {
    if (/^\s+$/.test(part.text)) continue;
    if (part.kind !== "only") { close(); continue; }
    open.push(part.text);
    if (/[,:;.!?]["’'”]?$/.test(part.text)) close(); // a stop ends a phrase
  }
  close();
  return [...new Set(phrases)];
}

// headlines that are the same word for word, whatever their punctuation, gathered together in the order they first appear
export function sameHeadlines(items) {
  const by = new Map();
  for (const item of items) {
    const key = item.title.toLowerCase().replace(/[^a-z0-9£%]+/g, " ").trim();
    by.set(key, [...(by.get(key) ?? []), item]);
  }
  return [...by.values()];
}

export const CAMPS = [
  { key: "broadcast", label: "Broadcasters", note: "Required by law to be impartial", colour: "#2F80ED" },
  { key: "lab", label: "Backed Labour in 2024", note: "Newspapers, free to take sides", colour: "#D3273E" },
  { key: "con", label: "Backed the Conservatives in 2024", note: "Newspapers, free to take sides", colour: "#1D6FB8" },
  { key: "sided", label: "Openly on a side", note: "Party, campaign and opinion sites", colour: "#C2611C" },
  { key: "other", label: "No party backed or recorded", note: "Other papers, news sites and checkers", colour: "#5A6472" },
];
const LAW = /^Ofcom/;
export function campOf(source) {
  const s = STANCE[source];
  if (!s) return "other";
  if (s.sources.some((from) => LAW.test(from.name)) && !s.flag) return "broadcast";
  if (s.party === "lab" || s.party === "con") return s.party;
  // a flag means an outlet leans, and the one the law binds is still a broadcaster
  if (source === "gbnews") return "broadcast";
  return s.flag || s.tag === "Backs independence" ? "sided" : "other";
}

// the stories that can be compared: carried by at least two outlets, the widest first
export const comparable = (stories, most = 8) => stories.filter((s) => s.items.length >= 2).sort((a, b) => b.items.length - a.items.length || b.at - a.at).slice(0, most);
