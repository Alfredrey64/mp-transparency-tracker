// Which picture stands for a name in the money lists: an organisation's or party's own mark, a government's flag, or a person's photo. A name is only placed here after the
// picture was checked against the body or person it shows. Anything else gets no picture, and the page shows initials: a blank is better than a wrong face.
// The files are in public/donors/ and public/flags/; lib/donorMarks.js holds the longer list of names matched to their own websites. Organisation marks are each body's own website icon, or the logo file on Wikimedia Commons.
import { donorKey } from "./donorIdentity";
import { domainFor, logoFor } from "./companyLogos";
import { companyKey } from "./holdingsView";
import { DONOR_MARKS } from "./donorMarks";

const logo = (file, credit) => ({ kind: "logo", src: `/donors/${file.includes(".") ? file : `${file}.png`}`, ...(credit ? { credit } : {}) });

// Parties as the registers write them. Order matters: the longer names that contain "Labour" come first.
const PARTIES = [
  [/^co-?operative party/i, logo("p-coop")],
  [/social democratic (and|&) labour|^sdlp\b/i, logo("p-sdlp", "Logo: Wikimedia Commons, CC BY-SA 4.0")],
  [/^(the )?labour party/i, logo("p-labour")],
  [/^conservative/i, logo("p-conservative")],
  [/^reform uk/i, logo("p-reform")],
  [/^liberal democrat/i, logo("p-libdem")],
  [/^green party/i, logo("p-green")],
  [/^scottish national party|^snp\b/i, logo("p-snp")],
  [/^plaid cymru/i, logo("p-plaid")],
  [/^sinn f[eé]in/i, logo("p-sinnfein")],
  [/^alliance( -|$| party of northern)/i, logo("p-alliance")],
  [/^ulster unionist/i, logo("p-uup")],
  [/^traditional unionist/i, logo("p-tuv")],
  [/^restore britain/i, logo("p-restore")],
  [/^(the )?reclaim party/i, logo("p-reclaim")],
  [/^uk independence party|^ukip\b/i, logo("p-ukip")],
  // a party's own group on a council, as Electoral Commission entries name it
  [/\b(liberal democrat|lib dem)s?( council)? group$/i, logo("p-libdem")],
  [/\blabour( council)? group$/i, logo("p-labour")],
  [/\bconservative( council)? group$/i, logo("p-conservative")],
];

const ORGANISATIONS = [
  [/\(usdaw\)|^usdaw\b|union of shop, distributive/i, logo("usdaw")],
  [/^gmb\b/i, logo("gmb")],
  [/^community( union|$)/i, logo("community")],
  [/^tssa\b|transport salaried staffs/i, logo("tssa")],
  [/fire brigades'? union|^fbu\b/i, logo("fbu")],
  [/^(the )?co-?operative group/i, logo("coop-group")],
  [/^central england co-?op/i, logo("central-coop")],
  [/^east of england co-?op/i, logo("east-coop")],
  [/^scotmid\b|^scottish midland co-?op/i, logo("scotmid")],
  [/big local trust/i, logo("localtrust")],
  [/^j\.? ?c\.? ?bamford|^jcb\b/i, logo("jcb")],
  [/^unison\b/i, logo("unison.svg")],
  [/^nasuwt\b/i, logo("nasuwt")],
  [/joseph rowntree reform trust/i, logo("jrrt")],
  [/^best for britain/i, logo("bestforbritain")],
  [/coalition for global prosperity/i, logo("cgp.webp")],
  [/^(the )?electoral commission/i, logo("electoral-commission")],
  // Public money paid out by Parliament, in English or Welsh: a drawn building, not Parliament's protected emblem.
  [/^(the )?house of (commons|lords)\b|ty'?r cyffredin/i, logo("public-funds.svg")],
  [/^faith in public/i, logo("faithinpublic")],
  [/^conservative friends of israel/i, logo("cfi")],
  // unions
  [/^public and commercial services union/i, logo("pcs")],
  [/^(national union of )?rail,? maritime (and|&) transport|^rmt\b/i, logo("rmt")],
  [/^bakers,? food (and|&) allied workers/i, logo("bfawu")],
  [/^national union of journalists/i, logo("nuj")],
  [/^(the )?prison officers'? association/i, logo("poa")],
  [/^social workers union/i, logo("swu")],
  // sport and the arts
  [/^(the )?(f\.?a\.? )?premier league/i, logo("premier-league")],
  [/^(the )?jockey club/i, logo("jockey-club")],
  [/^(the )?professional darts corporation/i, logo("pdc", "Logo: Wikimedia Commons, CC BY-SA 4.0")],
  [/^tottenham hotspur/i, logo("tottenham")],
  [/^manchester united/i, logo("man-utd")],
  [/^glastonbury festival/i, logo("glastonbury")],
  // companies
  [/^persimmon\b/i, logo("persimmon")],
  [/^ecotricity/i, logo("ecotricity")],
  [/^randox\b/i, logo("randox")],
  [/^jaguar land rover/i, logo("jlr")],
  [/^tratos\b/i, logo("tratos")],
  [/^excool\b/i, logo("excool")],
  [/^aviramp\b/i, logo("aviramp")],
  [/^agratas\b/i, logo("agratas")],
  [/^attestor\b/i, logo("attestor")],
  [/^signum global/i, logo("signum")],
  [/^airbus\b/i, { kind: "logo", src: "/logos/airbus-com.png" }],
  [/^(national westminster|natwest)\b/i, { kind: "logo", src: "/logos/natwestgroup-com.png" }],
];

// A government, an embassy or a ministry: its country's flag.
const COUNTRIES = [
  [/united arab emirates|abu dhabi/i, "ae.svg"], [/qatar/i, "qa.svg"], [/saudi/i, "sa.png"], [/taiwan|republic of china/i, "tw.svg"], [/bahrain/i, "bh.svg"], [/mauritius/i, "mu.svg"],
  [/gibraltar/i, "gi.svg"], [/ital(y|ian)/i, "it.svg"], [/jordan/i, "jo.svg"], [/jersey/i, "je.png"], [/finland/i, "fi.svg"], [/cayman/i, "ky.png"], [/guyana/i, "gy.svg"],
  [/isle of man/i, "im.svg"], [/falkland/i, "fk.png"], [/san marino/i, "sm.png"], [/german/i, "de.svg"], [/thai/i, "th.svg"], [/switzerland|swiss/i, "ch.svg"], [/israel/i, "il.svg"],
  [/bangladesh/i, "bd.svg"], [/somaliland/i, "so.svg"], [/fran(ce|ch)|french/i, "fr.svg"], [/japan/i, "jp.svg"], [/\bindia\b|republic of india/i, "in.svg"], [/people's republic of china/i, "cn.svg"],
  [/azerbaijan/i, "az.svg"], [/kuwait/i, "kw.svg"], [/\boman\b/i, "om.png"], [/morocco/i, "ma.svg"], [/turk(ey|iye|ish)|türk/i, "tr.svg"], [/ukrain/i, "ua.svg"], [/maldives/i, "mv.svg"],
  [/united states|\bu\.?s\.? embassy/i, "us.svg"], [/somalia\b/i, null],
];
const GOVERNMENT = /\b(government|embassy|ministry|high commission|consulate|republic of|kingdom of|state of|foreign office)\b/i;
// A university or charity with "government" in its name is not a government.
const NOT_GOVERNMENT = /university|school of|institute|foundation|limited|\bltd\b/i;

// People, by the name the register uses. A member of either House is drawn with Parliament's portrait; anyone else only with a freely licensed photograph, credited.
const PEOPLE = new Map(Object.entries({
  "Ben Delo": { kind: "photo", src: "/donors/ben-delo.jpg", credit: "Photo: Anne Schwarz Photography, CC BY-SA 4.0, via Wikimedia Commons, cropped" },
  "Mark E Petterson": { kind: "photo", src: "/donors/mark-petterson.webp", credit: "Photo: FergusU, CC BY-SA 4.0, via Wikimedia Commons, cropped" },
  "Lord David Sainsbury": { kind: "photo", src: "/donors/david-sainsbury.jpg", credit: "Photo: Policy Exchange, CC BY 2.0, via Wikimedia Commons, cropped" },
  "Mr Graham Kirkham": { kind: "photo", src: "/donors/graham-kirkham.jpg", credit: "Photo: Sagaciousphil, CC BY-SA 3.0, via Wikimedia Commons, cropped" },
  "Michael Ashcroft": { kind: "photo", src: "/donors/michael-ashcroft.jpg", credit: "Photo: Policy Exchange, CC BY 2.0, via Wikimedia Commons, cropped" },
  "Lord John Nash": { kind: "photo", src: "/donors/john-nash.jpg", credit: "Photo: UK Government, OGL 3, via Wikimedia Commons, cropped" },
  "Philip Charles Harris": { kind: "photo", src: "/donors/philip-charles-harris.jpg", credit: "Photo: Roger Harris, CC BY 3.0, via Wikimedia Commons, cropped" },
  "Ewan Kirk": { kind: "photo", src: "/donors/ewan-kirk.jpg", credit: "Photo: Oz Koca, CC BY-SA 4.0, via Wikimedia Commons, cropped" },
  "Lord Fink": { kind: "photo", src: "/donors/fink.jpg", credit: "Photo: House of Lords, CC BY 3.0, via Wikimedia Commons, cropped" },
  "Lord Michael Farmer": { kind: "photo", src: "/donors/michael-farmer.jpg", credit: "Photo: House of Lords, CC BY 3.0, via Wikimedia Commons, cropped" },
  "Mr Jon P Moynihan": { kind: "photo", src: "/donors/jon-p-moynihan.jpg", credit: "Photo: House of Lords, CC BY 3.0, via Wikimedia Commons, cropped" },
}).map(([name, face]) => [donorKey(name), face]));

export function donorFace(name) {
  const text = String(name ?? "").trim();
  if (!text) return null;
  const person = PEOPLE.get(donorKey(text));
  if (person) return person;
  const hit = ORGANISATIONS.find(([test]) => test.test(text)) ?? PARTIES.find(([test]) => test.test(text));
  if (hit) return hit[1];
  if (GOVERNMENT.test(text) && !NOT_GOVERNMENT.test(text)) {
    const flag = COUNTRIES.find(([test]) => test.test(text))?.[1];
    if (flag) return { kind: "flag", src: `/flags/${flag}` };
  }
  const mark = DONOR_MARKS[donorKey(text)];
  if (mark) return { kind: "logo", src: mark.startsWith("/") ? mark : `/donors/${mark}.png` };
  const key = companyKey(text);
  const saved = domainFor(key) ? logoFor(key) : null;
  return saved ? { kind: "logo", src: saved } : null;
}

export const faceFiles = () => [...PARTIES, ...ORGANISATIONS].map(([, f]) => f.src).concat([...PEOPLE.values()].map((f) => f.src)).concat(Object.values(DONOR_MARKS).map((m) => (m.startsWith("/") ? m : `/donors/${m}.png`))).concat([...PEOPLE.values()].map((f) => f.src).filter((s) => s.startsWith("/")), COUNTRIES.map(([, f]) => f && `/flags/${f}`).filter(Boolean));

// Two letters for a name with no picture: first and last name for a person, the first two words for anything else.
export function donorInitials(name, status) {
  const words = String(name ?? "").replace(/[^\p{L}\s'-]/gu, " ").split(/\s+/).filter((w) => w && !/^(the|of|and|ltd|limited|plc|llp|mr|mrs|ms|dr|sir|lord|lady|dame|baroness)$/i.test(w));
  if (!words.length) return "?";
  const pick = status === "Individual" && words.length > 1 ? [words[0], words[words.length - 1]] : words.slice(0, 2);
  return pick.map((w) => w[0].toUpperCase()).join("");
}
