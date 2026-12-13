// Splits the register's detail lines so a card can set them out: who it was paid under, the labelled facts, and the lines that are remarks on their own.
// The labels are the ones registerDetails.js writes; the test reads that file so a new one cannot be missed.
export const LABELS = [
  "What it was for", "Job", "How often it is paid", "Started", "Received", "Hours worked", "About the hours", "Paid in the end by", "The money was given away",
  "Paid by", "The payer's business", "What was given", "From", "Kind of donor", "Registered as", "Website", "About the donor", "Accepted", "Linked to the all-party group on",
  "Received until", "Where", "Dates", "Dates until", "Why", "Paid for by", "Land used for", "Ownership", "Number of properties", "Held since", "Rent registered",
  "Rent registered until", "About the rent", "What it does", "Held jointly or for", "Managed by", "Registrable from", "Relationship", "Employer", "Kind", "Details", "Since",
];
const UNDER = "Paid under: ";

export function arrange(lines) {
  const out = { under: null, facts: [], notes: [] };
  for (const line of lines) {
    if (line.startsWith(UNDER)) {
      out.under = line.slice(UNDER.length);
      continue;
    }
    const at = line.indexOf(": ");
    const label = at > 0 ? line.slice(0, at) : "";
    if (LABELS.includes(label)) out.facts.push({ label, value: line.slice(at + 2), key: line });
    else out.notes.push(line);
  }
  return out;
}
