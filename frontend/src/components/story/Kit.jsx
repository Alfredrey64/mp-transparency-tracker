/** @jsxImportSource react */
import { useEffect, useState } from "react";
import CountUp from "../CountUp";
import AnimatedValue from "./AnimatedValue";
import "../../story.css";
import Glyph from "../Glyph";

// The building blocks of the "What's hidden" pages, so the four of them read as one family: a dark scoreboard of headline figures, numbered chapters
// each with its own colour, pull quotes, myth-and-fact cards and a fold-out for the long version of a point. Pages bring their own diagrams.

// `variant` changes how the figures are laid out, so the four pages do not all open with the same row of tiles: "lead" gives the first figure the space and
// stacks the rest as a ladder (each tile's `w` is how far along its rung is), "rail" strings them on one line like stops on a route.
// Half the width of each digit in the figures face, in ems: where the rail puts its dot so that it sits over the middle of the first digit.
const HALF_DIGIT = [0.32, 0.2, 0.29, 0.27, 0.3, 0.28, 0.3, 0.25, 0.28, 0.3];

export function Board({ tiles, variant }) {
  return (
    <section className="st-board" data-n={tiles.length} data-variant={variant} aria-label="At a glance">
      {tiles.map((t, i) => (
        <article key={t.label} className="st-tile" style={{ "--tc": t.colour, "--i": i, "--w": t.w, "--lead": HALF_DIGIT[String(t.value).match(/\d/)?.[0]] }}>
          <span className="st-tile-label">{t.label}</span>
          <b>{typeof t.value === "number" ? <CountUp value={t.value} format={t.format} /> : <AnimatedValue text={t.value} />}</b>
          {t.visual && <div className="st-tile-visual" aria-hidden="true">{t.visual}</div>}
          {t.sub && <span className="st-tile-sub">{t.sub}</span>}
        </article>
      ))}
    </section>
  );
}

export function Why({ icon: Icon, colour, children }) {
  return (
    <aside className="st-why" style={{ "--tc": colour }}>
      <span className="st-why-icon" aria-hidden="true">{Icon && <Icon size={26} />}</span>
      <p><strong>Why it matters.</strong> {children}</p>
    </aside>
  );
}

export function Chapter({ n, title, lede, colour, children, wide = false }) {
  return (
    <section className="st-chapter" style={{ "--tc": colour }} aria-labelledby={`st-h-${n}`}>
      <header>
        <span className="st-n" aria-hidden="true">{n}</span>
        <div>
          <h2 id={`st-h-${n}`}>{title}</h2>
          {lede && <p className="st-lede">{lede}</p>}
        </div>
      </header>
      <div className="st-body" data-wide={wide ? "1" : "0"}>{children}</div>
    </section>
  );
}

// True on a phone-sized screen, and follows the screen if it changes. Pictures too detailed to shrink to a phone scroll sideways there instead, and need to be
// reachable from a keyboard only when they do.
function useNarrow(px = 700) {
  const query = `(max-width: ${px}px)`;
  const [narrow, setNarrow] = useState(() => typeof matchMedia === "function" && matchMedia(query).matches);
  useEffect(() => {
    if (typeof matchMedia !== "function") return undefined;
    const m = matchMedia(query);
    const on = () => setNarrow(m.matches);
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, [query]);
  return narrow;
}

// Text beside a picture: the picture first on a phone, side by side on a wide screen.
// A picture. On a phone a detailed one is wider than the screen and scrolls sideways inside its box, so the box gets a tab stop and a name (a figure cannot take the region
// role, so it keeps its own).
export function Visual({ wide, children }) {
  const narrow = useNarrow();
  return <figure className={wide ? "st-visual st-visual-wide" : "st-visual"} {...(narrow ? { tabIndex: 0, "aria-label": "Picture, scrolls sideways" } : null)}>{children}</figure>;
}

export function Split({ visual, children, flip = false }) {
  return (
    <div className="st-split" data-flip={flip ? "1" : "0"}>
      <Visual>{visual}</Visual>
      <div className="st-prose">{children}</div>
    </div>
  );
}

// A picture given the whole width, with its words underneath: for pictures that carry a lot of writing and would be too small in half a column.
export function Show({ visual, caption, children }) {
  return (
    <div className="st-show">
      <Visual wide>{visual}{caption && <figcaption>{caption}</figcaption>}</Visual>
      {children && <div className="st-prose st-show-text">{children}</div>}
    </div>
  );
}

export function Pull({ colour, children }) {
  return <blockquote className="st-pull" style={{ "--tc": colour }}>{children}</blockquote>;
}

export function Disclose({ title, children, open = false }) {
  return (
    <details className="st-more" open={open}>
      <summary>{title}</summary>
      <div className="st-prose">{children}</div>
    </details>
  );
}

// Cards with a coloured top, an icon and a short line each: for "what this does not mean" and similar.
export function Cards({ items, min = 260, rich = false }) {
  return (
    <ul className={rich ? "st-cards st-rich" : "st-cards"} style={{ "--min": `${min}px` }}>
      {items.map((c, i) => {
        const Icon = c.icon;
        return (
          <li key={c.title} style={{ "--tc": c.colour, "--i": i }}>
            {Icon && <span className="st-card-icon" aria-hidden="true"><Icon size={22} /></span>}
            <b>{c.title}</b>
            <p>{c.text}</p>
            {c.example && <div className="st-step-ex"><span>{c.exampleLabel ?? "In real life"}</span><p>{c.example}</p></div>}
          </li>
        );
      })}
    </ul>
  );
}

// A vertical run of steps joined by a line that draws itself as the page scrolls into view.
export function Steps({ steps }) {
  return (
    <ol className="st-steps">
      {steps.map((s, i) => (
        <li key={s.title} style={{ "--tc": s.colour, "--i": i }}>
          <span className="st-step-n" aria-hidden="true"><Glyph text={i + 1} /></span>
          <div><b>{s.title}</b>{s.text && <p>{s.text}</p>}</div>
          {s.example && <div className="st-step-ex"><span>{s.exampleLabel ?? "In real life"}</span><p>{s.example}</p></div>}
        </li>
      ))}
    </ol>
  );
}
