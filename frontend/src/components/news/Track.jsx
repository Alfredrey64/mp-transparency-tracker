/** @jsxImportSource react */

// How far a proposal has got: one stop per stage, joined by a line that stops at the edge of each circle.
export default function Track({ progress }) {
  return (
    <ol className="nw-track" aria-label="How far it has got">
      {progress.steps.map((s, i) => <li key={s} data-done={i <= progress.at ? "1" : undefined} aria-current={i === progress.at ? "step" : undefined}><i aria-hidden="true" /><span>{s}</span></li>)}
    </ol>
  );
}
