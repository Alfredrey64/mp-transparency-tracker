// A company number as Companies House writes it: eight characters, "SC" and six digits for a Scottish company. null if it is not one.
export function companyNumberOf(value) {
  const match = /^([A-Z]{2})?(\d{1,8})$/.exec(String(value ?? "").toUpperCase().replace(/\s+/g, ""));
  if (!match) return null;
  return match[1] ? match[1] + match[2].padStart(6, "0") : match[2].padStart(8, "0");
}
