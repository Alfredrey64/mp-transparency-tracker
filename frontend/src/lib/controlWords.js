// What the register of people with significant control says about one holder, in plain words. The register gives bands, not exact shares.
const BAND = { 25: "more than a quarter and up to half", 50: "more than half and under three quarters", 75: "three quarters or more" };

export function controlWords({ shares, votes, board, influence }) {
  const parts = [];
  if (shares) parts.push(`holds ${BAND[shares]} of the shares`);
  if (votes && votes !== shares) parts.push(`has ${BAND[votes]} of the votes`);
  if (board) parts.push("can appoint or remove directors");
  if (influence) parts.push("has significant influence or control");
  const text = parts.join("; ");
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : "Has significant control";
}
