// Shared by the pictures on the Shares and investments page and its list: the two Houses' colours, and the way a picture asks the list to look something up.
export const MP_COLOUR = "#2C7DA0";
export const PEER_COLOUR = "#B7791F";

// What the page's pictures call to look something up in the list: a company name, or { q, mode, industry }. The list (HoldingsExplorer) listens for the event.
export function lookUp(detail) {
  window.dispatchEvent(new CustomEvent("holdings-search", { detail }));
  document.getElementById("holdings-list")?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
}
