// Whether a page change may use the browser's own pictures of the page (document.startViewTransition). Safari's engine, which is every browser on an iPhone or iPad and
// Safari and DuckDuckGo on a Mac, has crashed the whole page while taking them with the header and the loading line held still, and an iPhone then shows "A problem
// repeatedly occurred". Those browsers change page by fading away a copy of the old one instead (lib/pageGhost.js). Chrome and Edge keep the pictures.
export function pagePictures(doc = document, agent = navigator.userAgent) {
  if (typeof doc.startViewTransition !== "function") return false;
  const webkit = /AppleWebKit/.test(agent) && !/Chrome\/|Chromium|Edg\//.test(agent);
  return !webkit;
}
