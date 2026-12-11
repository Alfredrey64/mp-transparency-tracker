import { useT } from "../lib/useLang";
import "../loadinghero.css";

// The seats of the little chamber on a page's placeholder: five curved rows of seats, each with how far along the width it sits (0 to 1), and a colour by block.
const SEATS = [34, 50, 66, 82, 98].flatMap((r) => {
  const n = Math.round((Math.PI * r) / 11);
  return Array.from({ length: n }, (_, i) => {
    const a = Math.PI * (1 - (i + 0.5) / n);
    return [112 + r * Math.cos(a), 108 - r * Math.sin(a), 0.5 + (r * Math.cos(a)) / 224];
  });
});

// The top of a whole-page placeholder: a small chamber of seats that a band of colour passes across, and a line that says what is being fetched, changing every few seconds.
export default function LoadingHero() {
  const t = useT();
  return (
    <span className="loading-hero">
      <svg className="loading-chamber" viewBox="0 0 224 112" aria-hidden="true">
        {SEATS.map(([cx, cy, x], i) => <circle key={i} cx={cx.toFixed(1)} cy={cy.toFixed(1)} r="3.4" fill={x < 0.4 ? "#2F8F5E" : x > 0.6 ? "#B83A44" : "#2E6FB0"} style={{ "--x": x.toFixed(2) }} />)}
      </svg>
      <span className="loading-say">
        <span>{t("Opening the register…")}</span>
        <span>{t("Counting the votes…")}</span>
        <span>{t("Checking the figures…")}</span>
      </span>
    </span>
  );
}
