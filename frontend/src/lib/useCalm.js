import { useReducedMotion } from "motion/react";

// True for anyone who has asked for calmer motion, on their device or with the site's own switch.
export function useCalm() {
  const reduced = useReducedMotion();
  return Boolean(reduced) || (typeof document !== "undefined" && document.documentElement.hasAttribute("data-calm"));
}
