// "Same story, different headlines": picks out the stories where outlets plainly chose different words, and marks those words. Two kinds are marked, both from fixed lists
// applied to every outlet alike: words that carry a judgement or a feeling ("fury", "gift"), and different words for one thing ("strike", "bombing"). It does not say what
// an outlet meant. Pure and tested.
import { STANCE } from "./newsStance";
import { devicesIn, quoted } from "./headlineDevices";

// the small words every sentence has, which say nothing about how a story is told
const SMALL = new Set("a an and are as at be been but by can could did do does for from had has have he her his how i if in into is it its just may might more most no not of off on one or our out over own say said says she so than that the their them then there these they this to up us was we were what when where which while who why will with would you your after about amid again all also any back before being both down during each few first get gets got last make makes new now only other same some still such too two under until very against cannot cant can’t wont won’t live latest".split(" "));

// one form for a word however it is written: "Fares", "fare’s" and "fare" count as the same
export const keyOf = (word) => {
  const bare = word.toLowerCase().replace(/[’']s$/, "").replace(/[^a-z0-9£%]+/g, "");
  return bare.length > 4 ? bare.replace(/s$/, "") : bare;
};
const counts = (key) => key.length > 1 && !SMALL.has(key);

// Different words for one thing. A story shows a choice when its headlines use two different ones.
export const FAMILIES = [
  ["The action", "strike strikes attack attacks bombing bombings bomb bombs bombed airstrike airstrikes raid raids blitz assault bombardment"],
  ["The people in prison", "criminal prisoner offender inmate lag lags convict thug"],
  ["The people arriving", "migrant refugee illegals arrivals asylum"],
  ["Going up", "rise rises rising surge surged soar soared soaring jump jumped hike spike rocket climb increase"],
  ["Going down", "fall falls drop plunge plunged slump slumped crash tumble dive sink"],
  ["Finding fault", "criticise criticises criticised slam slams slammed blast blasts blasted condemn condemns condemned savage savages savaged lambast rebuke rips ripped"],
  ["How it was said", "claim claims claimed admit admits admitted insist insists warn warns warned reveals revealed confirm confirms suggests declares"],
  ["What is planned", "plan plans pledge promise proposal scheme vow vows"],
  ["A change of mind", "u-turn climbdown reversal retreat backdown"],
  ["A cut", "cut cuts slash slashed axe axed scrap scrapped ditch ditched"],
  ["The disagreement", "row rows clash feud storm fury outrage backlash uproar"],
].map(([about, words]) => ({ about, keys: new Set(words.split(" ").map(keyOf)) }));

// Words that carry a judgement or a feeling, whoever uses them.
const LOADED = new Set(("slam slams slammed blast blasts blasted fury furious outrage outraged chaos chaotic crisis betray betrayal betrayed surrender surrendered humiliation humiliating humiliated bombshell shock shocking shocked storm row backlash snub snubbed meltdown mocked savage savaged axed slashed soar soared soaring surge surged plunge plunged crackdown loophole scandal disaster disastrous fiasco shame shameful madness panic fears threat threatens brutal thugs flood swamped invasion grab blitz gift lets rips ripped vile sick insane ludicrous farce shambles shambolic mayhem turmoil bloodbath nightmare horror sparks erupts explodes reckless disgrace disgraceful sneak sneaky caves caved ditched dumps desperate dire apocalypse fails failing failed rage raging heartless cruel callous bonkers whopping staggering secret secretly u-turn climbdown runaway revolt exodus weak branded nonsense rubbishes lottery "
  + "fuming hammered savaging sensational stunning astonishing outrageous disgusting sickening horrific horrifying terrifying alarming grim bleak hypocrisy hypocrite liar lies lying cover-up scam sham stitch-up rip-off fleeced giveaway bonanza freebie splurge squander squandered flop squirm scramble scrambles begs bows kowtow sell-out traitor menace plague scourge witch-hunt purge gagging silenced muzzle coward cowardly spineless smear sleaze cronyism stinks shameless withering astronomical farcical").split(" ").map(keyOf));

const familyOf = (key) => FAMILIES.findIndex((f) => f.keys.has(key));
const clean = (word) => word.replace(/^[^\p{L}\p{N}£]+|[^\p{L}\p{N}%]+$/gu, "").replace(/[’']s$/, "");
const wordsOf = (title) => title.split(/\s+/).map((word) => ({ word: clean(word), key: keyOf(word) })).filter((w) => w.key);
const contentKeys = (title) => new Set(wordsOf(title).filter((w) => counts(w.key)).map((w) => (familyOf(w.key) >= 0 ? `~${familyOf(w.key)}` : w.key)));

// Keeps in each story only the headlines that are clearly about one event. A word found all over the day's headlines (the Prime Minister's name) says little, so it is not
// counted; the two closest headlines start the story and another joins only if it is close to them too.
export function sameEvent(stories) {
  const all = stories.flatMap((s) => s.items);
  const sets = new Map(all.map((i) => [i, contentKeys(i.title)]));
  const seen = new Map();
  for (const set of sets.values()) for (const k of set) seen.set(k, (seen.get(k) ?? 0) + 1);
  const common = Math.max(6, Math.round(all.length * 0.07));
  const rare = (i) => [...sets.get(i)].filter((k) => k.startsWith("~") || seen.get(k) <= common);
  const match = (a, b) => {
    const x = rare(a), y = new Set(rare(b));
    const shared = x.filter((k) => y.has(k)).length;
    return { shared, close: shared / (x.length + y.size - shared || 1) };
  };
  return stories.map((story) => {
    let core = [], best = 0;
    story.items.forEach((a, n) => story.items.slice(n + 1).forEach((b) => {
      const m = match(a, b);
      if (m.shared >= 2 && m.close >= 0.15 && m.close > best) { core = [a, b]; best = m.close; }
    }));
    if (!core.length) return { ...story, items: [] };
    for (const item of story.items) {
      if (core.includes(item)) continue;
      const each = core.map((c) => match(item, c));
      const mean = each.reduce((n, m) => n + m.close, 0) / each.length;
      if (mean >= 0.14 && each.filter((m) => m.shared >= 2).length * 2 >= each.length) core.push(item);
    }
    return { ...story, items: story.items.filter((i) => core.includes(i)) };
  }).filter((s) => s.items.length >= 2);
}

// How strongly a headline is worded, counted from what was found in it. It says nothing about whether the story is true or what was meant.
export const TONES = ["Plainly worded", "Some colour", "Strongly worded"];
const STRONG = new Set(["fight", "picture", "shout", "label"]);
export function toneOf(ownWords, devices) {
  const points = ownWords.length * 2 + devices.reduce((n, d) => n + (STRONG.has(d.key) ? 2 : 1), 0);
  return points === 0 ? 0 : points <= 2 ? 1 : 2;
}

// `items` are one story's headlines, one from each outlet. Returns the words most of them share, the places where they used different words for one thing, and each
// headline cut into parts: "loaded" for a word with a judgement in it, "swap" for one side of such a difference.
export function compareWords(items) {
  const used = new Map(); // key -> { n, word }
  const families = new Map(); // family -> key -> { word, sources }
  for (const item of items) {
    const mine = new Map(wordsOf(item.title).filter((w) => counts(w.key)).map((w) => [w.key, w.word]));
    for (const [key, word] of mine) {
      const at = used.get(key) ?? { n: 0, word };
      at.n += 1;
      used.set(key, at);
      const f = familyOf(key);
      if (f < 0) continue;
      const by = families.get(f) ?? new Map();
      const use = by.get(key) ?? { word: word.toLowerCase(), sources: [] };
      use.sources.push(item.source);
      by.set(key, use);
      families.set(f, by);
    }
  }
  // "strike" and "strikes" are one choice, so words are told apart by their stem
  const stem = (word) => word.replace(/(ings?|ed|es|s)$/, "").replace(/e$/, "");
  const swaps = [...families].map(([f, by]) => {
    const merged = new Map();
    for (const use of by.values()) {
      const at = merged.get(stem(use.word)) ?? { word: use.word, sources: [] };
      at.sources = [...new Set([...at.sources, ...use.sources])];
      merged.set(stem(use.word), at);
    }
    return { family: f, about: FAMILIES[f].about, uses: [...merged.values()] };
  }).filter((s) => s.uses.some((a) => s.uses.some((b) => a.sources.some((x) => !b.sources.includes(x)) && b.sources.some((x) => !a.sources.includes(x)))));
  const swapped = new Set(swaps.map((s) => s.family));
  const half = Math.max(2, Math.ceil(items.length / 2));
  const kind = (key) => {
    if (LOADED.has(key)) return "loaded";
    if (swapped.has(familyOf(key))) return "swap";
    return counts(key) && (used.get(key)?.n ?? 0) >= half ? "shared" : null;
  };
  return {
    common: [...used.entries()].filter(([key, u]) => u.n >= half && !LOADED.has(key)).map(([, u]) => u).sort((a, b) => b.n - a.n || a.word.localeCompare(b.word)).slice(0, 6),
    swaps,
    items: items.map((item) => {
      const devices = devicesIn(item.title);
      // a question mark on its own needs no highlight; its chip says it
      const ranges = devices.flatMap((d) => (d.key === "question" ? [] : d.ranges));
      let from = 0;
      // a loaded word inside quotation marks is someone else's, which the outlet chose to repeat
      const spoken = quoted(item.title);
      const heard = new Set();
      const parts = item.title.split(/(\s+)/).filter(Boolean).map((text) => {
        const start = from;
        from += text.length;
        if (/^\s+$/.test(text)) return { text, kind: null };
        const own = kind(keyOf(text));
        const inQuotes = own === "loaded" && spoken.some(([a, b]) => start < b && from > a);
        if (inQuotes) heard.add(clean(text).toLowerCase());
        const flagged = ranges.some(([a, b]) => start < b && from > a);
        return { text, kind: own === "loaded" || own === "swap" ? own : flagged ? "device" : own };
      });
      const loaded = [...new Set(parts.filter((p) => p.kind === "loaded").map((p) => clean(p.text).toLowerCase()))];
      return { ...item, parts, devices, loaded, ownWords: loaded.filter((word) => !heard.has(word)), quotedWords: [...heard], tone: toneOf(loaded.filter((word) => !heard.has(word)), devices) };
    }),
  };
}

// How plainly a story shows a choice of words: different words for one thing count most, then loaded words that not every outlet used. Nought means there is nothing to show.
export function choiceScore(items) {
  const { swaps, items: read } = compareWords(items);
  const uses = new Map();
  const chosen = read.map((i) => [...new Set([...i.loaded, ...i.devices.filter((d) => d.key === "fight" || d.key === "label" || d.key === "disputed").flatMap((d) => d.found)])]);
  for (const words of chosen) for (const w of words) uses.set(w, (uses.get(w) ?? 0) + 1);
  return swaps.length * 2 + chosen.filter((words) => words.some((w) => uses.get(w) < read.length)).length;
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

// the stories worth comparing: clearly one event, with a visible difference in wording; the plainest difference first
export const comparable = (stories, most = 8) => sameEvent(stories).filter((s) => choiceScore(s.items) > 0).sort((a, b) => choiceScore(b.items) - choiceScore(a.items) || b.items.length - a.items.length || b.at - a.at).slice(0, most);
