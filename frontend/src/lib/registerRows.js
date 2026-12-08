// Rows from the two saved registers, before anything is added up or listed. The rules are in lib/moneyKinds.js.
import facts from "../data/registerFacts.json";
import { currentRows, entryCaveats, rateWords } from "./moneyKinds";

export const registerFacts = facts;

const withdrawnDonations = new Set(facts.withdrawnDonations);

// An MP's entries, each once, without any the register has since corrected or withdrawn.
export const uniqueEntries = (rows) => currentRows(rows, facts);

// Party donations the Electoral Commission still lists. Rows must have their id.
export const listedDonations = (rows) => (rows ?? []).filter((row) => !withdrawnDonations.has(row.id));

// " a month" for a regular payment, "" for anything paid once.
export const rate = (row) => rateWords(row, facts);
// ["expected, not yet received", ...]
export const caveats = (row) => entryCaveats(row, facts);
