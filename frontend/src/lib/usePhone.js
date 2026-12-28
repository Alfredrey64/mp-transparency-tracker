import { useSyncExternalStore } from "react";

// True on a phone-sized screen (700px wide or less), and follows the screen if it is turned or resized. Pictures and animations that only work with room to spare use it to
// give a phone something simpler instead.
// one listener for each question asked of the screen
function matching(query) {
  const subscribe = (onChange) => {
    if (typeof matchMedia !== "function") return () => {};
    const m = matchMedia(query);
    m.addEventListener("change", onChange);
    return () => m.removeEventListener("change", onChange);
  };
  const now = () => typeof matchMedia === "function" && matchMedia(query).matches;
  return () => useSyncExternalStore(subscribe, now, () => false);
}

export const usePhone = matching("(max-width: 700px)");

// True where the front page's banner has two columns (the breakpoint matches .home-hero-inner in chrome.css).
export const useBannerColumns = matching("(min-width: 961px)");
