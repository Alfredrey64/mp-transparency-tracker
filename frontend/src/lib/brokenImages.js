// A picture that never arrives (a weak signal, a blocked site) would show the browser's torn-page icon. It is made see-through instead, leaving its space and its
// name for screen readers, and comes back if a second source for it loads. Picture errors do not bubble, so both are listened for on the way down.
export function hideBrokenImages(doc = document) {
  const mark = (event) => { if (event.target?.tagName === "IMG") event.target.setAttribute("data-broken", ""); };
  const clear = (event) => { if (event.target?.tagName === "IMG") event.target.removeAttribute("data-broken"); };
  doc.addEventListener("error", mark, true);
  doc.addEventListener("load", clear, true);
  return () => { doc.removeEventListener("error", mark, true); doc.removeEventListener("load", clear, true); };
}
