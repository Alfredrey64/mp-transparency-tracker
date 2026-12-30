// A banner design for a party that has no flag of its own on this site. These colours and patterns are chosen by the site so that each party's box can be told apart;
// they are not the parties' own branding. The same name always gets the same design, so a party that appears in the register for the first time is dressed too.
const COLOURS = ["#8E2C4A", "#1F5D78", "#5A3A8C", "#94470F", "#1E6B52", "#2E4A8F", "#7A2F6E", "#56611C"];
export const MOTIFS = ["sunburst", "chevrons", "rings", "bands", "arches", "hills", "star"];

// the larger parties without a flag are placed by hand, so that neighbours in the list do not look alike; any other party is placed by its name
const BY_HAND = {
  "Your Party": ["#8E2C4A", "sunburst"],
  "Restore Britain": ["#1F3A6E", "chevrons"],
  "Open Party": ["#1E6B52", "rings"],
};

const hash = (text) => [...text].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);

// `own` is a colour already held for the party, which is kept
export function partyEmblem(name, own) {
  const h = hash(name);
  const placed = BY_HAND[name];
  return { colour: own ?? placed?.[0] ?? COLOURS[h % COLOURS.length], motif: placed?.[1] ?? MOTIFS[Math.floor(h / 8) % MOTIFS.length] };
}
