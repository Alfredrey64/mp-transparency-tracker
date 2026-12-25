// The bills behind each box of the tree on Backbench bills and motions (components/story/BillList.jsx): which belong to a box, and the plain words for each. Pure.
import { fingerprint } from "./billText";
import { plainSentence } from "./billPlain";

// Each box: the outcomes it counts (none named means every bill), and how a number of bills in it is put into words.
export const GROUPS = {
  start: { outcomes: null, one: "was brought in", many: "were brought in", means: "Every private member’s bill brought in during the session, whatever happened to it." },
  past2: { outcomes: ["later", "otherHouse", "law"], one: "got past second reading", many: "got past second reading", means: "These won the first big test: the House agreed with the main idea and sent the bill on for closer work." },
  reached: { outcomes: ["otherHouse", "law"], one: "reached the other House", many: "reached the other House", means: "Passed by the House they started in and sent on to the other one." },
  law: { outcomes: ["law"], one: "became law", many: "became law" },
  otherHouse: { outcomes: ["otherHouse"], one: "fell in the other House", many: "fell in the other House" },
  later: { outcomes: ["later"], one: "stopped later in the first House", many: "stopped later in the first House" },
  second: { outcomes: ["second"], one: "stopped at second reading", many: "stopped at second reading" },
  first: { outcomes: ["first"], one: "was only introduced", many: "were only introduced" },
  gone: { outcomes: ["withdrawn", "defeated"], one: "was withdrawn", many: "were withdrawn" },
};

export const OUTCOMES = { law: "Became law", otherHouse: "Fell in the other House", later: "Stopped later", second: "Stopped at second reading", first: "Only introduced", withdrawn: "Withdrawn", defeated: "Voted down" };
export const KIND_NAMES = { ballot: "Ballot bill", tenMinute: "Ten Minute Rule bill", presentation: "Presentation bill", lords: "Started in the Lords" };

export const billsAt = (bills, group, kind = "all") => {
  const { outcomes } = GROUPS[group];
  return bills.filter((b) => (kind === "all" || b.kind === kind) && (!outcomes || outcomes.includes(b.outcome)));
};

export function groupHeading(group, list) {
  const n = list.length;
  const words = group === "gone" && list.some((b) => b.outcome === "defeated") ? (n === 1 ? "was withdrawn or voted down" : "were withdrawn or voted down") : GROUPS[group][n === 1 ? "one" : "many"];
  return `${n.toLocaleString("en-GB")} ${n === 1 ? "bill" : "bills"} ${words}`;
}

// The line written by hand, while the title it was written from is unchanged; failing that the daily job's; failing that the title itself, put as plainly as rules can.
function plainLine(bill, hand, auto) {
  const written = hand?.[bill.id];
  if (written && written[0] === fingerprint(bill.longTitle)) return `${bill.outcome === "law" ? "A law to" : "A bill to"} ${written[1]}.`;
  if (auto?.[bill.id]) return auto[bill.id];
  if (!bill.longTitle) return "Parliament publishes no description of this bill.";
  return plainSentence(bill.longTitle) ?? `Its official title: ${bill.longTitle}`;
}

export const withPlainLines = (bills, hand, auto) => bills.map((b) => ({ ...b, plain: plainLine(b, hand, auto) }));

// Every word typed must appear somewhere in the bill's name, its plain line or its sponsor's name.
export function findBills(bills, typed) {
  const words = String(typed ?? "").toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return bills;
  return bills.filter((b) => { const all = `${b.title} ${b.plain} ${b.sponsor}`.toLowerCase(); return words.every((w) => all.includes(w)); });
}
