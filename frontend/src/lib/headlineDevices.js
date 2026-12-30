// Ways a headline can steer a reader, beyond single loaded words. Each is found by a fixed pattern, applied to every outlet alike, and each is described by what it can
// do, never by what an outlet meant. Pure and tested.

// stretches of the headline inside quotation marks, as [start, end] of the words between them; an apostrophe inside a word is not a quotation mark
export function quoted(title) {
  const found = [];
  const re = /(^|[\s([–—:-])(?:‘|'|“|")(\S(?:.*?\S)??)(?:’|'|”|")(?=$|[\s,.:;!?)\]–—-])/g;
  for (const m of title.matchAll(re)) found.push([m.index + m[1].length + 1, m.index + m[1].length + 1 + m[2].length]);
  return found;
}

const matches = (title, ...res) => res.flatMap((re) => [...title.matchAll(re)].map((m) => [m.index, m.index + m[0].length]));
const inside = (ranges) => ([from, to]) => ranges.some(([a, b]) => from >= a && to <= b);

// Where a term is disputed, both sides are given, each with a page that says so. Checked 30 December 2026.
const DISPUTE = [
  { name: "Immigration Act 1971, section 24", href: "https://www.legislation.gov.uk/ukpga/1971/77/section/24" },
  { name: "The Migration Observatory at Oxford", href: "https://migrationobservatory.ox.ac.uk/resources/briefings/irregular-migration-in-the-uk/" },
];

export const DEVICES = [
  { key: "disputed", name: "Disputed term", sources: DISPUTE,
    means: "“Illegal migrant”: entering without permission is an offence, and the law says “illegal entry”. The Migration Observatory at Oxford says “unauthorised” instead, having found that readers see it as clearer and more impartial than “illegal”.",
    find: (t) => matches(t, /\billegal (?:migrants?|immigrants?)\b/gi) },
  { key: "verb", name: "A verb that judges", means: "“Admits” suggests something was hidden, “claims” casts doubt and “insists” suggests pushback. “Says” does none of these.",
    find: (t) => matches(t, /(?<!\b(?:benefits?|credit|insurance|asylum|compensation|expenses?|damages|pension|sickness|disability|welfare|PIP|their|the|false|new|fraud) )\bclaim(?:s|ed)\b(?! (?:lives|the lives|victims))/gi, /\b(?:admit(?:s|ted)?|confess(?:es|ed)?|insist(?:s|ed)?|boast(?:s|ed)?|brag(?:s|ged)?|revealed|exposed|bleat(?:s|ed)?|whinges?|whines?)\b/gi) },
  { key: "everyone", name: "Speaks for everyone", means: "Says the whole country did or thinks something, which may come from a handful of people.",
    find: (t) => matches(t, /\b(?:Brits|Britons|the nation)\b/gi).filter((r) => !inside(quoted(t))(r)) },
  { key: "fight", name: "Fighting talk", means: "The language of war or a brawl, used for an argument.",
    find: (t) => matches(t, /\b(?:civil war|war on|war of words|declares? war|battles?|showdown|ambush(?:es|ed)?|lash(?:es|ed)? out|hits? back|fires? back|hammer blow|blow to|under fire|takes? aim|tears? into|locks? horns|on the warpath)\b/gi) },
  { key: "picture", name: "Picture language", means: "A vivid image that colours how serious or foolish something seems.",
    find: (t) => matches(t, /\b(?:sets? fire to|black hole|(?:ticking )?time bomb|tidal wave|avalanche|floodgates|gravy train|money pit|lifeline|body blow|powder keg|house of cards|car crash|train wreck|on a knife[- ]edge|laid bare)\b/gi) },
  { key: "shout", name: "Capitals for emphasis", means: "A word put in capitals so that it is read loudest.",
    // only ordinary words, so that names such as NHS or NATO are left alone
    find: (t) => matches(t, /(?<![A-Za-z])(?:YOU|YOUR|NOW|NOT|NEVER|EVERY|ALL|ANY|MASSIVE|HUGE|SECRET|FURY|EXPOSED|REVEALED|BANNED|FREE|WILL|MUST|STOP|EXACTLY|ONLY|EVEN|STILL|AGAIN|WORST|ENTIRE|DECADES?|YEARS?|MILLION|BILLION)(?![A-Za-z])/g) },
  { key: "label", name: "A label for people", means: "Puts people in a box before you hear what they did.",
    find: (t) => matches(t, /\b(?:woke|lefty|lefties|far[- ]right|far[- ]left|hard[- ]left|hard[- ]right|extremists?|(?:eco[- ])?zealots?|mob|yobs?|elites?|fat cats?|cronies|illegals|benefit cheats?|nimbys?|luvvies)\b/gi) },
  { key: "voices", name: "Unnamed voices", means: "Says that people think something without saying who.",
    find: (t) => matches(t, /\b(?:critics|some say|insiders?|sources (?:say|claim)|experts (?:say|warn|fear)|campaigners (?:say|warn|claim|fear)|fears? (?:grow|mount)|it(?: is|’s|'s) feared)\b/gi) },
  { key: "maybe", name: "Might, not has", means: "A possibility or a forecast, which can read like a fact.",
    // "may" only in small letters, so the month and the surname are left alone
    find: (t) => matches(t, /\b(?:could|might|set to|poised to|expected to|reportedly|allegedly|on course to|on the brink)\b/gi, /\bmay\b/g) },
  { key: "you", name: "Speaks to you", means: "Makes the story about the reader, or draws a side called us.",
    // words someone is quoted as saying are theirs, not the outlet's
    find: (t) => matches(t, /\b(?:you|your|we|our|taxpayers|hard[- ]?working (?:families|people|Brits))\b/gi).filter((r) => !inside(quoted(t))(r)) },
  { key: "size", name: "Turned up loud", means: "Makes something sound bigger or more dramatic than the plain figure would.",
    find: (t) => matches(t, /\b(?:huge|massive|biggest|historic|unprecedented|sky[- ]high|skyrocket(?:s|ing|ed)?|never before)\b/gi) },
  { key: "quote", name: "Word in quotes", means: "Holds a word at arm’s length, or puts a strong word in someone else’s mouth.",
    find: (t) => quoted(t).filter(([a, b]) => t.slice(a, b).trim().split(/\s+/).length <= 3) },
  { key: "question", name: "Asks rather than says", means: "A question can plant an idea without saying it is true.",
    find: (t) => matches(t, /\?(?=[’'”"]?\s*$)/g) },
  { key: "sound", name: "Repeated sounds", means: "Words that start alike stick in the memory.",
    // three words running that start with one sound, at least two of them ordinary words, so a person's full name is not counted
    find: (t) => matches(t, /\b([b-df-hj-np-tv-z])[\p{L}’'-]{2,}\s+\1[\p{L}’'-]{2,}\s+\1[\p{L}’'-]{2,}/giu).filter(([a, b]) => {
      const words = t.slice(a, b).split(/\s+/);
      // "ch", "sh", "th", "ph" and "wh" are sounds of their own: "Channel crossings crackdown" is not three alike
      return new Set(words.map((w) => /^(ch|sh|th|ph|wh|kn|wr)/i.exec(w)?.[1].toLowerCase() ?? w[0].toLowerCase())).size === 1 && words.filter((w) => w[0] === w[0].toLowerCase()).length >= 2;
    }) },
];

// every device in one headline, with the words it was found in and where they sit
export const devicesIn = (title) => DEVICES.map((d) => ({ key: d.key, name: d.name, means: d.means, sources: d.sources, ranges: d.find(title) }))
  .filter((d) => d.ranges.length)
  .map((d) => ({ ...d, found: [...new Set(d.ranges.map(([a, b]) => title.slice(a, b).toLowerCase()).filter((w) => w !== "?"))] }));
