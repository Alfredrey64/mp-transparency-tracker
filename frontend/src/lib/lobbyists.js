// This register itself doesn't say what a firm lobbies about or for whom
// — only that they're registered at all (see the intro paragraph below).
// Rather than guess at a specific focus for all 257 firms, many of which
// are small or boutique consultancies with no public track record this
// site can verify, this only tags the subset whose general practice area
// is genuinely, confidently public knowledge — a broad category (the kind
// of thing the firm's own website states), never a specific client or
// issue. The great majority of firms are deliberately left untagged
// rather than assigned a guessed specialism.
export const LOBBYIST_FOCUS = {
  "APCO Worldwide Ltd": "Global public affairs & corporate communications",
  "Brunswick Group Advisory Ltd": "Financial & corporate communications",
  "Cavendish Consulting Limited": "General public affairs",
  "Charlotte Street Partners Limited": "Scotland-focused public affairs",
  "Chelgate Limited": "Corporate & public affairs",
  "Cicero Consulting Limited": "Financial & corporate public affairs",
  "CMS Cameron McKenna Nabarro Olswang LLP": "Law firm, regulatory & public policy",
  "Cooley (UK) LLP": "Law firm, technology & life sciences",
  "Covington & Burling LLP": "Law firm, regulatory & international trade",
  "Daniel J Edelman Limited": "Global PR & communications",
  "Deloitte LLP": "Big Four, tax, audit & policy advisory",
  "DLA Piper UK LLP": "Law firm, regulatory & public policy",
  "Ernst & Young LLP (EY)": "Big Four, tax, audit & policy advisory",
  "FGS Global (UK) Limited": "Financial & corporate communications",
  "Fleishman-Hillard Group Limited": "Global PR & public affairs",
  "Fragomen LLP": "Immigration law & policy",
  "FTI Consulting LLP": "Business advisory & strategic communications",
  "Grayling Communications Limited": "Global PR & public affairs",
  "Hanbury Strategy and Communications Limited": "General public affairs & polling",
  "Hanover Communications International Limited": "Corporate & public affairs",
  "Headland Consultancy Limited": "Financial & corporate communications",
  "Hume Brophy Communications (UK) Ltd": "EU & UK public affairs",
  "Incisive Health Ltd": "Health & life sciences policy",
  "Independent Automotive Aftermarket Federation": "Automotive aftermarket trade body",
  "iNHouse Communications Limited": "Health & life sciences PR",
  "KPMG LLP": "Big Four, tax, audit & policy advisory",
  "Kreab Limited": "Financial & corporate communications",
  "Lexington Communications Limited": "Financial & corporate communications",
  "MAP Patient Access Limited": "Pharmaceutical patient-access policy",
  "MHP Communications": "Corporate & public affairs",
  "Milltown Partners GBR Limited": "Technology & reputation advisory",
  "Mishcon de Reya LLP": "Law firm, regulatory & public policy",
  "Norton Rose Fulbright LLP": "Law firm, regulatory & public policy",
  "Pinsent Masons LLP": "Law firm, regulatory & public policy",
  "Policy Connect Limited": "Cross-party policy & research forum",
  "Portland PR Limited": "Corporate & public affairs",
  "Powerscourt Limited": "Financial & corporate communications",
  "PricewaterhouseCoopers LLP (PWC)": "Big Four, tax, audit & policy advisory",
  "Public First Limited": "Polling & public affairs",
  "Red Flag Consulting Limited": "Corporate & reputation advisory",
  "SEC Newgate UK Limited": "Corporate & public affairs",
  "Shoosmiths LLP": "Law firm, regulatory & public policy",
  "SME4Labour Limited": "Small-business advocacy (Labour-affiliated)",
  "Tavistock Communications Limited": "Financial & corporate communications",
  "Teneo Strategy Limited": "Corporate advisory & communications",
  "The Green Alliance Trust": "Environmental policy",
  "WPP Brands (UK) Limited": "Marketing, advertising & communications group",
};


// The sort of organisation, read off the practice area above, so a firm cannot be filed differently from what its own line says. A firm with no line is "not stated".
export const KINDS = [
  { id: "affairs", label: "Public affairs", colour: "#2F6FB0", test: /public affairs/i },
  { id: "comms", label: "Communications and PR", colour: "#B4466A", test: /communications|\bPR\b/i },
  { id: "law", label: "Law firms", colour: "#6E4B9E", test: /law/i },
  { id: "advisory", label: "Accountancy and advisory", colour: "#9C6B30", test: /big four|advisory/i },
  { id: "health", label: "Health and medicines", colour: "#0F7C8C", test: /health|pharmaceutical/i },
  { id: "body", label: "Trade bodies and forums", colour: "#2C7A5B", test: /trade body|forum|advocacy|environmental policy/i },
];
export const UNSTATED = { id: "unstated", label: "Area not stated", colour: "#6B7385" };

// The order the tests are tried in: the narrower sorts first, so "Health & life sciences PR" is health and "Law firm, ... public policy" is law.
const ORDER = ["law", "body", "health", "advisory", "affairs", "comms"];
export function kindOf(name) {
  const focus = LOBBYIST_FOCUS[name];
  if (!focus) return UNSTATED;
  for (const id of ORDER) {
    const kind = KINDS.find((k) => k.id === id);
    if (kind.test.test(focus)) return kind;
  }
  return UNSTATED;
}

// Each firm's own site icon, saved on this site (fetched 29 December 2026). A firm whose site refused the request, or offered nothing sharp enough, keeps its initials.
const LOGOS = {
  "APCO Worldwide Ltd": "apco",
  "Cavendish Consulting Limited": "cavendish",
  "Cooley (UK) LLP": "cooley",
  "Covington & Burling LLP": "covington",
  "Deloitte LLP": "deloitte",
  "Fragomen LLP": "fragomen",
  "Grayling Communications Limited": "grayling",
  "The Green Alliance Trust": "green-alliance",
  "Hanover Communications International Limited": "hanover",
  "Independent Automotive Aftermarket Federation": "iaaf",
  "Kreab Limited": "kreab",
  "Lexington Communications Limited": "lexington",
  "MHP Communications": "mhp",
  "Milltown Partners GBR Limited": "milltown",
  "Mishcon de Reya LLP": "mishcon",
  "Pinsent Masons LLP": "pinsent",
  "Policy Connect Limited": "policy-connect",
  "Portland PR Limited": "portland",
  "Public First Limited": "public-first",
  "SEC Newgate UK Limited": "sec-newgate",
  "Teneo Strategy Limited": "teneo",
  "WPP Brands (UK) Limited": "wpp",
};
export const logoOf = (name) => (LOGOS[name] ? `/firms/${LOGOS[name]}.webp` : null);
export const LOGO_FILES = Object.values(LOGOS);

// The two characters on a firm's tile when this site holds no logo: its figures if the name opens with them, otherwise the initials of its first two real words.
export function initialsOf(name) {
  const words = name.replace(/[^A-Za-z0-9 ]/g, " ").split(/\s+/).filter((w) => w && !/^(ltd|limited|llp|plc|uk|the|and)$/i.test(w));
  if (!words.length) return name.slice(0, 2).toUpperCase();
  if (/^\d/.test(words[0]) || words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

// Firms whose area is known come first, grouped in the order of the filter buttons, so the colours and marks read as categories. The rest follow as the register lists them.
export function bySort(firms, known) {
  const place = (f) => (known(f) ? KINDS.findIndex((k) => k.id === kindOf(f.name).id) : KINDS.length);
  return [...firms].sort((a, b) => place(a) - place(b));
}
